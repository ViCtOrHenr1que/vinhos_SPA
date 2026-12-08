/**
 * Mantém uma issue de incidente sincronizada com o resultado do health check.
 * Executado pelo workflow "Monitoramento" por meio do actions/github-script.
 *
 *  - Fora do ar, sem issue aberta  → abre uma issue com o rótulo "indisponibilidade";
 *  - Fora do ar, com issue aberta  → comenta na mesma issue (não abre duplicadas);
 *  - No ar, com issue aberta       → comenta a recuperação e fecha a issue;
 *  - No ar, sem issue aberta       → nada a fazer.
 *
 * Abrir a issue também notifica quem acompanha o repositório (e-mail/GitHub).
 */

export const INCIDENT_LABEL = 'indisponibilidade';

/**
 * @typedef {object} Toolkit Objetos injetados pelo actions/github-script.
 * @property {any} github Cliente Octokit autenticado com o GITHUB_TOKEN.
 * @property {{ repo: { owner: string, repo: string } }} context
 * @property {{ notice: (message: string) => void, warning: (message: string) => void }} core
 *
 * @typedef {object} CheckResult
 * @property {string} status "up" ou "down", saída do scripts/health-check.mjs.
 * @property {string} url
 * @property {string} summary
 * @property {string} report Relatório em Markdown gerado pelo health check.
 * @property {string} runUrl Link para a execução do monitoramento.
 */

/**
 * @param {any} github
 * @param {{ owner: string, repo: string }} repo
 */
async function ensureLabel(github, repo) {
  try {
    await github.rest.issues.createLabel({
      ...repo,
      name: INCIDENT_LABEL,
      color: 'b60205',
      description: 'Aberta automaticamente pelo workflow de monitoramento',
    });
  } catch (error) {
    // 422: o rótulo já existe.
    if (/** @type {{ status?: number }} */ (error)?.status !== 422) throw error;
  }
}

/**
 * @param {Toolkit} toolkit
 * @param {CheckResult} result
 * @returns {Promise<'opened' | 'commented' | 'closed' | 'none'>}
 */
export async function syncIncidentIssue({ github, context, core }, { status, url, summary, report, runUrl }) {
  const repo = context.repo;
  const { data: openIssues } = await github.rest.issues.listForRepo({
    ...repo,
    state: 'open',
    labels: INCIDENT_LABEL,
    per_page: 1,
  });
  /** @type {{ number: number } | undefined} */
  const incident = openIssues[0];
  const runLink = `[Ver a execução do monitoramento](${runUrl})`;

  if (status === 'down') {
    if (incident) {
      await github.rest.issues.createComment({
        ...repo,
        issue_number: incident.number,
        body: ['A falha continua.', '', report, '', runLink].join('\n'),
      });
      core.warning(`Falha registrada na issue #${incident.number}: ${summary}`);
      return 'commented';
    }

    await ensureLabel(github, repo);
    const { data: created } = await github.rest.issues.create({
      ...repo,
      title: `Aplicação indisponível: ${url}`,
      labels: [INCIDENT_LABEL],
      body: [
        'O monitoramento automático detectou que a aplicação publicada está indisponível ou com falha.',
        '',
        `**Resumo:** ${summary}`,
        '',
        report,
        '',
        '### O que fazer',
        '',
        `1. ${runLink} para ver os detalhes de cada tentativa.`,
        '2. Confira a última execução do pipeline CI/CD e o status do GitHub Pages em https://www.githubstatus.com.',
        '3. Se a falha veio de um deploy, reverta o commit com `git revert` ou execute de novo o job "Deploy" da última versão estável.',
        '',
        'Esta issue é fechada automaticamente quando a aplicação voltar a responder.',
      ].join('\n'),
    });
    core.warning(`Issue #${created.number} aberta: ${summary}`);
    return 'opened';
  }

  if (status === 'up' && incident) {
    await github.rest.issues.createComment({
      ...repo,
      issue_number: incident.number,
      body: ['✅ Aplicação disponível novamente.', '', report, '', runLink].join('\n'),
    });
    await github.rest.issues.update({
      ...repo,
      issue_number: incident.number,
      state: 'closed',
      state_reason: 'completed',
    });
    core.notice(`Issue #${incident.number} fechada: a aplicação voltou a responder.`);
    return 'closed';
  }

  return 'none';
}
