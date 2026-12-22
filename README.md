# TokenGuard (`tokenguard-mcp`)

> **Stop burning AI coding tokens blindly.** Zero-dependency CLI & MCP Server that measures repo token costs across Claude / Gemini / GPT / DeepSeek, packs budget-capped context bundles, catches accidental secret leaks, and audits local AI spend.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/Node.js-%3E%3D20-blue.svg)](https://nodejs.org)
[![Open VSX Version](https://img.shields.io/open-vsx/v/kestrel-devtools/tokenguard-vscode?label=Open%20VSX&color=38BDF8)](https://open-vsx.org/extension/kestrel-devtools/tokenguard-vscode)
[![TokenGuard MCP server – quality and maintenance score on Glama](https://glama.ai/mcp/servers/augustfu-droid/tokenguard-mcp/badges/score.svg)](https://glama.ai/mcp/servers/augustfu-droid/tokenguard-mcp)
[![M8ven Trust Grade](https://m8ven.ai/badge/mcp/augustfu-droid/tokenguard-mcp)](https://m8ven.ai/mcp/augustfu-droid/tokenguard-mcp?s=readme)

---

## Quick Start (Zero Dependencies)

```bash
# 1. Scan any repo for token count, context hogs, and multi-model USD cost
npx tokenguard-mcp scan .

# 2. Pack highest-signal files strictly inside a 24k token budget
npx tokenguard-mcp pack . --budget 24000 --format xml --out context.xml

# 3. Check the cost of your git diff before sending it to an AI reviewer
npx tokenguard-mcp diff --base main
```

### VS Code / Cursor / Windsurf Extension (Open VSX & Free `.vsix`)

Prefer live token & USD estimates in your editor status bar plus real-time secret-leak squiggles? Install [`kestrel-devtools.tokenguard-vscode`](https://open-vsx.org/extension/kestrel-devtools/tokenguard-vscode) from Open VSX or grab the `.vsix` from [`augustfu-droid/vscode-tokenguard`](https://github.com/augustfu-droid/vscode-tokenguard):

```bash
curl -LO https://github.com/augustfu-droid/vscode-tokenguard/releases/download/v1.1.0/tokenguard-vscode-1.1.0.vsix
code --install-extension tokenguard-vscode-1.1.0.vsix
# or in Cursor / Windsurf:
cursor --install-extension tokenguard-vscode-1.1.0.vsix
```

---

## Use as an MCP Server (Claude Code / Cursor / Windsurf / Antigravity)

Add to your MCP config (`claude_desktop_config.json`, `.cursor/mcp.json`, or Claude Code MCP settings):

```json
{
  "mcpServers": {
    "tokenguard": {
      "command": "npx",
      "args": ["-y", "tokenguard-mcp", "mcp"]
    }
  }
}
```

Exposed MCP tools:
- `scan_repo_tokens` — Inspect token counts, context hogs, and multi-model cost before reading giant files.
- `pack_repo_context` — Pack high-signal files within an exact token budget (`full` free, `skeleton` Pro).
- `estimate_prompt_cost` — Estimate input + output USD cost across 20+ Dec 2026 models (Claude 5.5 / Fable 5.2, GPT-6.3 Astra / 6.2 Sol, Gemini 4, DeepSeek V4, Qwen4, GLM-5.4, Kimi K3.1, MiniMax M4, Grok 4.7).
- `check_repo_budget_and_secrets` *(Pro)* — Enforce token/cost ceilings and catch leaked keys.

---

## Free (MIT Open-Source) vs. Pro ($19 One-Time, No Subscription)

| Feature | Free (MIT) | Pro ($19 One-Time) |
| :--- | :---: | :---: |
| Repo Token Scanner & Context Hog Finder (`scan`) | ✅ | ✅ |
| Multi-Model 2026 Cost Estimator (`scan`, `diff`, `pricing`) | ✅ | ✅ |
| Budget-Bounded Context Packer (`pack --mode full`) | ✅ | ✅ |
| Stdio MCP Server (`mcp`) for Claude / Cursor / Windsurf | ✅ | ✅ |
| **Skeleton Compression (`pack --mode skeleton`, 60–85% token savings)** | — | ✅ |
| **CI Budget Gate + Secret Leak Scanner (`check --format sarif`)** | — | ✅ |
| **Local AI Spend Ledger & Session Audit (`audit`)** | — | ✅ |
| Lifetime updates + CI env var support (`TOKENGUARD_LICENSE_KEY`) | — | ✅ |

👉 **Get TokenGuard Pro ($19 one-time):** https://www.creem.io/product/prod_T2ytVQvgiLAWMMxLKnTXU

### How to Retrieve & Activate Your Pro License (3 Steps · 3 Devices + CI)

1. **Copy your key right after payment:** Creem shows your license key immediately on the confirmation page and sends a copy in your receipt email.
2. **Need to retrieve it later?** Sign in to the [Creem customer portal](https://www.creem.io/portal/login) using the email address you paid with — your past order lists the key.
3. **Activate once (shared across CLI, MCP & VS Code/Cursor):**

```bash
# Check existing status first (read-only, never modifies ~/.tokenguard):
npx tokenguard-mcp status

# Activate your Creem license key:
npx tokenguard-mcp activate <YOUR_CREEM_LICENSE_KEY>

# In CI/CD pipelines (no interactive activation needed):
TOKENGUARD_LICENSE_KEY=<YOUR_CREEM_LICENSE_KEY> npx tokenguard-mcp check . --format sarif
```

- **3-device rule:** One perpetual license covers up to **3 separate machines** simultaneously (plus CI runner usage). Reinstalling on the same machine does not consume an extra seat. Before moving to a 4th machine, run `npx tokenguard-mcp deactivate` on an old machine to free a seat.

---

### Companion Tool: Agent Usage Radar (`npx agent-usage-radar scan`)

Want to audit **actual historical token spend, prompt cache hit rate, and AIGC credits** across **38+ local AI agents & IDEs** (OpenAI Codex, Claude Code, Google Antigravity, Nous Hermes in WSL2, Cursor, Cline/Roo, Dreamina)? Try our companion zero-dependency local auditor & stdio MCP server:
- **GitHub (MIT core + 105/105 tests + Official MCP Registry):** [`augustfu-droid/agent-usage-radar`](https://github.com/augustfu-droid/agent-usage-radar)
- **npm:** [`agent-usage-radar`](https://www.npmjs.com/package/agent-usage-radar) · **Live Benchmark:** [kestreldevtools.site/radar.html](https://kestreldevtools.site/radar.html) · **Free Token Cost Calculator:** [kestreldevtools.site/calc.html](https://kestreldevtools.site/calc.html)

---

## Privacy & Security

- **100% local execution**: your source code, git diffs, and session logs never leave your machine.
- Secret scan results automatically redact detected keys (`AKIAIO...MPLE`) so secrets are never echoed into CI logs.
- Zero external runtime npm dependencies.
