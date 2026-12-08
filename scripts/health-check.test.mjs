import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  checkWithRetries,
  describeError,
  extractAssets,
  main,
  normalizeBaseUrl,
  runChecks,
  toMarkdown,
} from './health-check.mjs';

const BASE = 'https://exemplo.github.io/vinhos_SPA/';
const COMMIT = 'abcdef1234567890abcdef1234567890abcdef12';
const HTML = `<!doctype html>
<html lang="pt-BR">
  <head>
    <title>Taça &amp; Terroir · Bar de vinhos</title>
    <script type="module" crossorigin src="./assets/index-abc.js"></script>
    <link rel="stylesheet" crossorigin href="./assets/index-abc.css">
  </head>
  <body><div id="root"></div></body>
</html>`;

/**
 * @typedef {{ body?: string, status?: number, type?: string } | Error} Route
 * @param {Record<string, Route>} routes
 */
function fakeFetch(routes) {
  /** @type {string[]} */
  const calls = [];
  /** @param {string} url */
  const impl = async (url) => {
    calls.push(url);
    const route = routes[url.split('?')[0] ?? url];
    if (!route) return new Response('Página não encontrada', { status: 404, headers: { 'content-type': 'text/html' } });
    if (route instanceof Error) throw route;
    return new Response(route.body ?? '', {
      status: route.status ?? 200,
      headers: { 'content-type': route.type ?? 'text/plain' },
    });
  };
  return Object.assign(impl, { calls });
}

/** @param {Record<string, Route>} [overrides] */
const site = (overrides = {}) =>
  fakeFetch({
    [BASE]: { body: HTML, type: 'text/html; charset=utf-8' },
    [`${BASE}assets/index-abc.js`]: { body: 'console.log("ok")', type: 'text/javascript' },
    [`${BASE}assets/index-abc.css`]: { body: 'body{margin:0}', type: 'text/css' },
    [`${BASE}version.json`]: {
      body: JSON.stringify({
        name: 'taca-e-terroir',
        version: '1.0.0',
        commit: COMMIT,
        builtAt: '2026-12-08T12:00:00Z',
      }),
      type: 'application/json',
    },
    ...overrides,
  });

/** Substitui a espera entre tentativas nos testes. */
const noWait = async () => undefined;

/** @param {string} code */
const networkError = (code) => Object.assign(new TypeError('fetch failed'), { cause: { code } });

describe('normalizeBaseUrl', () => {
  it.each([
    ['https://exemplo.github.io/vinhos_SPA', BASE],
    [BASE, BASE],
    ['https://exemplo.github.io/vinhos_SPA/#/carta', BASE],
    ['https://exemplo.github.io', 'https://exemplo.github.io/'],
    ['https://exemplo.github.io/app/index.html', 'https://exemplo.github.io/app/index.html'],
  ])('%s → %s', (input, expected) => {
    expect(normalizeBaseUrl(input)).toBe(expected);
  });
});

describe('extractAssets', () => {
  it('resolve os caminhos relativos do script e da folha de estilos', () => {
    expect(extractAssets(HTML, BASE)).toEqual({
      script: `${BASE}assets/index-abc.js`,
      stylesheet: `${BASE}assets/index-abc.css`,
    });
  });

  it('retorna null quando o HTML não referencia os arquivos', () => {
    expect(extractAssets('<html></html>', BASE)).toEqual({ script: null, stylesheet: null });
  });
});

describe('describeError', () => {
  it.each([
    [new DOMException('tempo esgotado', 'TimeoutError'), 'tempo limite excedido, sem resposta'],
    [networkError('ENOTFOUND'), 'domínio não encontrado (DNS: ENOTFOUND)'],
    [networkError('ECONNREFUSED'), 'conexão recusada pelo servidor'],
    [networkError('ECONNRESET'), 'conexão interrompida pelo servidor'],
    [networkError('CERT_HAS_EXPIRED'), 'erro de certificado HTTPS (CERT_HAS_EXPIRED)'],
    [new Error('algo inesperado'), 'falha de rede: algo inesperado'],
    ['texto', 'falha de rede: texto'],
  ])('%o → %s', (error, expected) => {
    expect(describeError(error)).toBe(expected);
  });
});

describe('runChecks', () => {
  it('aprova um site saudável e identifica a versão no ar', async () => {
    const fetchImpl = site();
    const report = await runChecks({ url: 'https://exemplo.github.io/vinhos_SPA', fetchImpl });

    expect(report.ok).toBe(true);
    expect(report.url).toBe(BASE);
    expect(report.checks.map((check) => [check.name, check.ok])).toEqual([
      ['Página inicial', true],
      ['Conteúdo esperado', true],
      ['Script principal', true],
      ['Folha de estilos', true],
      ['Versão publicada', true],
    ]);
    expect(report.version).toMatchObject({ version: '1.0.0', commit: COMMIT });
    expect(fetchImpl.calls[0]).toBe(BASE);
    expect(fetchImpl.calls.at(-1)).toMatch(/version\.json\?t=\d+$/);
  });

  it('confere o commit esperado após o deploy', async () => {
    expect((await runChecks({ url: BASE, expectCommit: COMMIT, fetchImpl: site() })).ok).toBe(true);

    const report = await runChecks({ url: BASE, expectCommit: '0000000000', fetchImpl: site() });
    expect(report.ok).toBe(false);
    expect(report.checks.at(-1)?.detail).toBe('no ar: 1.0.0 (abcdef1) · esperado: 0000000');
  });

  it('para na primeira verificação quando a página não responde com sucesso', async () => {
    const report = await runChecks({ url: BASE, fetchImpl: site({ [BASE]: { status: 503, type: 'text/html' } }) });
    expect(report.ok).toBe(false);
    expect(report.checks).toEqual([
      { name: 'Página inicial', ok: false, detail: 'HTTP 503 · text/html', durationMs: expect.any(Number) },
    ]);
  });

  it('classifica falhas de acesso à página', async () => {
    const report = await runChecks({ url: BASE, fetchImpl: site({ [BASE]: networkError('ENOTFOUND') }) });
    expect(report.checks).toEqual([
      { name: 'Página inicial', ok: false, detail: 'domínio não encontrado (DNS: ENOTFOUND)', durationMs: null },
    ]);
  });

  it('detecta quando outra página responde no lugar da aplicação', async () => {
    const report = await runChecks({
      url: BASE,
      fetchImpl: site({ [BASE]: { body: '<html><title>Site em manutenção</title></html>', type: 'text/html' } }),
    });
    const byName = Object.fromEntries(report.checks.map((check) => [check.name, check]));
    expect(report.ok).toBe(false);
    expect(byName['Conteúdo esperado']?.detail).toContain('não encontrado: <div id="root">');
    expect(byName['Script principal']?.detail).toBe('não referenciado no HTML');
  });

  it('detecta arquivos da aplicação ausentes ou inacessíveis', async () => {
    const report = await runChecks({
      url: BASE,
      fetchImpl: site({
        [`${BASE}assets/index-abc.js`]: { status: 404, type: 'text/html', body: 'não encontrado' },
        [`${BASE}assets/index-abc.css`]: networkError('ECONNRESET'),
      }),
    });
    const failed = report.checks.filter((check) => !check.ok).map((check) => [check.name, check.detail]);
    expect(failed).toEqual([
      ['Script principal', 'HTTP 404 · 0.0 KB'],
      ['Folha de estilos', 'conexão interrompida pelo servidor'],
    ]);
  });

  it.each([
    [{ status: 404 }, 'HTTP 404'],
    [{ body: '{"versao":"1"}', type: 'application/json' }, 'version.json sem os campos "version" e "commit"'],
    [networkError('ECONNREFUSED'), 'conexão recusada pelo servidor'],
  ])('reprova version.json inválido (%o)', async (route, detail) => {
    const report = await runChecks({ url: BASE, fetchImpl: site({ [`${BASE}version.json`]: route }) });
    expect(report.ok).toBe(false);
    expect(report.version).toBeNull();
    expect(report.checks.at(-1)?.detail).toBe(detail);
  });
});

describe('checkWithRetries', () => {
  it('tenta novamente e registra a tentativa que teve sucesso', async () => {
    const healthy = site();
    let calls = 0;
    /** @type {import('./health-check.mjs').FetchLike} */
    const flaky = async (url) => (calls++ === 0 ? Promise.reject(networkError('ECONNRESET')) : healthy(url));
    const sleep = vi.fn(async () => undefined);
    const log = vi.fn();

    const report = await checkWithRetries({ url: BASE, fetchImpl: flaky }, { attempts: 3, delayMs: 5000, sleep, log });

    expect(report.ok).toBe(true);
    expect(report.attempt).toBe(2);
    expect(sleep).toHaveBeenCalledExactlyOnceWith(5000);
    expect(log).toHaveBeenCalledWith('Tentativa 1/3 falhou (Página inicial); nova tentativa em 5s.');
  });

  it('desiste após o número máximo de tentativas', async () => {
    const sleep = vi.fn(async () => undefined);
    const report = await checkWithRetries(
      { url: BASE, fetchImpl: site({ [BASE]: { status: 500, type: 'text/html' } }) },
      { attempts: 3, delayMs: 1, sleep },
    );
    expect(report.ok).toBe(false);
    expect(report.attempt).toBe(3);
    expect(sleep).toHaveBeenCalledTimes(2);
  });
});

describe('toMarkdown', () => {
  it('resume o resultado em uma tabela', async () => {
    const report = await checkWithRetries({ url: BASE, fetchImpl: site() }, { attempts: 1 });
    const markdown = toMarkdown(report);
    expect(markdown).toContain('### ✅ Aplicação disponível');
    expect(markdown).toContain('- **Versão no ar:** 1.0.0 (abcdef1)');
    expect(markdown).toContain('| Versão publicada | ✅ | 1.0.0 (abcdef1) |');
  });

  it('indica falha, versão desconhecida e tempo ausente', () => {
    const markdown = toMarkdown({
      url: BASE,
      ok: false,
      checkedAt: '2026-12-08T12:00:00.000Z',
      attempt: 3,
      attempts: 3,
      version: null,
      checks: [{ name: 'Página inicial', ok: false, detail: 'tempo limite excedido, sem resposta', durationMs: null }],
    });
    expect(markdown).toContain('### ❌ Aplicação indisponível ou com falha');
    expect(markdown).toContain('- **Verificado em:** 2026-12-08 12:00:00 UTC');
    expect(markdown).toContain('- **Versão no ar:** não identificada');
    expect(markdown).toContain('| Página inicial | ❌ | tempo limite excedido, sem resposta | — |');
  });
});

describe('main', () => {
  let dir = '';
  let summary = '';
  let output = '';

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'health-check-'));
    summary = join(dir, 'summary.md');
    output = join(dir, 'output.txt');
    writeFileSync(summary, '');
    writeFileSync(output, '');
    vi.stubEnv('GITHUB_STEP_SUMMARY', summary);
    vi.stubEnv('GITHUB_OUTPUT', output);
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    rmSync(dir, { recursive: true, force: true });
  });

  it('retorna 0, grava o relatório e publica as saídas quando a aplicação está no ar', async () => {
    const report = join(dir, 'relatorio.md');
    const code = await main([BASE, `--expect-commit=${COMMIT}`, `--report=${report}`], {
      fetchImpl: site(),
      sleep: noWait,
    });

    expect(code).toBe(0);
    expect(readFileSync(report, 'utf8')).toContain('Aplicação disponível');
    expect(readFileSync(summary, 'utf8')).toContain('Aplicação disponível');
    expect(readFileSync(output, 'utf8')).toBe(
      `status=up\nsummary=todas as verificações passaram\nversion=1.0.0\ncommit=${COMMIT}\n`,
    );
  });

  it('retorna 1 e descreve as falhas quando a aplicação está fora do ar', async () => {
    const code = await main([BASE, '--attempts=2', '--delay=0'], {
      fetchImpl: site({ [BASE]: networkError('ENOTFOUND') }),
      sleep: noWait,
    });

    expect(code).toBe(1);
    expect(readFileSync(output, 'utf8')).toContain(
      'status=down\nsummary=Página inicial: domínio não encontrado (DNS: ENOTFOUND)\n',
    );
    expect(console.log).toHaveBeenCalledWith(`::error title=Health check falhou::${BASE} indisponível ou com falha.`);
  });

  it.each([[[]], [['não-é-url']], [[BASE, '--attempts=0']], [[BASE, '--delay=abc']]])(
    'retorna 2 para argumentos inválidos: %o',
    async (args) => {
      expect(await main(args, { fetchImpl: site(), sleep: noWait })).toBe(2);
    },
  );
});
