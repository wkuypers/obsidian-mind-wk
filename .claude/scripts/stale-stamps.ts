#!/usr/bin/env node
/**
 * List the vault's stale or invalid "as of" stamps (Write-Correctness Law 4).
 * Read-only: it reports, `/om-freshness` decides with the user what to do.
 *
 * Usage: node --experimental-strip-types .claude/scripts/stale-stamps.ts [--json] [--window <days>]
 *
 * The window is, in order: `--window`, `freshness_window_days` in
 * vault-manifest.json, then the default in lib/stale-stamps.ts. A note's own
 * `freshness-window` front-matter key overrides it for that note.
 *
 * Exit codes: 0 report printed (with or without findings), 1 usage error or
 * not inside a vault.
 *
 * Adapted from obsidian-second-brain's freshness lint (MIT); see
 * lib/stale-stamps.ts and .claude/licenses/obsidian-second-brain.md.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { nearestVaultRoot } from "./lib/project-dir.ts";
import { parseFreshnessWindow, parseWindow, scanStaleStamps } from "./lib/stale-stamps.ts";

const args = process.argv.slice(2);
let json = false;
let windowArg: string | undefined;
for (let i = 0; i < args.length; i++) {
	const a = args[i];
	if (a === "--json") json = true;
	else if (a === "--window" && i + 1 < args.length) windowArg = args[++i];
	else {
		process.stderr.write("Usage: stale-stamps.ts [--json] [--window <days>]\n");
		process.exit(1);
	}
}

const root = nearestVaultRoot(process.cwd());
if (root === null) {
	process.stderr.write("Not inside a vault: no vault-manifest.json here or above.\n");
	process.exit(1);
}

let manifest: string | null = null;
try {
	manifest = readFileSync(join(root, "vault-manifest.json"), "utf-8");
} catch {
	/* unreadable manifest → default window */
}
const vaultWindow = parseFreshnessWindow(manifest);
let window = vaultWindow;
if (windowArg !== undefined) {
	window = parseWindow(windowArg, -1);
	if (window === -1) {
		process.stderr.write(`Invalid window: ${windowArg} (a positive number of days)\n`);
		process.exit(1);
	}
}

const findings = scanStaleStamps(root, Date.now(), window);

if (json) {
	process.stdout.write(JSON.stringify({ windowDays: window, findings }, null, 2) + "\n");
} else {
	for (const f of findings) {
		const what = f.reason === "invalid" ? "not a real date" : `${f.ageDays}d old (window ${f.windowDays}d)`;
		process.stdout.write(`${f.path}:${f.line}  ${f.stamp} — ${what}\n    ${f.text}\n`);
	}
	process.stdout.write(
		findings.length === 0
			? `No stamp older than ${window} days.\n`
			: `\n${findings.length} stamp(s) to review, window ${window} days.\n`,
	);
}
process.exit(0);
