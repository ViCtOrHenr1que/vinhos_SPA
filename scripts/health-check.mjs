#!/usr/bin/env node
/**
 * Verificação de saúde (health check) da aplicação publicada.
 *
 * Usada em dois momentos do processo:
 *  - Smoke test, logo após o deploy (pipeline CI/CD), com --expect-commit para confirmar
 *    que a versão no ar é exatamente a que acabou de ser publicada;
 *  - Monitoramento agendado (workflow "Monitoramento"), para detectar indisponibilidade.
 *
 * Verificações, em ordem:
 *  1. Página inicial: responde HTTP 200 com HTML;
 *  2. Conteúdo esperado: título do site e ponto de montagem da SPA (<div id="root">);
 *  3. Script principal e folha de estilos referenciados no HTML respondem HTTP 200;
 *  4. version.json: informa versão e commit publicados (e confere o commit esperado).
 *
 * Uso:
 *   node scripts/health-check.mjs <url> [--expect-commit=<sha>] [--attempts=3] [--delay=15]
 *                                       [--timeout=10] [--report=<arquivo.md>]
 *
 * Código de saída: 0 = disponível · 1 = indisponível ou com falha · 2 = uso incorreto.
 */
import { appendFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/**
 * @typedef {object} CheckResult
 * @property {string} name
 * @property {boolean} ok
 * @property {string} detail
 * @property {number | null} durationMs
 *
 * @typedef {object} VersionInfo
 * @property {string} version
 * @property {string} commit
 * @property {string} [builtAt]
 *
 * @typedef {object} HealthReport
 * @property {string} url
 * @property {boolean} ok
 * @property {string} checkedAt
 * @property {number} attempt
 * @property {number} attempts
 * @property {CheckResult[]} checks
 * @property {VersionInfo | null} version
 *
 * @typedef {(input: string, init?: RequestInit) => Promise<Response>} FetchLike
 */

/** Trechos que precisam existir no HTML para considerarmos que a SPA certa está no ar. */
export const EXPECTED_MARKERS = ['<div id="root">', '<title>Taça &amp; Terroir'];

const USER_AGENT = 'taca-e-terroir-health-check (+GitHub Actions)';

/**
 * Garante a barra final em URLs de diretório, para que caminhos relativos
 * (./assets/..., version.json) sejam resolvidos dentro do subcaminho do site.
 *
 * @param {string} url
 */
export function normalizeBaseUrl(url) {
  const parsed = new URL(url);
  const lastSegment = parsed.pathname.split('/').at(-1) ?? '';
  if (!parsed.pathname.endsWith('/') && !lastSegment.includes('.')) parsed.pathname += '/';
  parsed.hash = '';
  return parsed.href;
}

/**
 * Encontra o script principal e a folha de estilos no HTML gerado pelo Vite.
 *
 * @param {string} html
 * @param {string} baseUrl
 */
export function extractAssets(html, baseUrl) {
  const script = /<script\b[^>]*\btype="module"[^>]*\bsrc="([^"]+)"/i.exec(html)?.[1];
  const stylesheet = /<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"/i.exec(html)?.[1];
  return {
    script: script ? new URL(script, baseUrl).href : null,
    stylesheet: stylesheet ? new URL(stylesheet, baseUrl).href : null,
  };
}

/**
 * Traduz erros de rede em uma causa compreensível no relatório.
 *
 * @param {unknown} error
 */
export function describeError(error) {
  const err = /** @type {{ name?: string, message?: string, code?: string, cause?: { code?: string } }} */ (error);
  const code = err?.cause?.code ?? err?.code ?? '';
  if (err?.name === 'TimeoutError' || err?.name === 'AbortError') return 'tempo limite excedido, sem resposta';
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') return `domínio não encontrado (DNS: ${code})`;
  if (code === 'ECONNREFUSED') return 'conexão recusada pelo servidor';
  if (code === 'ECONNRESET') return 'conexão interrompida pelo servidor';
  if (/CERT|TLS|SSL/.test(code)) return `erro de certificado HTTPS (${code})`;
  return `falha de rede: ${err?.message ?? String(error)}`;
}

/**
 * @param {FetchLike} fetchImpl
 * @param {string} url
 * @param {number} timeoutMs
 */
async function timedFetch(fetchImpl, url, timeoutMs) {
  const started = performance.now();
  const response = await fetchImpl(url, {
    redirect: 'follow',
    signal: AbortSignal.timeout(timeoutMs),
    headers: { 'user-agent': USER_AGENT },
  });
  return { response, durationMs: Math.round(performance.now() - started) };
}

/**
 * Executa uma rodada de verificações.
 *
 * @param {{ url: string, expectCommit?: string | null, timeoutMs?: number, fetchImpl?: FetchLike }} options
 * @returns {Promise<Omit<HealthReport, 'attempt' | 'attempts'>>}
 */
export async function runChecks({ url, expectCommit = null, timeoutMs = 10_000, fetchImpl = fetch }) {
  const baseUrl = normalizeBaseUrl(url);
  /** @type {CheckResult[]} */
  const checks = [];
  /** @type {VersionInfo | null} */
  let version = null;

  /**
   * @param {string} name
   * @param {boolean} ok
   * @param {string} detail
   * @param {number | null} [durationMs]
   */
  const record = (name, ok, detail, durationMs = null) => {
    checks.push({ name, ok, detail, durationMs });
    return ok;
  };
  const finish = () => ({
    url: baseUrl,
    ok: checks.length > 0 && checks.every((check) => check.ok),
    checkedAt: new Date().toISOString(),
    checks,
    version,
  });

  // 1. Página inicial. Sem ela, as demais verificações não fazem sentido.
  let html = '';
  let pageUrl = baseUrl;
  try {
    const { response, durationMs } = await timedFetch(fetchImpl, baseUrl, timeoutMs);
    const type = (response.headers.get('content-type') ?? '').split(';')[0] ?? '';
    html = await response.text();
    pageUrl = response.url || baseUrl;
    const ok = response.status === 200 && type === 'text/html';
    if (!record('Página inicial', ok, `HTTP ${response.status}${type ? ` · ${type}` : ''}`, durationMs))
      return finish();
  } catch (error) {
    record('Página inicial', false, describeError(error));
    return finish();
  }

  // 2. Conteúdo: confirma que é a SPA certa, e não uma página de erro com status 200.
  const missing = EXPECTED_MARKERS.filter((marker) => !html.includes(marker));
  record(
    'Conteúdo esperado',
    missing.length === 0,
    missing.length === 0 ? 'título e ponto de montagem da SPA encontrados' : `não encontrado: ${missing.join(', ')}`,
  );

  // 3. Arquivos que a página precisa para funcionar, baixados em paralelo.
  const assets = extractAssets(html, pageUrl);
  /**
   * @param {string | null} assetUrl
   * @param {string} expectedType
   * @returns {Promise<[boolean, string, number | null]>}
   */
  const checkAsset = async (assetUrl, expectedType) => {
    if (!assetUrl) return [false, 'não referenciado no HTML', null];
    try {
      const { response, durationMs } = await timedFetch(fetchImpl, assetUrl, timeoutMs);
      const size = (await response.arrayBuffer()).byteLength;
      const type = response.headers.get('content-type') ?? '';
      const ok = response.status === 200 && type.includes(expectedType) && size > 0;
      return [ok, `HTTP ${response.status} · ${(size / 1024).toFixed(1)} KB`, durationMs];
    } catch (error) {
      return [false, describeError(error), null];
    }
  };
  const [script, stylesheet] = await Promise.all([
    checkAsset(assets.script, 'javascript'),
    checkAsset(assets.stylesheet, 'text/css'),
  ]);
  record('Script principal', ...script);
  record('Folha de estilos', ...stylesheet);

  // 4. Versão publicada. O parâmetro "t" evita que um cache devolva o arquivo antigo.
  const versionUrl = new URL('version.json', pageUrl);
  versionUrl.searchParams.set('t', String(Date.now()));
  try {
    const { response, durationMs } = await timedFetch(fetchImpl, versionUrl.href, timeoutMs);
    if (response.status !== 200) {
      record('Versão publicada', false, `HTTP ${response.status}`, durationMs);
    } else {
      const data = /** @type {Partial<VersionInfo>} */ (await response.json());
      if (typeof data.version !== 'string' || typeof data.commit !== 'string') {
        record('Versão publicada', false, 'version.json sem os campos "version" e "commit"', durationMs);
      } else {
        version = { version: data.version, commit: data.commit, builtAt: data.builtAt };
        const label = `${data.version} (${data.commit.slice(0, 7)})`;
        if (expectCommit && data.commit !== expectCommit) {
          record('Versão publicada', false, `no ar: ${label} · esperado: ${expectCommit.slice(0, 7)}`, durationMs);
        } else {
          record('Versão publicada', true, label, durationMs);
        }
      }
    }
  } catch (error) {
    record('Versão publicada', false, describeError(error));
  }

  return finish();
}

/**
 * Repete as verificações em caso de falha, para não acusar indisponibilidade por uma
 * instabilidade momentânea (ou pela propagação de um deploy recém-feito).
 *
 * @param {Parameters<typeof runChecks>[0]} options
 * @param {{ attempts?: number, delayMs?: number, sleep?: (ms: number) => Promise<void>, log?: (message: string) => void }} [retry]
 * @returns {Promise<HealthReport>}
 */
export async function checkWithRetries(options, retry = {}) {
  const {
    attempts = 3,
    delayMs = 15_000,
    sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    log = () => undefined,
  } = retry;
  /** @type {HealthReport | undefined} */
  let report;
  // As tentativas são sequenciais por definição: cada uma só acontece se a anterior falhar.
  /* oxlint-disable no-await-in-loop */
  for (let attempt = 1; attempt <= attempts; attempt++) {
    report = { ...(await runChecks(options)), attempt, attempts };
    if (report.ok) break;
    if (attempt < attempts) {
      const failed = report.checks.filter((check) => !check.ok).map((check) => check.name);
      log(`Tentativa ${attempt}/${attempts} falhou (${failed.join(', ')}); nova tentativa em ${delayMs / 1000}s.`);
      await sleep(delayMs);
    }
  }
  /* oxlint-enable no-await-in-loop */
  return /** @type {HealthReport} */ (report);
}

/** @param {HealthReport} report */
export function toMarkdown(report) {
  const lines = [
    report.ok ? '### ✅ Aplicação disponível' : '### ❌ Aplicação indisponível ou com falha',
    '',
    `- **URL:** ${report.url}`,
    `- **Verificado em:** ${report.checkedAt.replace('T', ' ').replace(/\.\d+Z$/, ' UTC')}`,
    `- **Tentativa:** ${report.attempt} de ${report.attempts}`,
    `- **Versão no ar:** ${report.version ? `${report.version.version} (${report.version.commit.slice(0, 7)})` : 'não identificada'}`,
    '',
    '| Verificação | Resultado | Detalhe | Tempo |',
    '|---|:---:|---|---:|',
  ];
  for (const check of report.checks) {
    const time = check.durationMs === null ? '—' : `${check.durationMs} ms`;
    lines.push(`| ${check.name} | ${check.ok ? '✅' : '❌'} | ${check.detail.replaceAll('|', '\\|')} | ${time} |`);
  }
  return lines.join('\n');
}

/**
 * @param {string[]} args
 * @param {string} name
 */
const option = (args, name) =>
  args
    .find((arg) => arg.startsWith(`--${name}=`))
    ?.split('=')
    .slice(1)
    .join('=');

/**
 * @param {string[]} args
 * @param {{ fetchImpl?: FetchLike, sleep?: (ms: number) => Promise<void> }} [deps]
 */
export async function main(args, deps = {}) {
  const url = args.find((arg) => !arg.startsWith('--'));
  const attempts = Number(option(args, 'attempts') ?? 3);
  const delaySeconds = Number(option(args, 'delay') ?? 15);
  const timeoutSeconds = Number(option(args, 'timeout') ?? 10);
  const expectCommit = option(args, 'expect-commit') || null;
  const reportFile = option(args, 'report');

  const validNumbers = [attempts, delaySeconds, timeoutSeconds].every((n) => Number.isFinite(n) && n >= 0);
  if (!url || !URL.canParse(url) || !validNumbers || attempts < 1) {
    console.error(
      'Uso: node scripts/health-check.mjs <url> [--expect-commit=<sha>] [--attempts=3] [--delay=15] [--timeout=10] [--report=<arquivo.md>]',
    );
    return 2;
  }

  const report = await checkWithRetries(
    { url, expectCommit, timeoutMs: timeoutSeconds * 1000, fetchImpl: deps.fetchImpl },
    { attempts, delayMs: delaySeconds * 1000, sleep: deps.sleep, log: (message) => console.log(message) },
  );
  const markdown = toMarkdown(report);
  console.log(markdown);

  if (reportFile) writeFileSync(reportFile, `${markdown}\n`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`);
  if (process.env.GITHUB_OUTPUT) {
    const failed = report.checks.filter((check) => !check.ok).map((check) => `${check.name}: ${check.detail}`);
    const outputs = {
      status: report.ok ? 'up' : 'down',
      summary: report.ok ? 'todas as verificações passaram' : failed.join('; '),
      version: report.version?.version ?? '',
      commit: report.version?.commit ?? '',
    };
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      Object.entries(outputs)
        .map(([key, value]) => `${key}=${value.replaceAll('\n', ' ')}\n`)
        .join(''),
    );
  }
  if (!report.ok) console.log(`::error title=Health check falhou::${report.url} indisponível ou com falha.`);
  return report.ok ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main(process.argv.slice(2));
}
