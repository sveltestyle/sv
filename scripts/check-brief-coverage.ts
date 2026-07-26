#!/usr/bin/env node
// Drift guard for AGENTS.md.
//
// The brief is the contract we hand to a consumer's AI assistant. If it drifts
// from the real API, the assistant confidently generates broken code — which is
// exactly how the previous CLAUDE.md ended up naming a package that 404s and
// omitting 27 exports.
//
// Checks:
//   1. Every export of the library appears somewhere in the brief.
//   2. The version stamped in the brief matches the library version the
//      add-on installs, so an upgrade can't silently leave the brief stale.
//
// Usage: node scripts/check-brief-coverage.ts [path/to/library]

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const libRoot = process.argv[2] ?? path.resolve(root, '../sveltestyle');

const briefPath = path.join(root, 'AGENTS.md');
const indexPath = path.join(libRoot, 'src/lib/index.js');
const libPkgPath = path.join(libRoot, 'package.json');

for (const [label, p] of [['brief', briefPath], ['library index', indexPath]]) {
	if (!fs.existsSync(p)) {
		console.error(`✗ cannot find ${label}: ${p}`);
		process.exit(2);
	}
}

const brief = fs.readFileSync(briefPath, 'utf8');
const index = fs.readFileSync(indexPath, 'utf8');

// ── 1. export coverage ───────────────────────────────────────────────
const exports = [...index.matchAll(/export\s*\{\s*(?:default as )?(\w+)/g)].map((m) => m[1]);
const named = [...index.matchAll(/export\s*\{\s*(\w+)\s*\}/g)].map((m) => m[1]);
const all = [...new Set([...exports, ...named])];

const missing = all.filter((name) => !new RegExp(`\\b${name}\\b`).test(brief));

// ── 2. version stamp ─────────────────────────────────────────────────
const stamped = brief.match(/sveltestyle:brief version=([\d.]+)/)?.[1];
const actual = JSON.parse(fs.readFileSync(libPkgPath, 'utf8')).version;

let failed = false;

if (missing.length) {
	failed = true;
	console.error(`✗ ${missing.length}/${all.length} exports missing from AGENTS.md:`);
	for (const m of missing) console.error(`    ${m}`);
} else {
	console.log(`✓ all ${all.length} exports documented`);
}

if (!stamped) {
	failed = true;
	console.error('✗ AGENTS.md has no version stamp (expected `<!-- sveltestyle:brief version=X.Y.Z -->`)');
} else if (stamped !== actual) {
	failed = true;
	console.error(`✗ version drift: brief says ${stamped}, library is ${actual}`);
} else {
	console.log(`✓ version stamp matches library (${actual})`);
}

process.exit(failed ? 1 : 0);
