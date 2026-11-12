You are an **L1 lane** in the ui2api repo at `/home/me/Documents/projects/ui2api`. **ONE narrow job, redone.** A previous attempt at this exact job died mid-task and left 584 lines whose OWN GATES WERE RED. I reverted it. Everything it got wrong is below, so you do not repeat it.

## ⛔ DO NOT SPAWN SUB-AGENTS. Nesting is measured broken here: 4 children spawned and all 4 died at exactly 60s with no `TurnComplete`; another stalled 15 min with zero files; a third was killed by `child_rejected`. **Do the whole job yourself, sequentially.** Every command bounded with `timeout -k 5 300`.

## THE DEFECT
`src/prompt/error-redaction.ts` is the last gate before the wire. It has a row for the `UI2API_*` env family (66 knobs) and **NO row for `WIGOLO_*`**, which `src/runtime/wigolo.ts` reads. **`WIGOLO_BROWSER_DOWN` was measured reaching the wire verbatim** — so internal env names, including a family whose names advertise the project's bypass architecture, reach API consumers.

## THE FIVE THINGS THE LAST ATTEMPT GOT WRONG — read all five
1. **It measured 12 knobs; the truth is fewer.** Count the names the code actually reads from `process.env` in `src/` yourself. **Some `WIGOLO_*` names exist only as CI/test variables and must NOT be added.** Adding a name the product never reads is noise in the rule set.
2. **Its rule replaced `WIGOLO_X` but left the FAMILY NAME readable** — output was `wigolo refused <an internal setting>="x"`. Whatever replacement you use must consume the whole token.
3. **Its derived family list matched ~50 unrelated prefixes** — `ALL_`, `API_`, `BASH_`, `BODY`, `CORPUS_`, `CRASH_`, … Deriving a redaction rule from arbitrary identifier prefixes in the codebase is far too greedy. **If you derive, derive from a declared, closed list of the two real families — not from every `*_`-suffixed constant in the repo.**
4. **It PRE-ESCAPED an entry**, and its own gate caught that a pre-escaped entry **silently stops redacting**. Never pre-escape.
5. **It shipped with its gates red**, which means it never ran them to completion before dying.

## THE FIX SHAPE
Add a row for the `WIGOLO_*` family. **Adding a family is NOT a widening of an existing delete rule** — every term is unambiguously internal, so the unmeasured-cost objection that blocked a previous `\w*` widening does not apply. That asymmetry is why this is safe and that was not.

The seam's rule: prose must TRANSLATE (`chrome` → "an operator-attached session") because a description must stay a sentence; the error seam must DELETE, because "an operator-attached session was closed" is nonsense. Match the existing `UI2API_*` row's behaviour exactly.

## FILES YOU OWN
`src/prompt/error-redaction.ts` and `test/error-redaction.test.ts` ONLY. Nothing else — other work is in flight.

## HARD CONSTRAINTS
1. **Never weaken a gate.** `test/host-independence-gate.test.ts` (reds on a tautological assertion), `test/doc-allow-list-liveness.test.ts` (reds on an unregistered allow-list) and `test/doc-numbers-truth.test.ts` are all live.
2. Every command `timeout -k 5 300 <cmd>`. Run ONLY `test/error-redaction.test.ts`. **Never `npm run test:unit`** — CI's lane.
3. Never commit, never `git add -A`. Report the file list.
4. No test may read the real machine.

## WHAT "DONE" MEANS — and run these to completion, unlike the last attempt
1. Every name you add is redacted **as a whole token**, proven by a test per name.
2. **Re-run the file's existing corpus check** — it asserts every changed span strips back to a declared term. **Report the false-positive count and name every single one.**
3. **Mutation-proven both ways:** remove the row → RED; pre-escape one entry → RED.
4. `npx tsc --noEmit` and `npm run typecheck` clean.

**Report the actual test counts you observed.** The last attempt's report was lost, and its gates were red when I ran them — so if you say "N/N green", I will re-run it, and it had better be true.

**A DECLINE IS AN ACCEPTED RESULT** if you find a name that must not be redacted, or if the family's names are load-bearing in a message. Say so with the evidence and name the term.

## REPORT BACK (~250 words, a summary not a transcript)
- the names you added, and how many the code ACTUALLY reads (vs the 12 first claimed)
- whether your list is derived or declared, and why it cannot go greedy
- the corpus re-measurement: spans changed, false positives, every one named
- mutation numbers, both directions
- the test counts you actually observed
- anything contradicting the facts above — say it plainly
