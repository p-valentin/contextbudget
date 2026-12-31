#!/usr/bin/env node
// ContextBudget Local MCP Server (stdio JSON-RPC 2.0, zero external dependencies)
// Tools: estimate_tokens_and_cost, redact_secrets, compress_code_skeleton, pack_context

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import {
  estimateCosts,
  redactSecrets,
  compressCodeSkeleton,
  packContextFiles,
} from '../src/engine.mjs';

const SERVER_INFO = {
  name: 'contextbudget-mcp',
  version: '1.0.0',
};

const PROTOCOL_VERSION = '2024-11-05';

const IGNORE_DIRS = new Set([
  '.git', 'node_modules', 'dist', 'build', '.next', '.venv', 'venv', '__pycache__', 'target', 'vendor', '.idea', '.vscode',
]);

const IGNORE_EXTS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.pdf', '.zip', '.tar', '.gz', '.woff', '.woff2', '.ttf', '.mp4', '.mp3', '.exe', '.dll', '.so', '.dylib', '.lock',
]);

const TOOLS = [
  {
    name: 'estimate_tokens_and_cost',
    description: 'Estimate BPE token count and exact USD cost across 12 LLM models (Claude 4.5, GPT-5/4.1/4o, Gemini 2.5, DeepSeek, Llama) for a prompt or code snippet.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Prompt, code, or document text to measure.' },
        expected_output_tokens: { type: 'number', description: 'Estimated model output tokens (default 1000).' },
        cache_hit_ratio: { type: 'number', description: 'Prompt cache hit ratio between 0 and 1 (default 0).' },
      },
      required: ['text'],
    },
  },
  {
    name: 'redact_secrets',
    description: 'Detect and replace API keys, JWTs, PEM private keys, DB URLs, and .env passwords with deterministic <REDACTED_*> placeholders locally.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Raw code, logs, or config text to sanitize before sending to an LLM.' },
      },
      required: ['text'],
    },
  },
  {
    name: 'compress_code_skeleton',
    description: 'Strip comments and collapse function/method bodies to skeletons for JS/TS/Python/C/C++/Go/Rust/Java, cutting tokens 60-80% while keeping signatures and types.',
    inputSchema: {
      type: 'object',
      properties: {
        source: { type: 'string', description: 'Source code to compress.' },
        filename: { type: 'string', description: 'Filename or extension hint (e.g. app.ts, main.py, lib.rs).' },
      },
      required: ['source'],
    },
  },
  {
    name: 'pack_context',
    description: 'Walk a local directory, auto-redact secrets, fit files within a token budget (auto-compressing large files into skeletons), and output an XML or Markdown context bundle.',
    inputSchema: {
      type: 'object',
      properties: {
        directory: { type: 'string', description: 'Absolute or relative directory path to pack.' },
        max_tokens: { type: 'number', description: 'Maximum token budget (default 32000).' },
        redact: { type: 'boolean', description: 'Auto-redact secrets (default true).' },
        compress: { type: 'string', enum: ['auto', 'always', 'never'], description: 'Skeleton compression mode (default auto).' },
        format: { type: 'string', enum: ['xml', 'markdown'], description: 'Output format (default xml).' },
        max_files: { type: 'number', description: 'Max files to read (default 100).' },
      },
      required: ['directory'],
    },
  },
];

function collectFiles(rootDir, maxFiles = 100) {
  const results = [];
  const absRoot = path.resolve(rootDir);

  function walk(dir) {
    if (results.length >= maxFiles) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const ent of entries) {
      if (results.length >= maxFiles) break;
      if (ent.isDirectory()) {
        if (IGNORE_DIRS.has(ent.name)) continue;
        walk(path.join(dir, ent.name));
      } else if (ent.isFile()) {
        const ext = path.extname(ent.name).toLowerCase();
        if (IGNORE_EXTS.has(ext)) continue;
        if (ent.name === 'package-lock.json' || ent.name === 'yarn.lock' || ent.name === 'pnpm-lock.yaml') continue;
        const full = path.join(dir, ent.name);
        try {
          const st = fs.statSync(full);
          if (st.size > 250_000) continue; // skip huge generated files
          const content = fs.readFileSync(full, 'utf8');
          if (content.includes('\u0000')) continue; // skip binary
          results.push({ path: path.relative(absRoot, full), content });
        } catch {
          // skip unreadable files
        }
      }
    }
  }

  walk(absRoot);
  return results;
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

function handleRequest(req) {
  const { id, method, params = {} } = req;

  if (method === 'initialize') {
    return send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: params.protocolVersion || PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      },
    });
  }

  if (method === 'notifications/initialized') {
    return; // notification: no response
  }

  if (method === 'ping') {
    return send({ jsonrpc: '2.0', id, result: {} });
  }

  if (method === 'tools/list') {
    return send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  }

  if (method === 'tools/call') {
    const toolName = params.name;
    const args = params.arguments || {};
    try {
      let data;
      if (toolName === 'estimate_tokens_and_cost') {
        data = estimateCosts(args.text || '', {
          expectedOutputTokens: args.expected_output_tokens ?? 1000,
          cacheHitRatio: args.cache_hit_ratio ?? 0,
        });
      } else if (toolName === 'redact_secrets') {
        data = redactSecrets(args.text || '');
      } else if (toolName === 'compress_code_skeleton') {
        data = compressCodeSkeleton(args.source || '', args.filename || 'file.ts');
      } else if (toolName === 'pack_context') {
        const dir = args.directory;
        if (!dir || !fs.existsSync(dir)) {
          throw new Error(`Directory not found: ${dir}`);
        }
        const files = collectFiles(dir, args.max_files ?? 100);
        data = packContextFiles(files, {
          maxTokens: args.max_tokens ?? 32000,
          redact: args.redact !== false,
          compress: args.compress || 'auto',
          format: args.format || 'xml',
        });
      } else {
        return send({
          jsonrpc: '2.0',
          id,
          error: { code: -32601, message: `Unknown tool: ${toolName}` },
        });
      }

      return send({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        },
      });
    } catch (err) {
      return send({
        jsonrpc: '2.0',
        id,
        result: {
          isError: true,
          content: [{ type: 'text', text: `Error: ${err.message}` }],
        },
      });
    }
  }

  if (id !== undefined) {
    send({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const req = JSON.parse(trimmed);
    handleRequest(req);
  } catch (err) {
    send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: `Parse error: ${err.message}` } });
  }
});
