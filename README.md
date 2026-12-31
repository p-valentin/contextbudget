# ContextBudget — Local MCP Server, CLI & Offline LLM Token/Secret Optimizer
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-p-valentin-contextbudget-7536a5dd/badge.svg)](https://www.tensorblock.co/mcp/servers/github-p-valentin-contextbudget-7536a5dd)


Estimate exact LLM token costs across **12 models**, auto-redact **14+ secret types** before anything hits an API, and compress source files into **code skeletons** (cutting input tokens **60–80%**) — **100% locally with zero npm dependencies**.

- **Live Offline Web App (zero install):** https://p-valentin.github.io/contextbudget/
- **ContextBudget Pro Kit (€15 one-time, optional):** https://valivali.gumroad.com/l/contextbudget

---

## MCP Tools Included (`contextbudget-mcp`)

| Tool | What it does |
|---|---|
| `estimate_tokens_and_cost` | BPE-calibrated token count + exact USD input/cached/output cost across Claude 4.5, GPT-5/4.1/4o, o3, Gemini 2.5, DeepSeek V3/R1, and Llama 3.3. |
| `redact_secrets` | Locally detects and replaces AWS keys, OpenAI/Anthropic/GitHub/GitLab/Stripe/Slack/Google keys, JWTs, PEM private keys, DB URLs, and `.env` secrets with `<REDACTED_*>` placeholders. |
| `compress_code_skeleton` | Strips comments/docstrings and collapses function bodies while preserving exports, classes, types, and signatures across JS/TS/Python/Rust/Go/C/C++/Java. |
| `pack_context` | Walks a directory (skipping `.git`, `node_modules`, binaries, lockfiles), auto-redacts secrets, fits files under a token budget via auto-skeletonization, and outputs XML or Markdown. |

---

## Quick Start (MCP Server)

Requires Node.js 18+ (zero `npm install` needed):

```bash
git clone https://github.com/p-valentin/contextbudget.git
node contextbudget/tests/run-tests.mjs
```

Add to **Claude Code** (`.mcp.json`), **Claude Desktop** (`claude_desktop_config.json`), or **Cursor** (`~/.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "contextbudget": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/contextbudget/bin/contextbudget-mcp.mjs"]
    }
  }
}
```

### CLI Usage

```bash
node bin/contextbudget.mjs cost src/engine.mjs --out 1500 --cache 0.5
node bin/contextbudget.mjs redact .env
node bin/contextbudget.mjs compress src/engine.mjs
node bin/contextbudget.mjs pack ./src --max-tokens 32000 --compress auto --format xml
```

---

## Optional Pro Kit (€15 One-Time)
- Standalone Offline Pro Web App (`ContextBudget-Pro-Offline.html`) with unlimited multi-file repo packing & CSV cost audits
- **12 production token-saving `CLAUDE.md` / `AGENTS.md` / `.cursorrules` templates** (TypeScript, Python/FastAPI, Rust, C++/Embedded, Go, React, Monorepo, Security Audit, Low-Token Code Review)
- Get it here: https://valivali.gumroad.com/l/contextbudget

## License
MIT © [Valentin Pirva](https://github.com/p-valentin)
