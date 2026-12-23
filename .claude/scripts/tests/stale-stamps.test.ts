/**
 * Stale "as of" stamps, pinned.
 *
 * The detector only reports, so a false positive costs a line of reading and a
 * false negative costs a stale fact read as current. The tests are weighted
 * towards what must NOT be flagged: records of a moment (historical notes,
 * dated sections, quotations), and phrasings that only look like a stamp.
 */

import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import {
	FRESHNESS_WINDOW_DAYS,
	findStaleStamps,
	hasDate,
	parseFreshnessWindow,
	parseWindow,
	scanStaleStamps,
	stampTime,
} from "../lib/stale-stamps.ts";

const NOW = Date.UTC(2026, 11, 20); // 2026-12-20
const LIVING = "work/active/Project.md";
const find = (body: string, rel = LIVING, window = 90) => findStaleStamps(body, rel, NOW, window);

describe("what is flagged", () => {
	test("a stamp older than the window, with its age and line", () => {
		const r = find("# Project\n\nThe team has 4 members (as of 2026-01-10).\n");
		assert.equal(r.length, 1);
		assert.equal(r[0]!.reason, "stale");
		assert.equal(r[0]!.line, 3);
		assert.equal(r[0]!.ageDays, 344);
		assert.equal(r[0]!.stamp, "as of 2026-01-10");
	});

	test("a stamp inside the window is left alone", () => {
		assert.deepEqual(find("Budget approved (as of 2026-12-01).\n"), []);
	});

	test("French phrasings are stamps too", () => {
		const r = find(
			"Responsable : X (état au 2025-05-01).\nTrois inscrits (constaté le 2025-06-02).\nEffectif en date du 2025-07-03.\nListe à jour au 2025-08-04.\n",
		);
		assert.deepEqual(
			r.map((s) => s.line),
			[1, 2, 3, 4],
		);
	});

	test("a stamp that is not a real date is flagged as invalid, not as a crash", () => {
		const r = find("Count (as of 2026-02-31).\nOther (as of 2026-13-01).\n");
		assert.deepEqual(
			r.map((s) => [s.reason, s.ageDays]),
			[
				["invalid", null],
				["invalid", null],
			],
		);
	});

	test("a month-only stamp counts from the month's last day", () => {
		// 2026-09 → 2026-09-30, 81 days before 2026-12-20: inside a 90-day window.
		assert.deepEqual(find("Status (as of 2026-09).\n"), []);
		assert.equal(find("Status (as of 2026-09).\n", LIVING, 80).length, 1);
	});

	test("every stamp on a line is checked", () => {
		assert.equal(find("A (as of 2025-01-01), B (as of 2025-02-01).\n").length, 2);
	});
});

describe("what records a moment is never flagged", () => {
	test("historical notes, by folder, dated filename or closed status", () => {
		const body = "Has 4 members (as of 2024-01-01).\n";
		assert.deepEqual(find(body, "work/archive/2025/Project.md"), []);
		assert.deepEqual(find(body, "work/1-1/Ana 2025-03-01.md"), []);
		assert.deepEqual(find(`---\nstatus: superseded\n---\n${body}`), []);
	});

	test("lines under a dated heading, until a heading of the same level", () => {
		const r = find(
			"## 2025-03-01 review\nHas 4 (as of 2025-03-01).\n### Detail\nStill (as of 2025-03-01).\n## Current\nNow (as of 2025-03-01).\n",
		);
		assert.deepEqual(
			r.map((s) => s.line),
			[6],
		);
	});

	test("month-name headings date a section, in English and in French", () => {
		assert.deepEqual(find("## October 9 — plan\nHas 4 (as of 2025-01-01).\n"), []);
		assert.deepEqual(find("## Réunion du 12 mars 2025\nHas 4 (as of 2025-01-01).\n"), []);
		assert.deepEqual(find("## Bilan mai 2025\nHas 4 (as of 2025-01-01).\n"), []);
	});

	test("quotations, code and comments are not claims", () => {
		const body = [
			"> Has 4 (as of 2025-01-01).",
			"```",
			"Has 4 (as of 2025-01-01).",
			"```",
			"Write `(as of 2025-01-01)` after a count.",
			"<!-- Has 4 (as of 2025-01-01). -->",
			"%% Has 4 (as of 2025-01-01). %%",
			"%%",
			"Hidden (as of 2025-01-01).",
			"%%",
		].join("\n");
		assert.deepEqual(find(body), []);
	});

	test("visible text beside a %% delimiter is still read", () => {
		assert.equal(find("Shown (as of 2025-01-01). %% hidden %%\n").length, 1);
	});

	test("frontmatter is not body text", () => {
		assert.deepEqual(find("---\ndescription: has 4 (as of 2025-01-01)\n---\nBody.\n"), []);
	});

	test("deadlines and periods are not observations", () => {
		assert.deepEqual(find("Due jusqu'au 2025-06-30.\nDu 2025-01-01 au 2025-03-01.\nEnds 2025-05-01.\n"), []);
	});
});

describe("the window", () => {
	test("a note's freshness-window overrides the vault's", () => {
		const body = "---\nfreshness-window: 400d\n---\nHas 4 (as of 2026-01-10).\n";
		assert.deepEqual(find(body), []);
		assert.equal(find(body)[0], undefined);
	});

	test("parseWindow accepts 30, '30' and '30d', and refuses zero or junk", () => {
		assert.equal(parseWindow(30, 90), 30);
		assert.equal(parseWindow("30", 90), 30);
		assert.equal(parseWindow("30d", 90), 30);
		assert.equal(parseWindow(0, 90), 90);
		assert.equal(parseWindow("0d", 90), 90);
		assert.equal(parseWindow("soon", 90), 90);
		assert.equal(parseWindow(undefined, 90), 90);
	});

	test("a trailing comment on the window is not part of it", () => {
		for (const w of ["400d  # slow fact", "400 # slow fact", '"400d" # slow fact', "'400d' # slow fact"]) {
			assert.equal(parseWindow(w, 90), 400, w);
			assert.deepEqual(find(`---\nfreshness-window: ${w}\n---\nHas 4 (as of 2026-01-10).\n`), [], w);
		}
		assert.equal(parseWindow("400d#x", 90), 90);
		assert.equal(parseWindow("# 400d", 90), 90);
	});

	test("the manifest key sets the vault's window; a missing or broken manifest falls back", () => {
		assert.equal(parseFreshnessWindow('{"freshness_window_days": 30}'), 30);
		assert.equal(parseFreshnessWindow("{}"), FRESHNESS_WINDOW_DAYS);
		assert.equal(parseFreshnessWindow("{broken"), FRESHNESS_WINDOW_DAYS);
		assert.equal(parseFreshnessWindow(null), FRESHNESS_WINDOW_DAYS);
	});
});

describe("helpers", () => {
	test("stampTime rejects impossible dates and knows leap years", () => {
		assert.equal(stampTime(2026, 2, 29), null);
		assert.notEqual(stampTime(2024, 2, 29), null);
		assert.equal(stampTime(2026, 0, null), null);
		assert.equal(stampTime(2026, 2, null), Date.UTC(2026, 1, 28));
	});

	test("hasDate: a lowercase 'may' or a bare French month is not a date", () => {
		assert.equal(hasDate("you may continue"), false);
		assert.equal(hasDate("en mars, on verra"), false);
		assert.equal(hasDate("1er mars"), true);
		assert.equal(hasDate("2026-03"), true);
	});
});

describe("scanStaleStamps over a vault", () => {
	const put = (root: string, rel: string, body: string) => {
		mkdirSync(dirname(join(root, rel)), { recursive: true });
		writeFileSync(join(root, rel), body);
	};

	test("walks note folders, skips machinery, templates, root files and exempt notes; invalid first, then oldest", () => {
		const root = mkdtempSync(join(tmpdir(), "stale-stamps-"));
		try {
			const stale = "Has 4 (as of 2025-01-01).\n";
			put(root, "work/active/A.md", "Has 4 (as of 2025-06-01).\n");
			put(root, "brain/B.md", stale);
			put(root, "reference/C.md", "Bad (as of 2025-02-30).\n");
			put(root, ".claude/rules/R.md", stale);
			put(root, "templates/T.md", stale);
			put(root, "Home.md", stale);
			put(root, "reference/Source Archive.md", stale);
			put(root, "reference/Manuscript.md", `---\nhygiene: exempt\n---\n${stale}`);
			const r = scanStaleStamps(root, NOW, 90);
			assert.deepEqual(
				r.map((s) => [s.path, s.reason]),
				[
					["reference/C.md", "invalid"],
					["brain/B.md", "stale"],
					["work/active/A.md", "stale"],
				],
			);
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	});

	test("a missing root is an empty report, not a throw", () => {
		assert.deepEqual(scanStaleStamps(join(tmpdir(), "no-such-vault-stale-stamps"), NOW), []);
	});
});
