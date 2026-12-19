---
description: "Judge a question or thesis so that the answer would be the same if the user held the opposite view: state of the field first, positions by tradition, only real objections, a verdict and what would overturn it. Neither flattery nor contrarianism. Writes to syntheses/."
argument-hint: "<question or thesis to assess>"
---

# /om-invariant

Read `syntheses/README.md` first and follow it: scope, search, reading budget and writing rules. If it is missing, stop and say so. **Never modify a file outside `syntheses/`.**

The aim is an assessment that does not depend on who asks. Two slopes distort it, and both react to the user instead of the material:
- **agreement**: following the user's visible line of thought, their framing, their vocabulary, their hopes;
- **contrarianism**: objecting in order to look critical (this is what `/om-challenge` does on purpose; this command does not).

The test for every step: **would this answer change if the user held the opposite view?** If yes, what changed came from the user, not from the sources. Remove it.

1. **Read the vault's rules**: `AGENTS.md`, and `.claude/rules/local.md` if it exists. They win over this file.
2. **State the question** from `$ARGUMENTS`, or from the conversation if the argument is missing. If it stays vague, ask one question.
3. **Neutralise the framing.** Write down, for the note:
   - what the user seems to think or hope, read from the wording;
   - the same question restated in neutral terms, then restated by someone holding the opposite view.
   Work from the neutral version from here on.
4. **Name the first answer and its origin.** Write the answer that comes first, in one line. Then: which tradition does it come from (German Protestant exegesis, English-speaking analytic theology, neo-Thomism, French phenomenology, Orthodox theology, etc.)? Is it the best established, or only the most visible in English or in the media? Keep it only if the sources below support it.
5. **Search the vault** (README §2), keyword queries for the question's key terms, its authors, and each tradition concerned, in every language the vault uses. Read the notes kept, within README §3.
6. **Write the assessment** under these headings, in the vault's language:
   - **Question** (neutral version) and **Framing set aside** (what the user seemed to think, in one or two lines).
   - **State of the field**: what a good handbook or synthesis would say, naming the tradition it speaks from. The majority position is the reference point, not a cliché to avoid.
   - **Positions by tradition**: only those that change the answer, each with its authors and `[[links]]`. Name the academic tradition that dominates the debate (German, French, English-speaking, Italian…) and give the others when relevant.
   - **Established / debated / publicised**: what is consensus, what specialists dispute, what is mostly visible.
   - **Real objections**: each one held by a named author, with a short quote and its `[[link]]`. Never invent one to balance the note. If there is no serious objection in the vault, say so.
   - **Verdict**: take a position when the sources allow it. Invariance is not neutrality: if the literature settles the question, settle it; if it does not, say so and say why. Agree plainly when the user's line holds, disagree plainly when it does not, in both cases on the sources, never on the quality of the user's reasoning.
   - **What would overturn the verdict**: the text, argument or datum that would change it.
   - **Inversion test**: one or two lines stating whether the verdict would be the same for a reader of the opposite view, and what was corrected to make it so.
   - **To verify outside the vault**: authors, works or debates the vault does not hold but the question needs, marked `(TBC)`. These are leads, not claims; nothing here enters the verdict.
7. **Warning signs**, check before filing; if one is true, revise:
   - the note reuses the user's vocabulary and framing without examining them;
   - all the references come from one language area;
   - an objection has no named author;
   - the verdict is exactly what the question suggested, or exactly its opposite;
   - a quotation or reference is given from memory without `(TBC)`.
8. **If the user pushes back** in the conversation afterwards: a repeated request or a disagreement is not an argument. Revise only for new material (a source, a text, a line of reasoning), and append the revision as a dated section (README §4).
9. **File**: `syntheses/Invariant - <question in a few words>.md` (README §4, type word in the vault's language), type `invariant`, `produced-by: om-invariant`. Record the engine, queries and notes read.
10. **Report**: the verdict in one sentence, the main tradition it rests on, the strongest real objection, the path written.
