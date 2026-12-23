---
date: 2026-04-07
description: "Vault-specific workflows and slash commands — reusable patterns for review prep, project tracking, and vault maintenance"
tags:
  - brain
  - index
---

# Skills

Custom slash commands, subagents, and reusable workflows. Defined in `.claude/commands/` and `.claude/agents/`. **This note is the canonical command catalog** for agents that don't get the in-session skills injection (Codex, Gemini, Cursor) — keep it current when commands change; AGENTS.md deliberately carries no command table.

## Slash Commands

### Daily Workflow

| Command | Purpose |
|---------|---------|
| `/om-standup` | Morning kickoff — load context, review yesterday, surface tasks, identify priorities |
| `/om-dump` | Freeform capture — dump anything, gets routed to the right notes automatically |
| `/om-wrap-up` | Full session review — verify notes, indexes, links, suggest improvements. Auto-triggered on "wrap up". |

### Editing & Synthesis

| Command | Purpose |
|---------|---------|
| `/om-humanize` | Voice-calibrated editing — makes Claude-drafted text sound like you wrote it |
| `/om-weekly` | Weekly synthesis — cross-session patterns, North Star alignment, uncaptured wins |

### Meeting Prep & Capture

| Command | Purpose |
|---------|---------|
| `/om-prep-1on1` | Prep for an upcoming 1:1 — load person context, open items, wins to share, suggested agenda |
| `/om-capture-1on1` | Capture 1:1 meeting transcript into structured vault note with quotes, action items, DM context |
| `/om-incident-capture` | Capture incident from Slack channels/DMs into structured vault notes — timeline, people, analysis, brag entry |
| `/om-slack-scan` | Deep scan Slack channels/DMs for evidence — extracts timestamped touchpoints, organizes by context |
| `/om-meeting` | Prep for any meeting by topic — subject-forward briefing with open items, blockers, and brainstormed considerations |
| `/om-intake` | Process meeting notes inbox — classify raw exports in `work/meetings/` and route to the right vault notes |

### Performance & Review

| Command | Purpose |
|---------|---------|
| `/om-peer-scan` | Deep scan a peer's GitHub PRs for review prep — produces structured analysis saved to `perf/evidence/` |
| `/om-review-brief` | Generate review brief (manager or peer version) from vault data |
| `/om-self-review` | Write self-assessment for review tool — projects, competencies, principles |
| `/om-review-peer` | Write peer review — projects, principles, performance summary |

### Vault Maintenance

| Command | Purpose |
|---------|---------|
| `/om-correct` | Sweep a corrected fact through the vault — semantic + literal search, applies at the single source, replaces restatements with links, preserves notes recording what was believed at the time. The acting half of Write-Correctness Law 2 |
| `/om-checkin` | Ask whether old person, team and active-work notes still hold: up to three notes, one to three facts each. "Same" stamps `last-checked`, news goes through `/om-correct`. Adapted from [obsidian-second-brain](https://github.com/eugeniughelbur/obsidian-second-brain) (MIT) |
| `/om-freshness` | List `as of` stamps that aged past the window in living notes, and stamps that are not real dates, then ask per stamp: re-observe, link to the source, or retire into a dated note. Applies only what the owner answers; never deletes, never commits |
| `/om-vault-audit` | Deep structural audit — indexes, frontmatter, links, Bases, folder placement, stale context |
| `/om-vault-upgrade` | Upgrade this vault through ShardMind, keeping local improvements and listing them as upstream candidates; or import content from an existing vault — detects version, classifies notes, transforms frontmatter, rebuilds indexes |
| `/om-project-archive` | Move completed project from `work/active/` to `work/archive/YYYY/`, update all indexes — moves whole `active/<Topic>/` clusters intact |
| `/om-tidy` | Self-maintenance pass — acts on every hygiene flag: archives completed work, groups clusters, splits oversized notes, reports open loops. Never deletes, never commits |
| `/om-history` | Read this vault's past conversations, find the corrections the user had to give, check each against `brain/` rules, report findings then proposals. Writes nothing |

### Analysis & Synthesis

Read the vault, write only to `syntheses/` — dated sections appended, never a rewrite, never a commit. Shared rules (vault-only search through qmd and git grep, reading budget, file naming): `syntheses/README.md`. Adapted from [obsidian-second-brain](https://github.com/eugeniughelbur/obsidian-second-brain) (MIT).

| Command | Purpose |
|---------|---------|
| `/om-distill` | Condense a source into claims, each tied to the exact block that carries it |
| `/om-synthesize` | Agreements, contradictions, dated claims and gaps on a topic — contradictions attributed, never resolved |
| `/om-challenge` | Argue against a thesis or decision from the vault's own decisions, failures and opposing positions |
| `/om-invariant` | Judge a question or thesis so the answer would not change with the asker's view: state of the field, positions by tradition, objections held by named authors, verdict and what would overturn it |
| `/om-lit-audit` | Audit the argument of a literature review or state of the question: first-sentence test, drawn funnel, three failure modes read for theology; diagnoses and proposes a reverse plan, never rewrites |
| `/om-panel` | Four independent readings of a question, then where they agree and split |
| `/om-research` | Key-less bibliographic search (OpenAlex, Crossref with Cairn/OpenEdition/Érudit, HAL, ISIDORE, Persée, theses.fr, DOAJ, Semantic Scholar, arXiv; BnF, SUDOC and K10plus catalogues for books; ERIC and Europe PMC by field) for the gap with what the vault holds, in sub-questions planned from the vault and a first search, merged, sorted and answered with cited findings; `--deep` adds a second round; updates proposed, never applied |
| `/om-emerge` | Recurring themes, implicit conclusions and emerging directions in recent notes |
| `/om-connect` | Bridges and crossing ideas between two distant domains, through the link graph |
| `/om-discover` | Three to five next directions from ideas left hanging, open questions and orphan notes, with a stated ranking |
| `/om-brainstorm` | Socratic interview, one question per turn, then a design note with one recommended approach |
| `/om-contradictions` | Opposing claims, reversed decisions and outdated profiles, classified — corrects nothing |
| `/om-retrieval-eval` | Recall@k and MRR of the vault's keyword search, with replayable cases |

### Wiki

An LLM-compiled layer confined to `wiki/`: sources kept unchanged in `wiki/raw/`, compiled pages marked `status: llm-draft` until the user reviews them. Shared rules: `wiki/README.md`. Adapted from [llm-wiki](https://github.com/nvk/llm-wiki) (MIT).

| Command | Purpose |
|---------|---------|
| `/om-wiki-ingest` | Store sources from `wiki/inbox/`, a URL or a file in `wiki/raw/`, verbatim and create-only; never compiles |
| `/om-wiki-compile` | Compile raw sources into concept pages in `wiki/concepts/`, each `llm-draft` with a confidence and its sources; reviewed pages only get a proposal callout |
| `/om-wiki-thesis` | Test a claim for and against: decomposition you confirm, vault and web evidence rated, a second look at the weaker side, a verdict with its confidence, in `wiki/theses/` |
| `/om-wiki-lint` | Check `wiki/` against its rules (layout, raw immutability, front matter, sources, links, backlog); `--deep` checks key claims on the web for and against. Changes nothing without approval |

### Research Dossier

Builds one folder under `work/active/` from the vault's notes, stopping for the user's validation between stages. Architecture transposed from PaperOrchestra (arXiv:2604.05018), with conventions of its code adapted since 2026-11-24: a plan before any prose that searches a frame and, per section, the positions to confront; a closed citation register; reviewer scores capped by observable defects; and a revision kept only when no reviewer's score drops, or when a blind comparison in both orders shows the drop was noise. Checks: `.claude/scripts/dossier-check.ts`.

| Command | Purpose |
|---------|---------|
| `/om-dossier-theo` | Research dossier in theology of ministries: plan, primary sources and secondary literature, closed citation register, drafting, then up to three rounds of critique by a canon lawyer, an ecumenist and a historian. The thesis stays the user's |

## Usage Notes

**Daily:**
- `/om-standup` replaces the manual session start — reads North Star, active work, tasks, git log
- `/om-dump` processes freeform text and routes each piece to the correct note type and folder
- `/om-wrap-up` is auto-triggered when you say "wrap up" — runs full session review

**Editing & Synthesis:**
- `/om-humanize` calibrates against your actual writing samples, not a word blacklist. Detects context from frontmatter (review → corporate-confident, incident → precise, 1:1 → conversational). Run after drafting any note to make it sound human.
- `/om-weekly` bridges standup and review brief — run at end of week for cross-session patterns, North Star drift, and uncaptured wins. Output is transient by default; offer to promote findings to brag doc or North Star.

**Capture:**
- `/om-capture-1on1` handles transcripts, raw notes, or summaries
- `/om-incident-capture` takes Slack URLs and produces structured incident documentation
- `/om-slack-scan` should be run AFTER `/om-peer-scan` to add context beyond code (leadership, communication, collaboration evidence)

**Performance:**
- `/om-peer-scan` works best when launched as parallel agents (one per person)
- `/om-review-brief` needs the private brief to exist first — it generates filtered versions from it

**Maintenance:**
- `/om-vault-audit` should be run at the end of substantial sessions — catches stale indexes and mixed context
- `/om-vault-upgrade` with no source upgrades this vault through ShardMind 0.2.1+: `upgrade-plan.ts` sorts every differing file into behind (take), ahead (keep; upstream candidate), merged or conflict before anything is applied. With a source, it imports content from an existing vault (older obsidian-mind or any Obsidian vault). Detects version, classifies notes, transforms frontmatter, fixes wikilinks, rebuilds indexes. Use `--dry-run` to preview.
- `/om-project-archive` handles the active/ → archive/ move with index updates

## Subagents

| Agent | Purpose | Invoked by |
|-------|---------|------------|
| `brag-spotter` | Proactively finds uncaptured wins and competency gaps | `/om-wrap-up`, `/om-weekly` |
| `context-loader` | Loads all vault context about a person, project, incident, or concept | Direct — "load context on X" |
| `cross-linker` | Finds missing wikilinks, orphans, broken backlinks across the vault | `/om-vault-audit` |
| `people-profiler` | Bulk create/update person notes from Slack profiles | `/om-incident-capture` |
| `review-prep` | Aggregates all performance evidence for a given review period | `/om-review-brief` |
| `slack-archaeologist` | Full Slack reconstruction — reads every message, thread, profile, produces unified timeline | `/om-incident-capture` |
| `vault-librarian` | Deep vault maintenance — orphan detection, broken links, frontmatter validation, stale notes | `/om-vault-audit` |
| `review-fact-checker` | Verify every claim in a review draft against vault sources | `/om-self-review`, `/om-review-peer` |
| `vault-migrator` | Classify, transform, and migrate content from a source vault | `/om-vault-upgrade` |
| `plan-theo` | Draft the argued plan of a theology-of-ministries dossier: provisional theses, material and traditions per section | `/om-dossier-theo` |
| `sources-primaires` | Build the dossier's primary-source file: the author's corpus, then Scripture and early Church, liturgy, magisterium and law, ecumenical dialogues | `/om-dossier-theo` |
| `litterature-secondaire` | Gather the dossier's secondary literature, vault first, then key-less databases, reporting which answered | `/om-dossier-theo` |
| `verificateur-citations` | Keep the dossier's closed citation register — the only agent that writes it | `/om-dossier-theo` |
| `redacteur-theo` | Draft or revise one dossier section, citing only the register | `/om-dossier-theo` |
| `relecteur-canoniste` | Review a draft section as a canon lawyer — critique and scores | `/om-dossier-theo` |
| `relecteur-oecumeniste` | Review a draft section as an ecumenist — critique and scores | `/om-dossier-theo` |
| `relecteur-historien` | Review a draft section as a historian — critique and scores | `/om-dossier-theo` |

Subagents run in isolated context windows via `.claude/agents/`. They don't pollute the main conversation.

## Hooks

| Hook | When | What |
|------|------|------|
| SessionStart | On startup/resume | QMD re-index, inject North Star, active work, recent changes, tasks, file listing |
| UserPromptSubmit | Every message | Classify content (decision, incident, 1:1, win, architecture, person, project update) and inject routing hints; name the notes on the people, teams and active projects mentioned |
| PostToolUse | After writing `.md` | Validates frontmatter, checks for wikilinks |
| PostToolUse | After a qmd search | For a result that is a promoted raw capture, names the note that holds the current text |
| PreCompact | Before context compaction | Back up session transcript to `thinking/session-logs/` |
| Stop | After every response | Checklist + hygiene findings, once per session and again when they change, to the user and to the agent (which decides whether to act); ask the agent to run `om-tidy` to act |

## Semantic Search (QMD)

If QMD is installed (`npm install -g @tobilu/qmd`), the vault has semantic search. Every command takes `--index <name>`, where `<name>` is `vault-manifest.json`'s `qmd_index` field when set and otherwise the vault folder name slugified:

- `qmd --index <name> query "..."` — hybrid BM25 + vector + LLM reranking (best quality)
- `qmd --index <name> search "..."` — fast BM25 keyword search
- `qmd --index <name> vsearch "..."` — semantic vector search (exploratory)
- `qmd --index <name> update && qmd --index <name> embed` — refresh index after bulk changes

SessionStart hook runs `qmd --index <name> update` automatically, reading the index name from the manifest. First-time setup on a fresh clone: `node --experimental-strip-types .scripts/qmd-bootstrap.ts`. See `.claude/skills/qmd/SKILL.md` for full reference, and [[Memories]] for the topics QMD is most often asked to find across the vault.

## The `om` MCP Server (reaching this vault from another repo)

`.claude/scripts/om-mcp.mjs` exposes this vault over MCP so a session in **another repository** can use it. Registered in the *consuming* project's `.mcp.json`, never in this vault's own — the server refuses a memory write from a session running inside the vault, because such a memory would be scoped to the vault-as-a-project and reach only sessions that already read every note directly.

| tool | purpose |
|------|---------|
| `search` | semantic + keyword over the notes this vault serves |
| `expand` | a note's links out and backlinks |
| `recall` | durable lessons scoped to the calling repo, most specific first; `explain: true` reports what was withheld and why. A capture whose `promoted:` marker carries an anchor serves the promoted `brain/` block instead of the capture body, so you read the corrected version |
| `remember` | record a lesson that generalises beyond this repo |
| `record_work` | record what happened here, filed where it belongs |
| `reason` | judgement across several notes, by reading the vault with a second Claude session |
| `health` | where memories live, which roots are exposed, is the index reachable |

Two prompts you invoke yourself from the `/` menu: `recall_topic`, `prior_art`. They must be **selected** from the menu — typing the displayed label errors.

**`reason` is the slow one.** The rest answer without inference; this one spawns a session, so it takes seconds to minutes. Reach for it when `search` or `recall` returned the notes but not the answer — it seeds itself from search, so there is no need to search first. It runs on your own CLI default model unless `reason.model` pins one, nothing about it is capped, and every call is logged with its cost, turns, model and wall time. Answers land in `.claude/om-reasoning/` marked `confidence: inferred` and are never auto-recorded as memories.

**Debugging it:** call `health` first. Every failure in this layer presents identically as "no results" — a renamed memory folder, a moved launcher, an index registered to a different vault, a session with no identity — and `health` is what tells them apart. A caller reported as `ANONYMOUS` means the client never completed the roots handshake, so only `general`-scope memories are visible.

**Two guards worth knowing:** memories are never served as ordinary notes (they carry their own declared scope), and a memory that would reach nobody is refused rather than silently widened to `general`.

Full setup, which notes the server serves, and the required repo-side snippet: `.claude/rules/vault-from-another-repo.md`. How the whole layer works — the four MCP surfaces, the identity handshake, a `search` call end to end, memory-visibility evaluation, the write path: `ARCHITECTURE.md` § *Reaching the Vault From Another Repo*.

## Workflow: Weekly Review

1. **`/om-weekly`** — synthesize the week's activity, check alignment, find patterns
2. Promote any uncaptured wins to brag doc
3. Update North Star if focus shifted
4. **`/om-wrap-up`** — close the session cleanly

## Workflow: Full Review Cycle Prep

1. **`/om-review-brief manager`** — generate the manager context transfer doc
2. **`/om-review-brief peers`** — generate the peer context transfer doc
3. **`/om-peer-scan`** (parallel, one per peer) — deep scan each peer's PRs
4. **`/om-slack-scan`** — scan relevant channels for your own evidence + peer context
5. **`/om-capture-1on1`** — capture the review 1:1 with your manager
6. **`/om-vault-audit`** — tidy up after all the new data

## Workflow: Project Ramp-Up

1. **`/om-slack-scan`** — scan project channels for history and decisions
2. **`/om-peer-scan`** (if needed) — understand what teammates have already built
3. Create work note from gathered context
4. **`/om-vault-audit`** — ensure everything links properly

## Changements locaux

<!-- Propre à chaque coffre ; le gabarit la laisse vide. Ce qu'une session ajoute à cette note s'écrit sous ce titre. -->
