#!/usr/bin/env node
// Zero static imports on purpose: Node < 20 must reach this version guard
// cleanly instead of crashing during ESM static module resolution.
const parts = String(process.versions.node || '0').split('.');
const major = parseInt(parts[0], 10);
if (!Number.isFinite(major) || major < 20) {
  process.stderr.write(
    `tokenguard-mcp requires Node.js >= 20.0.0 (detected v${process.versions.node}).\n` +
    `Why: relies on Node 20+ built-in ESM, Fetch, and crypto APIs with zero runtime dependencies.\n` +
    `Fix: switch to Node 20+ (e.g. "nvm install 22 && nvm use 22", "brew install node", or https://nodejs.org) and re-run.\n`,
  );
  process.exit(1);
}

import('../src/cli.js').catch((err) => {
  process.stderr.write(`[TokenGuard Error] ${err && err.message ? err.message : err}\n`);
  process.exit(1);
});
