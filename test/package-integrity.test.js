import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { MODEL_PRICING, estimateCostUsd } from '../src/pricing.js';

const ROOT = path.resolve('.');
const BIN_PATH = path.join(ROOT, 'bin', 'tokenguard.js');

function walkFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, acc);
    else acc.push(full);
  }
  return acc;
}

function assertNoBom(filePath) {
  const buf = fs.readFileSync(filePath);
  const hasBom = buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
  assert.equal(hasBom, false, `Unexpected UTF-8 BOM in ${path.relative(ROOT, filePath)}`);
}

test('package.json, server.json, plugin manifests, and OIDC release.yml are aligned and valid', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const server = JSON.parse(fs.readFileSync(path.join(ROOT, 'server.json'), 'utf8'));
  const mcpJson = JSON.parse(fs.readFileSync(path.join(ROOT, '.mcp.json'), 'utf8'));
  const gemini = JSON.parse(fs.readFileSync(path.join(ROOT, 'gemini-extension.json'), 'utf8'));
  const claude = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude-plugin', 'plugin.json'), 'utf8'));
  const codex = JSON.parse(fs.readFileSync(path.join(ROOT, '.codex-plugin', 'plugin.json'), 'utf8'));
  const cursor = JSON.parse(fs.readFileSync(path.join(ROOT, '.cursor-plugin', 'plugin.json'), 'utf8'));
  const releaseYml = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'release.yml'), 'utf8');

  assert.equal(pkg.name, 'tokenguard-mcp');
  assert.equal(pkg.mcpName, 'io.github.augustfu-droid/tokenguard-mcp');
  assert.match(pkg.version, /^\d+\.\d+\.\d+$/);
  assert.equal(server.name, pkg.mcpName);
  assert.equal(server.version, pkg.version);
  assert.ok(server.description.length >= 1 && server.description.length <= 100);
  assert.ok(server.title.length >= 1 && server.title.length <= 100);
  assert.match(server.websiteUrl, /^https:\/\//);
  assert.equal(server.packages[0].registryType, 'npm');
  assert.equal(server.packages[0].identifier, pkg.name);
  assert.equal(server.packages[0].version, pkg.version);
  assert.equal(server.packages[0].transport.type, 'stdio');
  assert.equal(server.packages[0].packageArguments[0].value, 'mcp');

  assert.ok(mcpJson.mcpServers.tokenguard.args.includes(`${pkg.name}@${pkg.version}`));
  assert.equal(gemini.version, pkg.version);
  assert.ok(gemini.mcpServers.tokenguard.args.includes(`${pkg.name}@${pkg.version}`));
  assert.equal(claude.version, pkg.version);
  assert.equal(codex.version, pkg.version);
  assert.equal(cursor.version, pkg.version);

  assert.match(releaseYml, /id-token:\s*write/);
  assert.match(releaseYml, /npm publish --provenance --access public/);
  assert.match(releaseYml, /publish-mcp-registry:/);
  assert.match(releaseYml, /github-release:/);
  assert.match(releaseYml, /src\/cli\.js/);
  const activeReleaseLines = releaseYml
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith('#'))
    .join('\n');
  assert.equal(activeReleaseLines.includes('NODE_AUTH_TOKEN'), false);

  for (const page of ['docs/index.html', 'site/index.html']) {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
    assert.ok(html.includes(`tokenguard-mcp@${pkg.version}`), `${page} must reference tokenguard-mcp@${pkg.version}`);
    assert.ok(html.includes('creem.io/portal/login'), `${page} must include official Creem customer portal retrieval link`);
    assert.equal(html.includes('creem.io/login'), false, `${page} must not link to broken creem.io/login`);
  }
  const lock = JSON.parse(fs.readFileSync(path.join(ROOT, 'package-lock.json'), 'utf8'));
  assert.equal(lock.version, pkg.version, 'package-lock.json version must match package.json');
});

test('all JSON and text files are BOM-free UTF-8 and Zero-PII', () => {
  const secretTokenRe = /\b(?:creem_live_|apify_api_|ghp_|github_pat_|npm_)[A-Za-z0-9_-]{6,}/;
  const userPathRe = /(?:[A-Za-z]:\\Users\\|\/Users\/|\/home\/)[A-Za-z0-9_.-]+/;

  for (const file of walkFiles(ROOT)) {
    const ext = path.extname(file).toLowerCase();
    if (['.json', '.mjs', '.js', '.md', '.yml', '.yaml', '.txt'].includes(ext) || path.basename(file) === 'LICENSE') {
      assertNoBom(file);
      const raw = fs.readFileSync(file, 'utf8');
      if (ext === '.json') {
        assert.doesNotThrow(() => JSON.parse(raw), `Invalid JSON: ${path.relative(ROOT, file)}`);
      }
      if (path.basename(file) !== 'package-integrity.test.js' && path.basename(file) !== 'tokenguard.test.js') {
        assert.equal(secretTokenRe.test(raw), false, `Potential secret token in ${path.relative(ROOT, file)}`);
        assert.equal(userPathRe.test(raw), false, `Potential local user path in ${path.relative(ROOT, file)}`);
      }
    }
  }
});

test('CLI --version and --help match package.json version', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const verRes = spawnSync(process.execPath, [BIN_PATH, '--version'], { encoding: 'utf8', windowsHide: true });
  assert.equal(verRes.status, 0);
  assert.equal(verRes.stdout.trim(), pkg.version);

  const helpRes = spawnSync(process.execPath, [BIN_PATH, '--help'], { encoding: 'utf8', windowsHide: true });
  assert.equal(helpRes.status, 0);
  assert.match(helpRes.stdout, new RegExp(`TokenGuard v${pkg.version.replace(/\./g, '\\.')}`));
});

test('bin entrypoint has zero static imports (Node >=20 guard runs first) and read-only commands leave clean HOME untouched', () => {
  const binSrc = fs.readFileSync(BIN_PATH, 'utf8');
  assert.equal(/^\s*import\s+/m.test(binSrc), false, 'bin/tokenguard.js must not have static imports before Node version guard');
  assert.match(binSrc, /major\s*<\s*20/);

  const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'tokenguard-clean-home-'));
  try {
    const cleanEnv = {
      ...process.env,
      HOME: tmpHome,
      USERPROFILE: tmpHome,
      TOKENGUARD_HOME: path.join(tmpHome, '.tokenguard'),
    };
    delete cleanEnv.TOKENGUARD_LICENSE_KEY;
    for (const cliArgs of [['--version'], ['--help'], ['status'], ['pricing']]) {
      const res = spawnSync(process.execPath, [BIN_PATH, ...cliArgs], {
        encoding: 'utf8',
        windowsHide: true,
        env: cleanEnv,
      });
      assert.equal(res.status, 0, `tokenguard ${cliArgs.join(' ')} failed: ${res.stderr}`);
    }
    assert.deepEqual(fs.readdirSync(tmpHome), [], 'Read-only CLI commands must not create files in clean HOME');
  } finally {
    fs.rmSync(tmpHome, { recursive: true, force: true });
  }
});

test('pricing catalog includes Dec 2026 flagship models alongside legacy aliases', () => {
  for (const id of ['claude-opus-5.6', 'claude-sonnet-5.6', 'claude-sonnet-5.5', 'gpt-6.3-astra', 'gpt-6.2-cyber', 'gemini-4-carbon', 'deepseek-v4-pro', 'deepseek-v4.1-flash', 'qwen4-max', 'claude-sonnet-4']) {
    assert.ok(MODEL_PRICING[id], `Missing model ${id}`);
    const est = estimateCostUsd(100_000, 10_000, id);
    assert.equal(est.model, id);
    assert.ok(est.totalCostUsd > 0);
  }
  assert.equal(MODEL_PRICING['deepseek-v4.1-flash'].outputPer1M, 0.46);
});
