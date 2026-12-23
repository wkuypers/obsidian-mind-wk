/**
 * Stale "as of" stamps — the refresh half of Write-Correctness Law 4.
 *
 * Law 4 asks for "as of YYYY-MM-DD" on every volatile fact, so staleness is
 * self-evident. Nothing ever came back to those stamps: a fact stamped two
 * years ago reads exactly like one stamped last week until someone does the
 * subtraction. This module does the subtraction. It finds stamps older than a
 * window in living notes, and stamps that are not real dates, and says where.
 * It never edits: each finding gets one of three answers from `/om-freshness`
 * (re-observe, turn into a link to the source, or retire into a dated note).
 *
 * Adapted from the FRESH-2 rule of obsidian-second-brain's freshness lint
 * (scripts/freshness_lint.py, https://github.com/eugeniughelbur/obsidian-second-brain,
 * MIT License, Copyright (c) 2026 Eugeniu Ghelbur; full license:
 * .claude/licenses/obsidian-second-brain.md). The handling of `%%` comments,
 * dated headings, code spans and fences follows that file closely. Its FRESH-1
 * (undated claims, detected from English nouns) and FRESH-3 (typed pointers)
 * are deliberately not ported: the first does not survive a vault written in
 * another language, the second is one more registry to maintain.
 *
 * What is never flagged, because it records a moment rather than asserting the
 * present: a note `isHistoricalNote` classifies as historical (the same rule
 * the correction sweep uses), a note exempt from the organization threshold
 * (verbatim sources, manuscripts, archives), and any line under a dated
 * heading, inside a code fence, a `%%` comment, an HTML comment, an inline
 * code span or a blockquote.
 */

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { isHistoricalNote } from "./correction-sweep.ts";
import { isMonolithExemptNote, walkMarkdown } from "./active-hygiene.ts";
import { parseFrontmatter } from "./memory-recall.ts";
import { MACHINERY_DIRS } from "./session-start.ts";

/** Default window, in days. Overridden by `freshness_window_days` in the manifest or `freshness-window` on a note. */
export const FRESHNESS_WINDOW_DAYS = 90;

const DAY_MS = 86_400_000;

/**
 * A stamp: an introducing phrase, then an ISO date or month. English and French
 * phrasings, since Law 4 is written in English and the vaults in French.
 * A bare "au" is not a stamp: "jusqu'au 2026-06-30" is a deadline and
 * "du 2026-01-01 au 2026-03-01" a period, neither an observation.
 */
const STAMP =
	/(?<![\p{L}\p{N}])(as of|en date du|état au|à jour au|constaté le)\s+(\d{4})-(\d{2})(?:-(\d{2}))?(?![\d-])/giu;

const ISO_DATE = /\b\d{4}-\d{2}(?:-\d{2})?\b/;
// Capitalized English months only: a lowercase "may" is a verb.
const EN_MONTH =
	"(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
const EN_DAY = "(?:3[01]|[12]\\d|0?[1-9])(?:st|nd|rd|th)?";
const EN_MONTH_DATE = new RegExp(`\\b(?:${EN_MONTH}\\.?\\s+(?:${EN_DAY}|\\d{4})|${EN_DAY}\\s+${EN_MONTH})\\b`);
// French months take a digit beside them, so "mars" or "mai" alone is not a date.
const FR_MONTH = "(?:janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre)";
const FR_MONTH_DATE = new RegExp(
	`(?<![\\p{L}\\p{N}])(?:(?:1er|[12]\\d|3[01]|0?[1-9])\\s+${FR_MONTH}|${FR_MONTH}\\s+\\d{4})(?![\\p{L}])`,
	"iu",
);

const HEADING = /^(#{1,6})\s/;
const FENCE = /^(```|~~~)/;
const CODE_SPAN = /`[^`]*`/g;
const HTML_COMMENT = /<!--.*?-->/g;

export type StaleStamp = {
	/** Vault-relative path, forward slashes. */
	readonly path: string;
	/** 1-based line number in the file. */
	readonly line: number;
	/** The stamp as written, e.g. "as of 2025-03-02". */
	readonly stamp: string;
	/** "stale": older than the window. "invalid": not a real date (2026-02-31). */
	readonly reason: "stale" | "invalid";
	/** Age in days, null for an invalid stamp. */
	readonly ageDays: number | null;
	/** The window that applied, in days. */
	readonly windowDays: number;
	/** The line, trimmed and capped, for the report. */
	readonly text: string;
};

/** True when the text carries a date: ISO, English month name, or French month name. */
export function hasDate(text: string): boolean {
	return ISO_DATE.test(text) || EN_MONTH_DATE.test(text) || FR_MONTH_DATE.test(text);
}

/**
 * A window in days from `90`, `"90"` or `"90d"`; `fallback` for anything else,
 * including zero and negatives (a window of zero would flag every stamp).
 * A trailing YAML comment is allowed (`365d  # slow fact`): the frontmatter
 * reader leaves it in the value, quotes included.
 */
export function parseWindow(value: unknown, fallback: number): number {
	if (typeof value === "number") return Number.isInteger(value) && value > 0 ? value : fallback;
	if (typeof value !== "string") return fallback;
	const m = value.trim().match(/^(["']?)(\d+)\s*d?\1(?:\s+#.*)?$/i);
	if (!m) return fallback;
	const n = Number(m[2]);
	return n > 0 ? n : fallback;
}

/** The vault's window: `freshness_window_days` in the manifest, else the default. */
export function parseFreshnessWindow(manifestJson: string | null): number {
	if (manifestJson === null) return FRESHNESS_WINDOW_DAYS;
	try {
		const parsed = JSON.parse(manifestJson) as Record<string, unknown>;
		return parseWindow(parsed["freshness_window_days"], FRESHNESS_WINDOW_DAYS);
	} catch {
		return FRESHNESS_WINDOW_DAYS;
	}
}

/**
 * The stamp's date in ms (UTC), or null when it is not a real date. A
 * month-only stamp counts from the month's last day: "as of 2026-03" was
 * still true on 31 March.
 */
export function stampTime(year: number, month: number, day: number | null): number | null {
	if (month < 1 || month > 12) return null;
	const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
	if (day === null) return Date.UTC(year, month - 1, lastDay);
	if (day < 1 || day > lastDay) return null;
	return Date.UTC(year, month - 1, day);
}

/**
 * The visible part of one line under Obsidian `%%` comment semantics, and the
 * carried state. Every `%%` toggles; visible text on a delimiter line, before
 * an opener or after a closer, is kept. An unclosed comment runs to the end of
 * the note, as Obsidian renders it.
 */
function stripObsidianComments(text: string, inComment: boolean): [string, boolean] {
	const parts = text.split("%%");
	if (parts.length === 1) return [inComment ? "" : text, inComment];
	let visible = "";
	let state = inComment;
	parts.forEach((seg, i) => {
		if (!state) visible += seg;
		if (i < parts.length - 1) state = !state;
	});
	return [visible, state];
}

/** Start of the body: the line after the closing `---` of the frontmatter, or 0. */
function bodyStart(lines: readonly string[]): number {
	if ((lines[0] ?? "").trim() !== "---") return 0;
	for (let i = 1; i < lines.length; i++) {
		if ((lines[i] ?? "").trim() === "---") return i + 1;
	}
	return 0;
}

/**
 * Stale or invalid stamps in one note. Pure: the caller reads the file and
 * decides the path, the clock and the vault's window.
 */
export function findStaleStamps(
	content: string,
	relPath: string,
	nowMs: number,
	windowDays: number = FRESHNESS_WINDOW_DAYS,
): StaleStamp[] {
	const text = content.startsWith("\uFEFF") ? content.slice(1) : content;
	const fm = parseFrontmatter(text);
	if (isHistoricalNote(relPath, fm)) return [];
	const window = parseWindow(fm["freshness-window"], windowDays);

	const lines = text.split(/\r?\n/);
	const out: StaleStamp[] = [];
	let inFence = false;
	let inComment = false;
	let datedHeadingLevel: number | null = null;

	for (let i = bodyStart(lines); i < lines.length; i++) {
		let line = (lines[i] ?? "").trim();
		// Inside a %% comment everything is invisible, fence markers included.
		if (!inComment && FENCE.test(line)) {
			inFence = !inFence;
			continue;
		}
		if (inFence || line === "") continue;

		// Code spans first, so a backticked %% cannot toggle the comment state.
		line = line.replace(CODE_SPAN, "").replace(HTML_COMMENT, "");
		if (inComment || line.includes("%%")) {
			[line, inComment] = stripObsidianComments(line, inComment);
			line = line.trim();
			if (line === "") continue;
		}

		const h = line.match(HEADING);
		if (h) {
			const level = h[1]!.length;
			if (datedHeadingLevel !== null && level <= datedHeadingLevel) datedHeadingLevel = null;
			if (hasDate(line)) datedHeadingLevel = level;
			continue;
		}
		if (datedHeadingLevel !== null) continue; // a dated section records a moment
		if (line.startsWith(">")) continue; // a quotation, not our claim

		for (const m of line.matchAll(STAMP)) {
			const year = Number(m[2]);
			const month = Number(m[3]);
			const day = m[4] === undefined ? null : Number(m[4]);
			const at = stampTime(year, month, day);
			const base = { path: relPath, line: i + 1, stamp: m[0], windowDays: window, text: line.slice(0, 120) };
			if (at === null) {
				out.push({ ...base, reason: "invalid", ageDays: null });
				continue;
			}
			const age = Math.floor((nowMs - at) / DAY_MS);
			if (age > window) out.push({ ...base, reason: "stale", ageDays: age });
		}
	}
	return out;
}

/** Top-level folders never scanned: machinery, and templates (scaffold, not notes). */
const SKIP_TOP = new Set([...MACHINERY_DIRS, "templates"]);

/**
 * Every stale or invalid stamp in the vault, oldest first. Root-level files
 * are skipped: the vault root holds infrastructure, never user notes.
 */
export function scanStaleStamps(
	root: string,
	nowMs: number = Date.now(),
	windowDays: number = FRESHNESS_WINDOW_DAYS,
): StaleStamp[] {
	let top: string[];
	try {
		top = readdirSync(root, { withFileTypes: true })
			.filter((e) => e.isDirectory() && !e.name.startsWith(".") && !SKIP_TOP.has(e.name))
			.map((e) => e.name)
			.sort();
	} catch {
		return [];
	}
	const out: StaleStamp[] = [];
	for (const dir of top) {
		for (const rel of walkMarkdown(root, dir)) {
			let content: string;
			try {
				content = readFileSync(join(root, rel), "utf-8");
			} catch {
				continue;
			}
			if (isMonolithExemptNote(root, rel, content)) continue;
			out.push(...findStaleStamps(content, rel, nowMs, windowDays));
		}
	}
	return out.sort(
		(a, b) =>
			(a.reason === b.reason ? 0 : a.reason === "invalid" ? -1 : 1) ||
			(b.ageDays ?? 0) - (a.ageDays ?? 0) ||
			a.path.localeCompare(b.path) ||
			a.line - b.line,
	);
}
