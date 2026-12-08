import { describe, expect, it, vi } from 'vitest';
import { INCIDENT_LABEL, syncIncidentIssue } from './incident-issue.mjs';

const repo = { owner: 'dono', repo: 'vinhos_SPA' };

/**
 * Cliente falso com a mesma forma do Octokit usado pelo actions/github-script.
 * @param {{ openIssues?: { number: number }[], labelError?: { status: number } }} [options]
 */
function fakeToolkit({ openIssues = [], labelError } = {}) {
  const issues = {
    listForRepo: vi.fn(async () => ({ data: openIssues })),
    create: vi.fn(async (/** @type {{ body?: string }} */ _issue) => ({ data: { number: 42 } })),
    createComment: vi.fn(async () => ({ data: {} })),
    update: vi.fn(async () => ({ data: {} })),
    createLabel: vi.fn(async () => {
      if (labelError) throw labelError;
      return { data: {} };
    }),
  };
  const core = { notice: vi.fn(), warning: vi.fn() };
  return { toolkit: { github: { rest: { issues } }, context: { repo }, core }, issues, core };
}

/** @param {'up' | 'down'} status */
const result = (status) => ({
  status,
  url: 'https://dono.github.io/vinhos_SPA/',
  summary: status === 'up' ? 'todas as verificações passaram' : 'Página inicial: HTTP 503',
  report: '### Relatório',
  runUrl: 'https://github.com/dono/vinhos_SPA/actions/runs/1',
});

describe('syncIncidentIssue', () => {
  it('procura apenas issues abertas com o rótulo de incidente', async () => {
    const { toolkit, issues } = fakeToolkit();
    await syncIncidentIssue(toolkit, result('up'));
    expect(issues.listForRepo).toHaveBeenCalledWith({ ...repo, state: 'open', labels: INCIDENT_LABEL, per_page: 1 });
  });

  it('abre uma issue na primeira falha, criando o rótulo', async () => {
    const { toolkit, issues, core } = fakeToolkit();

    expect(await syncIncidentIssue(toolkit, result('down'))).toBe('opened');

    expect(issues.createLabel).toHaveBeenCalledWith(expect.objectContaining({ ...repo, name: INCIDENT_LABEL }));
    const [issue] = issues.create.mock.calls[0] ?? [];
    expect(issue).toMatchObject({
      ...repo,
      title: 'Aplicação indisponível: https://dono.github.io/vinhos_SPA/',
      labels: [INCIDENT_LABEL],
    });
    expect(issue?.body).toContain('**Resumo:** Página inicial: HTTP 503');
    expect(issue?.body).toContain('### Relatório');
    expect(issue?.body).toContain('(https://github.com/dono/vinhos_SPA/actions/runs/1)');
    expect(core.warning).toHaveBeenCalledWith('Issue #42 aberta: Página inicial: HTTP 503');
  });

  it('segue em frente quando o rótulo já existe', async () => {
    const { toolkit, issues } = fakeToolkit({ labelError: { status: 422 } });
    expect(await syncIncidentIssue(toolkit, result('down'))).toBe('opened');
    expect(issues.create).toHaveBeenCalledOnce();
  });

  it('propaga outros erros ao criar o rótulo', async () => {
    const { toolkit, issues } = fakeToolkit({ labelError: { status: 403 } });
    await expect(syncIncidentIssue(toolkit, result('down'))).rejects.toEqual({ status: 403 });
    expect(issues.create).not.toHaveBeenCalled();
  });

  it('comenta na issue existente em vez de abrir outra', async () => {
    const { toolkit, issues } = fakeToolkit({ openIssues: [{ number: 7 }] });

    expect(await syncIncidentIssue(toolkit, result('down'))).toBe('commented');

    expect(issues.create).not.toHaveBeenCalled();
    expect(issues.createComment).toHaveBeenCalledWith(
      expect.objectContaining({ ...repo, issue_number: 7, body: expect.stringContaining('A falha continua.') }),
    );
  });

  it('fecha a issue quando a aplicação volta a responder', async () => {
    const { toolkit, issues, core } = fakeToolkit({ openIssues: [{ number: 7 }] });

    expect(await syncIncidentIssue(toolkit, result('up'))).toBe('closed');

    expect(issues.createComment).toHaveBeenCalledWith(
      expect.objectContaining({ issue_number: 7, body: expect.stringContaining('Aplicação disponível novamente') }),
    );
    expect(issues.update).toHaveBeenCalledWith({
      ...repo,
      issue_number: 7,
      state: 'closed',
      state_reason: 'completed',
    });
    expect(core.notice).toHaveBeenCalledWith('Issue #7 fechada: a aplicação voltou a responder.');
  });

  it('não faz nada quando a aplicação está no ar e não há incidente', async () => {
    const { toolkit, issues } = fakeToolkit();
    expect(await syncIncidentIssue(toolkit, result('up'))).toBe('none');
    expect(issues.create).not.toHaveBeenCalled();
    expect(issues.createComment).not.toHaveBeenCalled();
    expect(issues.update).not.toHaveBeenCalled();
  });
});
