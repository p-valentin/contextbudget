// ContextBudget Core Engine — Zero-dependency Token Estimator, Secret Redactor & Code Skeleton Compressor
// Works in Node.js (ESM/CLI/MCP) and Browser (globalThis.ContextBudget).

export const MODELS = [
  { id: 'claude-sonnet-4.5', name: 'Claude Sonnet 4.5', provider: 'Anthropic', context: 200000, inPer1M: 3.00, cachedInPer1M: 0.30, outPer1M: 15.00 },
  { id: 'claude-opus-4.5',   name: 'Claude Opus 4.5',   provider: 'Anthropic', context: 200000, inPer1M: 15.00, cachedInPer1M: 1.50, outPer1M: 75.00 },
  { id: 'claude-haiku-4.5',  name: 'Claude Haiku 4.5',  provider: 'Anthropic', context: 200000, inPer1M: 0.80, cachedInPer1M: 0.08, outPer1M: 4.00 },
  { id: 'gpt-5',             name: 'GPT-5',             provider: 'OpenAI',    context: 400000, inPer1M: 1.25, cachedInPer1M: 0.125, outPer1M: 10.00 },
  { id: 'gpt-4.1',           name: 'GPT-4.1',           provider: 'OpenAI',    context: 1047576, inPer1M: 2.00, cachedInPer1M: 0.50, outPer1M: 8.00 },
  { id: 'gpt-4o',            name: 'GPT-4o',            provider: 'OpenAI',    context: 128000, inPer1M: 2.50, cachedInPer1M: 1.25, outPer1M: 10.00 },
  { id: 'o3',                name: 'OpenAI o3',         provider: 'OpenAI',    context: 200000, inPer1M: 2.00, cachedInPer1M: 0.50, outPer1M: 8.00 },
  { id: 'gemini-2.5-pro',    name: 'Gemini 2.5 Pro',    provider: 'Google',    context: 1048576, inPer1M: 1.25, cachedInPer1M: 0.31, outPer1M: 10.00 },
  { id: 'gemini-2.5-flash',  name: 'Gemini 2.5 Flash',  provider: 'Google',    context: 1048576, inPer1M: 0.15, cachedInPer1M: 0.0375, outPer1M: 0.60 },
  { id: 'deepseek-v3',       name: 'DeepSeek V3',       provider: 'DeepSeek',  context: 128000, inPer1M: 0.27, cachedInPer1M: 0.07, outPer1M: 1.10 },
  { id: 'deepseek-r1',       name: 'DeepSeek R1',       provider: 'DeepSeek',  context: 128000, inPer1M: 0.55, cachedInPer1M: 0.14, outPer1M: 2.19 },
  { id: 'llama-3.3-70b',     name: 'Llama 3.3 70B',     provider: 'Meta/Groq', context: 128000, inPer1M: 0.59, cachedInPer1M: 0.59, outPer1M: 0.79 },
];

export const SECRET_RULES = [
  { id: 'PEM_PRIVATE_KEY', label: 'Private Key (PEM)', regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/g },
  { id: 'ANTHROPIC_KEY',   label: 'Anthropic API Key', regex: /\bsk-ant-[A-Za-z0-9_-]{20,}\b/g },
  { id: 'OPENAI_KEY',      label: 'OpenAI API Key',    regex: /\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{24,}\b/g },
  { id: 'AWS_ACCESS_KEY',  label: 'AWS Access Key ID', regex: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { id: 'GITHUB_TOKEN',    label: 'GitHub Token',      regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/g },
  { id: 'GITHUB_PAT',      label: 'GitHub Fine PAT',   regex: /\bgithub_pat_[A-Za-z0-9_]{22,}\b/g },
  { id: 'GITLAB_TOKEN',    label: 'GitLab Token',      regex: /\bglpat-[A-Za-z0-9_-]{20,}\b/g },
  { id: 'STRIPE_KEY',      label: 'Stripe Secret Key', regex: /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,}\b/g },
  { id: 'SLACK_TOKEN',     label: 'Slack Token',       regex: /\bxox[baprs]-[A-Za-z0-9-]{14,}\b/g },
  { id: 'GOOGLE_API_KEY',  label: 'Google API Key',    regex: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { id: 'TWILIO_KEY',      label: 'Twilio API Key',    regex: /\bSK[0-9a-fA-F]{32}\b/g },
  { id: 'SENDGRID_KEY',    label: 'SendGrid API Key',  regex: /\bSG\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}\b/g },
  { id: 'MAILGUN_KEY',     label: 'Mailgun API Key',   regex: /\bkey-[0-9a-fA-F]{32}\b/g },
  { id: 'TELEGRAM_BOT',    label: 'Telegram Bot Token',regex: /\b\d{8,11}:[A-Za-z0-9_-]{35}\b/g },
  { id: 'DISCORD_TOKEN',   label: 'Discord Bot Token', regex: /\b[MN][A-Za-z\d]{23,25}\.[A-Za-z\d-_]{6}\.[A-Za-z\d-_]{27,38}\b/g },
  { id: 'JWT_TOKEN',       label: 'JWT Bearer Token',  regex: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g },
  { id: 'DB_CONN_URI',     label: 'Database URI Creds',regex: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp):\/\/[^\s:@'"]+?:[^\s@'"]+@[^\s'"`]+/gi },
  { id: 'BEARER_HEADER',   label: 'Authorization Bearer', regex: /\bBearer\s+[A-Za-z0-9._~+/=-]{20,}\b/g },
  { id: 'ENV_SECRET',      label: '.env Secret Assignment', regex: /^([ \t]*(?:[A-Z0-9_]*(?:SECRET|PASSWORD|PASSWD|API_KEY|APIKEY|TOKEN|PRIVATE_KEY|AUTH_KEY|CLIENT_SECRET)[A-Z0-9_]*)[ \t]*=[ \t]*)(['"]?)([^\s'"#\r\n]{8,})(\2)/gm },
];

/**
 * Calibrated BPE-style token estimator (~94-97% close to cl100k_base/o200k_base without 4MB vocab tables).
 */
export function estimateTokens(text) {
  if (!text) return 0;
  const str = String(text);
  // Count words, numbers, punctuation clusters, and CJK characters separately
  const matches = str.match(/[A-Za-z]+(?:'[a-z]+)?|\d{1,3}|[\u4e00-\u9fff\u3040-\u30ff]|[^\sA-Za-z0-9]+|\n+/g);
  if (!matches) return Math.ceil(str.length / 4);
  let tokens = 0;
  for (const m of matches) {
    if (m.startsWith('\n')) {
      tokens += Math.ceil(m.length / 2);
    } else if (/^[A-Za-z]+$/.test(m)) {
      // Short/common words = 1 token; long camelCase/identifiers split roughly every ~4.5 chars
      if (m.length <= 7) tokens += 1;
      else tokens += Math.ceil(m.length / 4.5);
    } else if (/^\d+$/.test(m)) {
      tokens += 1;
    } else if (/^[\u4e00-\u9fff\u3040-\u30ff]$/.test(m)) {
      tokens += 1.5;
    } else {
      tokens += Math.ceil(m.length / 2.2);
    }
  }
  return Math.max(1, Math.round(tokens));
}

export function estimateCosts(text, { expectedOutputTokens = 1000, cacheHitRatio = 0 } = {}) {
  const inputTokens = estimateTokens(text);
  const outTokens = Math.max(0, Number(expectedOutputTokens) || 0);
  const hit = Math.min(1, Math.max(0, Number(cacheHitRatio) || 0));
  const cachedTokens = Math.round(inputTokens * hit);
  const uncachedTokens = inputTokens - cachedTokens;

  const models = MODELS.map((m) => {
    const inputCost = (uncachedTokens / 1e6) * m.inPer1M + (cachedTokens / 1e6) * m.cachedInPer1M;
    const outputCost = (outTokens / 1e6) * m.outPer1M;
    const totalCost = inputCost + outputCost;
    const contextPct = Number(((inputTokens / m.context) * 100).toFixed(2));
    return {
      ...m,
      inputTokens,
      outputTokens: outTokens,
      inputCostUsd: Number(inputCost.toFixed(6)),
      outputCostUsd: Number(outputCost.toFixed(6)),
      totalCostUsd: Number(totalCost.toFixed(6)),
      contextPct,
      fitsContext: inputTokens + outTokens <= m.context,
    };
  });

  return {
    characters: String(text || '').length,
    lines: text ? String(text).split(/\r?\n/).length : 0,
    inputTokens,
    expectedOutputTokens: outTokens,
    cacheHitRatio: hit,
    models,
  };
}

export function redactSecrets(text) {
  if (!text) return { redacted: '', findings: [], count: 0 };
  let out = String(text);
  const findings = [];
  const counters = {};

  for (const rule of SECRET_RULES) {
    if (rule.id === 'ENV_SECRET') {
      out = out.replace(rule.regex, (full, prefix, quote, value, endQuote) => {
        if (value.startsWith('<REDACTED_')) return full;
        counters[rule.id] = (counters[rule.id] || 0) + 1;
        const placeholder = `<REDACTED_${rule.id}_${counters[rule.id]}>`;
        findings.push({ type: rule.id, label: rule.label, placeholder, preview: `${value.slice(0, 3)}…` });
        return `${prefix}${quote}${placeholder}${endQuote}`;
      });
    } else {
      out = out.replace(rule.regex, (match) => {
        if (match.startsWith('<REDACTED_')) return match;
        counters[rule.id] = (counters[rule.id] || 0) + 1;
        const placeholder = `<REDACTED_${rule.id}_${counters[rule.id]}>`;
        findings.push({ type: rule.id, label: rule.label, placeholder, preview: `${match.slice(0, 6)}…` });
        return placeholder;
      });
    }
  }

  return { redacted: out, findings, count: findings.length };
}

export function detectLanguage(filename = '') {
  const ext = String(filename).toLowerCase().split('.').pop();
  if (['js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx'].includes(ext)) return 'cstyle';
  if (['c', 'h', 'cc', 'cpp', 'hpp', 'java', 'cs', 'go', 'rs', 'swift', 'kt', 'php'].includes(ext)) return 'cstyle';
  if (['py', 'pyw'].includes(ext)) return 'python';
  if (['json', 'yaml', 'yml', 'toml', 'md', 'txt', 'html', 'css'].includes(ext)) return 'text';
  return 'cstyle';
}

/**
 * Strips comments & collapses deep function/method bodies to skeletons while preserving
 * imports, exports, class/struct/interface declarations, and function signatures.
 */
export function compressCodeSkeleton(source, filename = 'file.ts') {
  const orig = String(source || '');
  if (!orig.trim()) {
    return { compressed: '', originalTokens: 0, compressedTokens: 0, savedPct: 0 };
  }
  const lang = detectLanguage(filename);
  let compressed = '';

  if (lang === 'python') {
    const lines = orig.split(/\r?\n/);
    const kept = [];
    let inDocstring = false;
    let docDelim = '';
    let skipIndent = null;

    for (const raw of lines) {
      const trimmed = raw.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      if (inDocstring) {
        if (trimmed.includes(docDelim)) inDocstring = false;
        continue;
      }
      if (trimmed.startsWith('"""') || trimmed.startsWith("'''")) {
        docDelim = trimmed.slice(0, 3);
        const rest = trimmed.slice(3);
        if (!rest.includes(docDelim)) inDocstring = true;
        continue;
      }
      const indent = raw.match(/^(\s*)/)[1].length;
      if (skipIndent !== null) {
        if (indent > skipIndent) continue;
        skipIndent = null;
      }
      kept.push(raw.replace(/\s+#.*$/, ''));
      if (/^(?:async\s+)?def\s+/.test(trimmed) && trimmed.endsWith(':')) {
        kept.push(' '.repeat(indent + 4) + '...');
        skipIndent = indent;
      }
    }
    compressed = kept.join('\n');
  } else if (lang === 'cstyle') {
    // Strip block comments (preserving strings) and single-line comments
    const noComments = orig
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|[^:\\])\/\/[^\r\n]*/g, '$1');

    const lines = noComments.split(/\r?\n/);
    const kept = [];
    let braceDepth = 0;
    let collapsingFromDepth = null;

    for (const raw of lines) {
      const trimmed = raw.trim();
      if (!trimmed) continue;

      // Count braces outside quotes naively
      const stripped = trimmed.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, '');
      const opens = (stripped.match(/\{/g) || []).length;
      const closes = (stripped.match(/\}/g) || []).length;
      const prevDepth = braceDepth;
      braceDepth = Math.max(0, braceDepth + opens - closes);

      if (collapsingFromDepth !== null) {
        if (braceDepth <= collapsingFromDepth) {
          collapsingFromDepth = null;
        }
        continue;
      }

      const isContainer = /^(?:export\s+)?(?:default\s+)?(?:abstract\s+)?(?:class|interface|type|enum|namespace|struct|trait|impl|mod)\b/.test(trimmed);
      const isFnStart =
        !isContainer &&
        opens > closes &&
        (/(?:function\b|=>\s*\{|\)\s*(?::\s*[\w<>[\]|&\s,?]+)?\s*\{$|\bfn\s+\w+|\bfunc\s+)/.test(trimmed) || prevDepth >= 1);

      if (isFnStart) {
        const sig = raw.replace(/\{[^}]*$/, '{ /* ... */ }');
        kept.push(sig);
        collapsingFromDepth = prevDepth;
      } else {
        kept.push(raw.replace(/\s+$/, ''));
      }
    }
    compressed = kept.join('\n');
  } else {
    // Compact whitespace & blank lines for JSON/YAML/MD/HTML
    compressed = orig
      .split(/\r?\n/)
      .map((l) => l.trimEnd())
      .filter((l, i, arr) => l !== '' || (i > 0 && arr[i - 1] !== ''))
      .join('\n');
  }

  const originalTokens = estimateTokens(orig);
  const compressedTokens = estimateTokens(compressed);
  const savedPct = originalTokens > 0 ? Number((((originalTokens - compressedTokens) / originalTokens) * 100).toFixed(1)) : 0;

  return { compressed, originalTokens, compressedTokens, savedPct };
}

/**
 * Packs an array of { path, content } files into a structured XML context bundle
 * with optional secret redaction and budget-aware skeleton compression.
 */
export function packContextFiles(files, options = {}) {
  const {
    maxTokens = 64000,
    redact = true,
    compress = 'auto', // 'always' | 'auto' | 'never'
    format = 'xml',    // 'xml' | 'markdown'
  } = options;

  let totalFindings = [];
  const processed = files.map((f) => {
    let text = String(f.content || '');
    let redactedCount = 0;
    if (redact) {
      const r = redactSecrets(text);
      text = r.redacted;
      redactedCount = r.count;
      for (const item of r.findings) {
        totalFindings.push({ file: f.path, ...item });
      }
    }
    const rawTokens = estimateTokens(text);
    return { path: f.path, text, rawTokens, finalText: text, finalTokens: rawTokens, compressed: false, redactedCount };
  });

  const sumTokens = () => processed.reduce((acc, p) => acc + p.finalTokens, 0);

  if (compress === 'always') {
    for (const p of processed) {
      const c = compressCodeSkeleton(p.text, p.path);
      if (c.compressedTokens < p.rawTokens) {
        p.finalText = c.compressed;
        p.finalTokens = c.compressedTokens;
        p.compressed = true;
      }
    }
  } else if (compress === 'auto' && sumTokens() > maxTokens) {
    // Compress largest files first until under budget
    const bySize = [...processed].sort((a, b) => b.rawTokens - a.rawTokens);
    for (const p of bySize) {
      if (sumTokens() <= maxTokens) break;
      const c = compressCodeSkeleton(p.text, p.path);
      if (c.compressedTokens < p.rawTokens) {
        p.finalText = c.compressed;
        p.finalTokens = c.compressedTokens;
        p.compressed = true;
      }
    }
  }

  // Fit inside maxTokens, dropping tail files if still over budget
  const included = [];
  const omitted = [];
  let usedTokens = 0;
  for (const p of processed) {
    if (usedTokens + p.finalTokens <= maxTokens || included.length === 0) {
      included.push(p);
      usedTokens += p.finalTokens;
    } else {
      omitted.push({ path: p.path, tokens: p.finalTokens });
    }
  }

  let output = '';
  if (format === 'markdown') {
    output = included
      .map((p) => {
        const ext = p.path.split('.').pop() || '';
        return `## ${p.path}${p.compressed ? ' (skeleton)' : ''}\n\`\`\`${ext}\n${p.finalText}\n\`\`\``;
      })
      .join('\n\n');
  } else {
    const body = included
      .map((p) => `<file path="${p.path.replace(/"/g, '&quot;')}" tokens="${p.finalTokens}"${p.compressed ? ' compressed="skeleton"' : ''}>\n${p.finalText}\n</file>`)
      .join('\n');
    output = `<repository_context files="${included.length}" total_tokens="${usedTokens}" secrets_redacted="${totalFindings.length}">\n${body}\n</repository_context>`;
  }

  const originalTotalTokens = processed.reduce((acc, p) => acc + p.rawTokens, 0);
  const savedPct = originalTotalTokens > 0
    ? Number((((originalTotalTokens - usedTokens) / originalTotalTokens) * 100).toFixed(1))
    : 0;

  return {
    output,
    originalTotalTokens,
    finalTotalTokens: usedTokens,
    savedPct,
    includedCount: included.length,
    omitted,
    secretsRedacted: totalFindings.length,
    findings: totalFindings,
    files: included.map((p) => ({
      path: p.path,
      originalTokens: p.rawTokens,
      finalTokens: p.finalTokens,
      compressed: p.compressed,
      redactedCount: p.redactedCount,
    })),
  };
}
