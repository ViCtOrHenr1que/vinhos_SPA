#!/usr/bin/env node
/**
 * Portão de segurança para resultados de análise estática (SAST) no formato SARIF,
 * como os gerados pelo CodeQL.
 *
 * Lista todos os alertas (no terminal e no resumo do job do GitHub Actions) e encerra
 * com erro se algum tiver severidade de segurança igual ou acima do mínimo. O padrão
 * é 7.0, que corresponde a "alta" na escala usada pelo GitHub:
 * crítica >= 9.0 · alta >= 7.0 · média >= 4.0 · baixa > 0.
 *
 * Uso: node scripts/ci/sarif-gate.mjs <arquivo.sarif | pasta com .sarif> [--min-severity=7]
 */
import { appendFileSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * @typedef {object} Finding
 * @property {string} ruleId
 * @property {number} severity Severidade de segurança, de 0 a 10.
 * @property {string} message
 * @property {string} file
 * @property {number | null} line
 */

export const DEFAULT_MIN_SEVERITY = 7;

/** @type {ReadonlyArray<readonly [number, string]>} */
const SEVERITY_LABELS = [
  [9, 'crítica'],
  [7, 'alta'],
  [4, 'média'],
  [0.1, 'baixa'],
];

/** @param {number} score */
export function severityLabel(score) {
  return SEVERITY_LABELS.find(([min]) => score >= min)?.[1] ?? 'informativa';
}

/**
 * Extrai os alertas de um documento SARIF. A severidade vem da regra que gerou
 * o alerta, que o CodeQL publica em `tool.driver` ou em `tool.extensions`.
 *
 * @param {any} sarif
 * @returns {Finding[]}
 */
export function collectFindings(sarif) {
  /** @type {Finding[]} */
  const findings = [];
  for (const run of sarif?.runs ?? []) {
    const rules = new Map();
    const allRules = [
      ...(run.tool?.driver?.rules ?? []),
      ...(run.tool?.extensions ?? []).flatMap((/** @type {any} */ ext) => ext.rules ?? []),
    ];
    for (const rule of allRules) rules.set(rule.id, rule);

    for (const result of run.results ?? []) {
      const ruleId = result.ruleId ?? result.rule?.id ?? 'regra-desconhecida';
      const score = Number(rules.get(ruleId)?.properties?.['security-severity'] ?? 0);
      const location = result.locations?.[0]?.physicalLocation;
      findings.push({
        ruleId,
        severity: Number.isFinite(score) ? score : 0,
        message: result.message?.text ?? '',
        file: location?.artifactLocation?.uri ?? '',
        line: location?.region?.startLine ?? null,
      });
    }
  }
  return findings.sort((a, b) => b.severity - a.severity);
}

/**
 * @param {Finding[]} findings
 * @param {number} minSeverity
 */
export function evaluate(findings, minSeverity = DEFAULT_MIN_SEVERITY) {
  const blocking = findings.filter((finding) => finding.severity >= minSeverity);
  return { blocking, passed: blocking.length === 0 };
}

/** @param {string} text */
const escapeCell = (text) => text.replaceAll('|', '\\|').replaceAll('\n', ' ');

/**
 * @param {Finding[]} findings
 * @param {number} minSeverity
 */
export function toMarkdown(findings, minSeverity = DEFAULT_MIN_SEVERITY) {
  const { blocking, passed } = evaluate(findings, minSeverity);
  const lines = ['### SAST: análise estática de segurança', ''];

  if (findings.length === 0) {
    lines.push('✅ Nenhum alerta encontrado.');
    return lines.join('\n');
  }

  lines.push(
    passed
      ? `✅ ${findings.length} alerta(s), nenhum com severidade ${severityLabel(minSeverity)} ou maior.`
      : `❌ ${blocking.length} de ${findings.length} alerta(s) com severidade ${severityLabel(minSeverity)} ou maior: pipeline bloqueado.`,
    '',
    '| Severidade | Regra | Local | Descrição |',
    '|---|---|---|---|',
  );
  for (const finding of findings) {
    const where = finding.line ? `${finding.file}:${finding.line}` : finding.file;
    lines.push(
      `| ${severityLabel(finding.severity)} (${finding.severity.toFixed(1)}) | \`${finding.ruleId}\` | \`${escapeCell(where)}\` | ${escapeCell(finding.message)} |`,
    );
  }
  return lines.join('\n');
}

/** @param {string} target */
function readSarif(target) {
  const files = statSync(target).isDirectory()
    ? readdirSync(target)
        .filter((name) => name.endsWith('.sarif'))
        .map((name) => join(target, name))
    : [target];
  return files.map((file) => JSON.parse(readFileSync(file, 'utf8')));
}

/** @param {string[]} args */
export function main(args) {
  const target = args.find((arg) => !arg.startsWith('--'));
  const minArg = args.find((arg) => arg.startsWith('--min-severity='));
  const minSeverity = minArg ? Number(minArg.split('=')[1]) : DEFAULT_MIN_SEVERITY;

  if (!target || !Number.isFinite(minSeverity)) {
    console.error('Uso: node scripts/ci/sarif-gate.mjs <arquivo.sarif | pasta> [--min-severity=7]');
    return 2;
  }

  const findings = readSarif(target).flatMap(collectFindings);
  const { blocking, passed } = evaluate(findings, minSeverity);
  const report = toMarkdown(findings, minSeverity);

  console.log(report);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
  // Anotações: cada alerta bloqueante aparece no arquivo e na linha correspondentes.
  for (const finding of blocking) {
    console.log(`::error file=${finding.file},line=${finding.line ?? 1}::[${finding.ruleId}] ${finding.message}`);
  }
  return passed ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main(process.argv.slice(2)));
}
