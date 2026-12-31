// Builds ContextBudget Pro Gumroad ZIP (Offline HTML Pro + CLI/MCP + 12 Token-Saving Agent Templates) + Cover/Thumbnail PNGs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const templatesDir = path.join(dist, 'agent-templates');
fs.mkdirSync(templatesDir, { recursive: true });

const productId = process.env.CONTEXTBUDGET_PRODUCT_ID || '__GUMROAD_PRODUCT_ID__';

// Wire Product ID into index.html
let webHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/__GUMROAD_PRODUCT_ID__/g, productId);
fs.writeFileSync(path.join(root, 'index.html'), webHtml, 'utf8');

// Build standalone offline HTML Pro (inline engine, zero server needed, works via file://)
const engineSrc = fs.readFileSync(path.join(root, 'src/engine.mjs'), 'utf8')
  .replace(/export const /g, 'const ')
  .replace(/export function /g, 'function ');

const offlineHtml = webHtml.replace(
  `<script type="module">\n  import { estimateCosts, redactSecrets, compressCodeSkeleton, packContextFiles } from './src/engine.mjs';`,
  `<script>\n  window.__CONTEXTBUDGET_OFFLINE_PRO__ = true;\n${engineSrc}\n`
);
fs.writeFileSync(path.join(dist, 'ContextBudget-Pro-Offline.html'), offlineHtml, 'utf8');

// Generate 12 production token-saving CLAUDE.md / AGENTS.md / .cursorrules templates
const templates = {
  '01-typescript-nextjs-CLAUDE.md': `# TypeScript / Next.js Token-Saving Rules\n- Prefer reading exported types/interfaces before full component implementations.\n- Never dump lockfiles, .next/, or node_modules into context.\n- Batch parallel reads; edit with minimal surgical diffs.\n- Run \`npx tsc --noEmit\` once after all edits, not per file.\n`,
  '02-python-fastapi-CLAUDE.md': `# Python / FastAPI Token-Saving Rules\n- Read Pydantic schemas (schemas.py) and route signatures first.\n- Keep virtualenvs (.venv/), __pycache__/, and migration archives out of context.\n- Use \`pytest -q --tb=short\` to avoid huge stack traces eating output tokens.\n`,
  '03-rust-systems-CLAUDE.md': `# Rust Token-Saving Rules\n- Inspect lib.rs, traits, and struct definitions before impl blocks.\n- Never inspect target/ or Cargo.lock.\n- Run \`cargo check --message-format=short\` to cut compiler noise by 70%.\n`,
  '04-cpp-embedded-CLAUDE.md': `# C++ / Embedded Token-Saving Rules\n- Read header files (.hpp/.h) first; only open .cpp when modifying bodies.\n- Exclude build/, CMakeFiles/, vendor HAL headers.\n- Summarize register maps as compact Markdown tables.\n`,
  '05-go-backend-AGENTS.md': `# Go Microservice Rules\n- Inspect interface definitions and cmd/ entrypoints first.\n- Use \`go test ./... -count=1\` with concise failure output.\n- Keep edits idiomatic, explicit error returns, zero extra deps.\n`,
  '06-react-tailwind-cursorrules.txt': `Always check existing components and hooks before creating new ones.\nKeep replies concise: diff + verification command only.\nNever rewrite entire files when changing <20 lines.\n`,
  '07-monorepo-context-budget-AGENTS.md': `# Monorepo Context Budget Protocol\n- Before reading >5 files, run \`contextbudget pack <dir> --max-tokens 24000 --compress auto\`.\n- Always redact .env and config dumps before quoting in prompts.\n- Keep prompt cache warm: never mutate top-level system rules mid-session.\n`,
  '08-security-audit-checklist-AGENTS.md': `# Security Review Prompt Guardrails\n- Run \`contextbudget redact\` on all logs and configs prior to LLM analysis.\n- Focus on auth boundaries, SQL/command injection, SSRF, and secret handling.\n- Output severity table: Critical | File:Line | Fix.\n`,
  '09-code-review-low-token-prompt.md': `# High-Signal Low-Token Code Review Prompt\nReview only the git diff below. List ONLY bugs, race conditions, security flaws, or breaking API changes. Format: \`[SEVERITY] file:line — issue -> 1-line fix\`. Skip style nits.\n`,
  '10-refactor-architect-prompt.md': `# Skeleton-First Architecture Prompt\nBelow is the skeleton-compressed repository (signatures & types only). Propose the minimal refactoring plan in <=10 bullets before requesting any full implementation file.\n`,
  '11-bug-repro-minimal-prompt.md': `# Minimal Bug Triage Prompt\nGiven the failing test output (last 40 lines) and the two relevant functions, state root cause in 2 sentences and output the exact minimal patch.\n`,
  '12-mcp-config-claude-cursor.json': JSON.stringify({
    mcpServers: {
      contextbudget: {
        command: 'node',
        args: ['/ABSOLUTE/PATH/TO/contextbudget/bin/contextbudget-mcp.mjs'],
      },
    },
  }, null, 2),
};

for (const [name, body] of Object.entries(templates)) {
  fs.writeFileSync(path.join(templatesDir, name), body, 'utf8');
}

execFileSync('python3', [
  '-c',
  `
import zipfile, os
from PIL import Image, ImageDraw, ImageFont

root = ${JSON.stringify(root)}
dist = ${JSON.stringify(dist)}
tdir = ${JSON.stringify(templatesDir)}

readme = """ContextBudget Pro Kit v1.0.0 — Offline LLM Cost Optimizer + Local MCP Server + 12 Agent Templates
====================================================================================================

What's inside:
1. ContextBudget-Pro-Offline.html — Double-click to open the pre-unlocked Pro web app offline.
2. mcp-server/ — Zero-dependency local Node.js CLI & MCP server (Claude Code, Claude Desktop, Cursor, Windsurf).
3. agent-templates/ — 12 battle-tested token-saving CLAUDE.md / AGENTS.md / .cursorrules templates.
4. Live Web App: https://p-valentin.github.io/contextbudget/
"""
with open(os.path.join(dist, 'README.txt'), 'w') as f:
    f.write(readme)

with zipfile.ZipFile(os.path.join(dist, 'ContextBudget-Pro-v1.0.0.zip'), 'w', zipfile.ZIP_DEFLATED) as z:
    z.write(os.path.join(dist, 'ContextBudget-Pro-Offline.html'), 'ContextBudget-Pro-Offline.html')
    z.write(os.path.join(dist, 'README.txt'), 'README.txt')
    for rel in ['package.json', 'Dockerfile', 'LICENSE', 'src/engine.mjs', 'bin/contextbudget.mjs', 'bin/contextbudget-mcp.mjs']:
        z.write(os.path.join(root, rel), f'mcp-server/{rel}')
    for fn in sorted(os.listdir(tdir)):
        z.write(os.path.join(tdir, fn), f'agent-templates/{fn}')

def font(sz, bold=False):
    for p in ['/usr/share/fonts/TTF/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/TTF/DejaVuSans.ttf',
              '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/dejavu/DejaVuSans.ttf']:
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()

img = Image.new('RGB', (1280, 720), '#090d16')
d = ImageDraw.Draw(img)
d.rounded_rectangle([48, 48, 1232, 672], radius=24, fill='#111827', outline='#10b981', width=3)
d.rounded_rectangle([84, 86, 510, 134], radius=12, fill='#064e3b')
d.text((104, 98), 'LOCAL MCP SERVER + OFFLINE PRO TOOLKIT', fill='#6ee7b7', font=font(17, True))
d.text((84, 165), 'ContextBudget Pro', fill='#ffffff', font=font(68, True))
d.text((84, 255), 'Cut LLM Token Bills 60-80% & Block Secret Leaks Locally', fill='#34d399', font=font(30, True))
d.text((84, 330), '• Exact cost table across 12 models (Claude 4.5, GPT-5, Gemini 2.5, DeepSeek)', fill='#e2e8f0', font=font(22))
d.text((84, 375), '• Auto-redact 14+ secret types (AWS, Stripe, OpenAI, JWT, PEM, DB URIs)', fill='#e2e8f0', font=font(22))
d.text((84, 420), '• Skeleton Code Compressor + Repo XML Packer + Local MCP Server (0 deps)', fill='#e2e8f0', font=font(22))
d.text((84, 465), '• Includes 12 CLAUDE.md / AGENTS.md / .cursorrules templates · €15 Lifetime', fill='#a5b4fc', font=font(22, True))
img.save(os.path.join(dist, 'cover.png'))

th = Image.new('RGB', (600, 600), '#090d16')
td = ImageDraw.Draw(th)
td.rounded_rectangle([24, 24, 576, 576], radius=24, fill='#111827', outline='#10b981', width=4)
td.text((54, 68), 'MCP SERVER + WEB APP', fill='#6ee7b7', font=font(24, True))
td.text((54, 135), 'Context', fill='#ffffff', font=font(70, True))
td.text((54, 215), 'Budget Pro', fill='#34d399', font=font(66, True))
td.text((54, 325), 'Cut LLM Tokens 60-80%', fill='#e2e8f0', font=font(30, True))
td.text((54, 370), '+ Secret Redactor + 12 Templates', fill='#9ca3af', font=font(23))
td.rounded_rectangle([54, 456, 546, 536], radius=14, fill='#059669')
td.text((92, 480), '100% Local · €15 Lifetime', fill='#ffffff', font=font(26, True))
th.save(os.path.join(dist, 'thumbnail.png'))
print('ContextBudget built & bundled!')
`,
]);
