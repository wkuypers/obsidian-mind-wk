---
description: "Audit the argument of a literature review, state of the question or research introduction: first-sentence test, funnel drawing, three failure modes read for theology. Diagnoses, never rewrites. Writes to syntheses/."
argument-hint: "<note path or [[note]]> [more notes, in reading order] [--question \"<the question the text should reach>\"]"
---

# /om-lit-audit

Read `syntheses/README.md` first and follow it: scope, search, reading budget and writing rules. If it is missing, stop and say so. **Never modify a file outside `syntheses/`**, and never the audited text.

A literature review is an argument with a destination, not a summary: it takes the reader through what is known and disputed to the one question the research answers. This command checks whether a text does that. It points to where the line bends; the user decides what to change.

It does not judge the content. Checking dates, canons, confessional vocabulary or references is the job of the dossier's reviewers and the register (`/om-dossier-theo`). Here, only the shape of the argument counts.

## The frame, and its theological reading

- **The funnel.** Swales's CARS model (*Genre Analysis*, 1990): establish the territory, open a niche, occupy it. Each paragraph should bring the reader closer to the question.
- **Cycles are allowed.** Doctoral reviews are often cyclical, one cycle per theme (Kwan 2006, *English for Specific Purposes* 25). A climb back to a wider level is a fault only if the cycle never closes on a sub-question that serves the final one.
- **A question, not only a gap.** In theology, what is missing is rarely a datum. It may be an aporia, a neglected source, a contestable reading, a tension between loci, or a shared presupposition to problematise (Alvesson & Sandberg 2011, *Academy of Management Review* 36). Name which kind the text reaches, if any.
- **Typology, not catalogue.** Setting out authors one by one is legitimate when each stands for a type of answer (as in Lindbeck 1984 or Niebuhr 1951). It is a fault when they are only placed side by side.
- **Sources are not literature.** Scripture, the Fathers, liturgy, magisterium, law, the author's own corpus are the object of study. Only the secondary literature is held to the funnel.
- **Traditions of the genre.** A German *Forschungsgeschichte* is chronological; a French *état de la question* and an English-speaking literature review are not built the same way. A chronology is an argument when it shows a trajectory ending in an impasse.

The references above are given as the frame of this command, not checked against the vault: if a synthesis cites them, it marks them `(TBC)` unless a vault note holds them.

## Steps

1. **Check the place and the rules.** From the vault root (README §1). Read `AGENTS.md`, then `.claude/rules/local.md` if it exists; they prevail over this file.
2. **Resolve the text.** From `$ARGUMENTS`: one note, or several in reading order (a dossier's `draft_<section>` notes, for instance). Without an argument, search for candidates (README §2) with keywords such as `état de la question`, `status quaestionis`, `Forschungsstand`, `Forschungsgeschichte`, `revue de littérature`, `literature review`, `introduction`, list at most ten with their path and `description`, and **ask which one. Do not choose.** Read the text whole, whatever its size: it is the object of the audit, not a source.
3. **Find the question.** In this order: `--question`; the dossier's `— question` note when the text sits in `work/active/<Subject>/`; the text itself. Quote it with its paragraph. If none is stated, write the one the text seems to aim at, marked **reconstructed**, and record the absence as the first finding.
4. **Number the units.** One unit per paragraph of body text, numbered `§01`, `§02`… Headings, footnotes and front matter are not units; a block quote or callout belongs to the paragraph it serves. Mark each unit `L` (secondary literature), `S` (primary source) or `M` (mixed). Only `L` and `M` units enter the funnel; `S` units are drawn but not judged on width.
5. **Test 1 — first sentences.** A table, one row per unit: the first sentence (shortened with `…` beyond about 25 words), then four columns:
   - **one point**: yes / no;
   - **repeats**: the number of the unit it repeats, or nothing;
   - **toward the question**: closer / neutral / away;
   - **reading note**: yes when the sentence only reports an author (“X holds that…”) without stating the point it serves.
   Then answer in two or three sentences: can the argument be followed from these sentences alone?
6. **Test 2 — the funnel.** Give each unit a level from 1 (the widest stake: why this matters now, for the field or the Church) to 5 (the question itself), with a three-word reason. Draw it in a code block, one line per unit, the bar shorter as the level rises:
   ```
   §01 L ██████████ N1 ecclesial stake
   §02 L ████████   N2 ministry debate
   §03 S ████████   N2 Lumen gentium 28
   §04 L ██████████ N1 ↑ general ecclesiology
   ```
   Mark `↑` every climb back, `=` every repeat, `⊙` every closed cycle (a unit that lands on a sub-question). Then name the overall shape: **funnel**, **cycles** (with their count), **pipe** (the width never narrows), or **drift** (it narrows, then leaves). Say which level assignments you hesitated on: the drawing is a reading, not a measure.
7. **Diagnose.** For each failure mode, the units concerned and a short quote of each, or “none found”:
   1. **The question never lands.** The text ends on “more research is needed”, “no one has brought these together”, “a framework is needed”, or on no question at all. Say what kind of question it reaches (aporia, neglected source, contestable reading, tension between loci, presupposition, empirical gap) or that it reaches none.
   2. **A climb with no return.** A `↑` that does not close on a sub-question serving the final one.
   3. **Catalogue without typology.** A run of units each devoted to one author with no stated type of answer. Say whether a typology could be drawn from them, and name its types if the text allows.
   Then: **the tradition of the genre** the text follows, and whether it serves the argument; **sources and literature**: whether primary sources are handled as literature (summarised as positions) or the reverse.
8. **Look for what is missing, briefly.** Search the vault (README §2) for the positions and authors the text names, and for notes on its question. List, by `[[link]]`, at most five positions or works the vault holds on this question that the text does not mention, each with one line on why it might matter. Read within README §3. If the vault is thin here, say so. This is a lead, not a fault.
9. **Propose, do not rewrite.**
   - **Reverse plan**: four to seven steps from the question back to the widest stake, each naming the units that would serve it.
   - **Cuts to consider**: the units that serve no step, each with one line of reason.
   - **One sentence to write first**: the question, as the text should land on it.
10. **File**: `syntheses/Audit - <title of the audited text>.md` (README §4), in the vault's language, type `audit`, `produced-by: om-lit-audit`, `tags: [synthesis, audit, literature-review]`. Add `source: "[[<audited note>]]"`. Body, in this order:
    - `> [!summary]` — the verdict in five lines: shape, whether the question lands, the main fault, the first change to make;
    - `> [!question]` — the question as found or reconstructed;
    - Test 1, Test 2, then one `> [!warning]` callout per failure mode found;
    - what may be missing, the reverse plan, the cuts;
    - **Method**: the engine that ran, the queries, the notes read whole or by excerpt, the level assignments you hesitated on;
    - **Frame references**, split into: method (Swales, Kwan, Alvesson & Sandberg, Lindbeck, Niebuhr, each `(TBC)` unless a vault note holds it), and the works the audited text cites that came up in the diagnosis.
    On a second run on the same text, append a dated section (README §4) and say what changed since the last one, unit by unit.
11. **Check** with `git status --short`: nothing outside `syntheses/` may have changed.
12. **Report**: the shape in one word, whether the question lands, the three units most worth looking at, the path written. End with **one** question to the user: the one whose answer would most unblock the rewriting.

## Never

- Rewrite a paragraph, or suggest a full rewritten text. At most one sentence: the question.
- Judge whether a position is right. A position the text misrepresents may be flagged as a lead for the dossier's reviewers, not settled here.
- Count the length of the bibliography as a quality. Reading more is rarely the fix; cutting often is.
- Present a level, a shape or a cut as certain. These are signals to check.
