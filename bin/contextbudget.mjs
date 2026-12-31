#!/usr/bin/env node
// ContextBudget CLI — Offline Token Cost Estimator, Secret Redactor & Context Packer
import fs from 'node:fs';
import path from 'node:path';
import { estimateCosts, redactSecrets, compressCodeSkeleton, packContextFiles } from '../src/engine.mjs';

const args = process.argv.slice(2);
const cmd = args[0] || 'help';

function readInput(target) {
  if (!target || target === '-') return fs.readFileSync(0, 'utf8');
  return fs.readFileSync(target, 'utf8');
}

if (cmd === 'help' || cmd === '--help' || cmd === '-h') {
  console.log(`ContextBudget v1.0.0 — Offline LLM Token Cost, Secret Redactor & Code Skeletonizer
Usage:
  contextbudget cost <file|-> [--out 1000] [--cache 0.5]
  contextbudget redact <file|->
  contextbudget compress <file>
  contextbudget pack <dir> [--max-tokens 32000] [--compress auto|always|never] [--format xml|markdown]
  contextbudget-mcp   (runs stdio Model Context Protocol server)`);
  process.exit(0);
}

if (cmd === 'cost') {
  const text = readInput(args[1]);
  const outIdx = args.indexOf('--out');
  const cacheIdx = args.indexOf('--cache');
  const res = estimateCosts(text, {
    expectedOutputTokens: outIdx > -1 ? Number(args[outIdx + 1]) : 1000,
    cacheHitRatio: cacheIdx > -1 ? Number(args[cacheIdx + 1]) : 0,
  });
  console.log(`Tokens: ${res.inputTokens.toLocaleString()} in / ${res.expectedOutputTokens.toLocaleString()} out (${res.lines} lines)\n`);
  for (const m of res.models) {
    console.log(`${m.name.padEnd(20)} $${m.totalCostUsd.toFixed(5).padStart(9)}  (${m.contextPct}% of ${(m.context / 1000).toFixed(0)}k)`);
  }
} else if (cmd === 'redact') {
  const text = readInput(args[1]);
  const res = redactSecrets(text);
  process.stderr.write(`Redacted ${res.count} secret(s).\n`);
  process.stdout.write(res.redacted);
} else if (cmd === 'compress') {
  const file = args[1];
  const text = readInput(file);
  const res = compressCodeSkeleton(text, file || 'file.ts');
  process.stderr.write(`Compressed: ${res.originalTokens} -> ${res.compressedTokens} tokens (-${res.savedPct}%).\n`);
  process.stdout.write(res.compressed + '\n');
} else if (cmd === 'pack') {
  const dir = path.resolve(args[1] || '.');
  const maxIdx = args.indexOf('--max-tokens');
  const compIdx = args.indexOf('--compress');
  const fmtIdx = args.indexOf('--format');
  const files = [];
  const skip = new Set(['.git', 'node_modules', 'dist', 'build', '.venv', '__pycache__', 'target']);
  function walk(d) {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      if (ent.isDirectory()) { if (!skip.has(ent.name)) walk(path.join(d, ent.name)); }
      else if (ent.isFile()) {
        const full = path.join(d, ent.name);
        if (fs.statSync(full).size > 250000) continue;
        const c = fs.readFileSync(full, 'utf8');
        if (!c.includes('\u0000')) files.push({ path: path.relative(dir, full), content: c });
      }
    }
  }
  walk(dir);
  const res = packContextFiles(files, {
    maxTokens: maxIdx > -1 ? Number(args[maxIdx + 1]) : 32000,
    compress: compIdx > -1 ? args[compIdx + 1] : 'auto',
    format: fmtIdx > -1 ? args[fmtIdx + 1] : 'xml',
  });
  process.stderr.write(`Packed ${res.includedCount} files: ${res.originalTotalTokens} -> ${res.finalTotalTokens} tokens (-${res.savedPct}%), ${res.secretsRedacted} secrets redacted.\n`);
  process.stdout.write(res.output + '\n');
} else {
  console.error(`Unknown command: ${cmd}`);
  process.exit(1);
}
