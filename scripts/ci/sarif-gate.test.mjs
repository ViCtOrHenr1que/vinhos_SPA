import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { collectFindings, evaluate, main, severityLabel, toMarkdown } from './sarif-gate.mjs';

/** SARIF no formato do CodeQL: regras em `tool.extensions`, resultados referenciando o id. */
const codeqlSarif = {
  runs: [
    {
      tool: {
        driver: { name: 'CodeQL', rules: [] },
        extensions: [
          {
            name: 'codeql/javascript-queries',
            rules: [
              { id: 'js/xss', properties: { 'security-severity': '7.8' } },
              { id: 'js/log-injection', properties: { 'security-severity': '6.1' } },
              { id: 'js/unused-local-variable', properties: {} },
            ],
          },
        ],
      },
      results: [
        {
          ruleId: 'js/log-injection',
          message: { text: 'Entrada do usuário | registrada no log.' },
          locations: [{ physicalLocation: { artifactLocation: { uri: 'src/a.ts' }, region: { startLine: 3 } } }],
        },
        {
          rule: { id: 'js/xss' },
          message: { text: 'XSS refletido.' },
          locations: [{ physicalLocation: { artifactLocation: { uri: 'src/b.tsx' }, region: { startLine: 10 } } }],
        },
        { ruleId: 'js/unused-local-variable', message: { text: 'Variável não usada.' } },
      ],
    },
  ],
};

describe('severityLabel', () => {
  it.each([
    [9.8, 'crítica'],
    [7, 'alta'],
    [6.9, 'média'],
    [1, 'baixa'],
    [0, 'informativa'],
  ])('%s → %s', (score, label) => {
    expect(severityLabel(score)).toBe(label);
  });
});

describe('collectFindings', () => {
  it('lê as regras de tool.extensions e ordena da maior severidade para a menor', () => {
    const findings = collectFindings(codeqlSarif);
    expect(findings.map((f) => [f.ruleId, f.severity])).toEqual([
      ['js/xss', 7.8],
      ['js/log-injection', 6.1],
      ['js/unused-local-variable', 0],
    ]);
    expect(findings[0]).toMatchObject({ file: 'src/b.tsx', line: 10, message: 'XSS refletido.' });
    expect(findings[2]).toMatchObject({ file: '', line: null });
  });

  it('também lê regras de tool.driver', () => {
    const sarif = {
      runs: [
        {
          tool: { driver: { rules: [{ id: 'r1', properties: { 'security-severity': '9.1' } }] } },
          results: [{ ruleId: 'r1', message: { text: 'x' } }],
        },
      ],
    };
    expect(collectFindings(sarif)[0]?.severity).toBe(9.1);
  });

  it('tolera documentos vazios ou incompletos', () => {
    expect(collectFindings({})).toEqual([]);
    expect(collectFindings({ runs: [{ results: [{}] }] })).toEqual([
      { ruleId: 'regra-desconhecida', severity: 0, message: '', file: '', line: null },
    ]);
  });
});

describe('evaluate', () => {
  const findings = collectFindings(codeqlSarif);

  it('bloqueia alertas com severidade igual ou acima do mínimo', () => {
    const result = evaluate(findings, 7);
    expect(result.passed).toBe(false);
    expect(result.blocking.map((f) => f.ruleId)).toEqual(['js/xss']);
  });

  it('aprova quando todos os alertas estão abaixo do mínimo', () => {
    expect(evaluate(findings, 9).passed).toBe(true);
  });
});

describe('toMarkdown', () => {
  it('informa quando não há alertas', () => {
    expect(toMarkdown([])).toContain('Nenhum alerta encontrado');
  });

  it('gera uma tabela com todos os alertas e escapa o conteúdo das células', () => {
    const markdown = toMarkdown(collectFindings(codeqlSarif), 7);
    expect(markdown).toContain('❌ 1 de 3 alerta(s) com severidade alta ou maior');
    expect(markdown).toContain('| alta (7.8) | `js/xss` | `src/b.tsx:10` | XSS refletido. |');
    expect(markdown).toContain('Entrada do usuário \\| registrada no log.');
  });

  it('aprova explicitamente quando nada bloqueia', () => {
    expect(toMarkdown(collectFindings(codeqlSarif), 8)).toContain('✅ 3 alerta(s), nenhum com severidade alta');
  });
});

describe('main', () => {
  let dir = '';
  let summary = '';

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'sarif-gate-'));
    summary = join(dir, 'resumo.md');
    writeFileSync(summary, '');
    vi.stubEnv('GITHUB_STEP_SUMMARY', summary);
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    rmSync(dir, { recursive: true, force: true });
  });

  it('lê todos os .sarif de uma pasta, escreve o resumo e falha com alerta bloqueante', () => {
    writeFileSync(join(dir, 'javascript.sarif'), JSON.stringify(codeqlSarif));
    writeFileSync(join(dir, 'actions.sarif'), JSON.stringify({ runs: [] }));

    expect(main([dir])).toBe(1);
    expect(readFileSync(summary, 'utf8')).toContain('pipeline bloqueado');
    expect(console.log).toHaveBeenCalledWith('::error file=src/b.tsx,line=10::[js/xss] XSS refletido.');
  });

  it('aceita um arquivo único e um limite personalizado', () => {
    const file = join(dir, 'resultado.sarif');
    writeFileSync(file, JSON.stringify(codeqlSarif));
    expect(main([file, '--min-severity=9'])).toBe(0);
  });

  it('retorna código 2 quando os argumentos são inválidos', () => {
    expect(main([])).toBe(2);
    expect(main([dir, '--min-severity=alto'])).toBe(2);
  });
});
