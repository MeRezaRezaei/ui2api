You are an L1 goal-agent in /home/me/Documents/projects/ui2api. You own EXACTLY ONE goal (GOAL 168) end to end. Do NOT expand into a neighbour's goal, do NOT spawn subagents. This is a SMALL, PRECISE change — read only what you need and act early. The tree is clean, committed at 5b1a3ac.

## THE GOAL

Declare the class for v0's condition: **a settled, named refusal that is neither a challenge, nor a sign-in, nor a missing composer, and carries no page.**

Reality, MEASURED on deployed build 5168940: **4 of 4 identical HTTP 502s at an IDLE pool** (busy 0, queued 0), message:

    v0 did not return an answer within 90000ms — the site may be busy,
    rate-limiting, or showing a sign-in or consent wall

`RULE 4` in `test/model-verification-consistent.test.ts` is **RED naming this row alone, correctly**. Read that failure first.

## WHY THIS IS DELICATE, AND WHY IT MATTERS

The refusal names **three causes at once** — busy, rate-limiting, sign-in/consent wall — and the measurement **cannot tell them apart**. There is no `observedPage` and no sign-in phrase. So:

- **A class that says "v0 is rate-limited" would be a fabrication.** Four identical measurements do not establish which of the three named causes is real. The earlier project lesson is exact: a busy-pool timeout filed as a model property produced a 4.77-hour wedge diagnosis that was wrong, and a "CONTENDED-TIMEOUT is a queue property, never a model property" rule exists because that mistake was made once already.
- The class's meaning **must record that the underlying cause is UNKNOWN among the candidates the service itself named.** A future reader who sees this row as "v0 is rate limited" would be reading a claim the evidence does not support — and that is the exact defect class this record exists to prevent.
- The action the class names is therefore NOT "fix the rate limiting" or "log in". It is: **re-measure with a discriminator** — which is itself honest, because the right next action against an undifferentiated refusal is to differentiate it.

## YOUR JOB

1. **Read `src/prompt/verification-class.ts` in full first** — the whole ordered decision, every class's meaning string, and `CLASS_PRECONDITIONS`. Your class must fit that design, not sit beside it.
2. **Name the class after what is KNOWN, not after what is guessed.** The condition is: a named refusal, at an idle pool, that names no sign-in, no challenge, and reports no page. Suggest the shape: a *refusal the measurement cannot attribute*. Take the final name and wording yourself, but the test is whether a reader could mistake it for a diagnosis — if they could, rename it.
3. **Give it a MACHINE-CHECKABLE PRECONDITION** in `CLASS_PRECONDITIONS`, enforced by RULE 10. This is the mechanism that stops a class becoming a free-text escape hatch, and it is why the existing set is trustworthy. A precondition that cannot be checked is worse than no class, because it launders a claim past the gate.
4. **It must NOT be reachable by anything another class already owns.** Prove mutual exclusion in both directions with hermetic pins, in particular:
   - a 502 whose message names a **sign-in** must still derive `SIGN-OUT`;
   - a 502 whose reported page is an **anti-bot** surface must still derive `WALL-CHALLENGE`;
   - a 502 whose reported page loaded and has **no composer** must still derive `COMPOSER-DRIFT`;
   - the same refusal at a **busy** pool must still refuse as `UNCLASSIFIED` (a queue measurement, never a model property);
   - a `CONTENDED-TIMEOUT` (no response, status 0) must be untouched.
   **A new class that swallows an existing class's rows is worse than no class at all** — it would hide a sign-in behind an undifferentiated refusal.
5. **Derive the `v0` row, do not hand-file it.** `capabilities/model-verification.json` currently has `v0` as `UNCLASSIFIED`. Run the classifier over the row's real evidence and write whatever it honestly derives. RULE 11 (GOAL 166) now re-derives every measured row and will catch a hand-filed class.
6. **`ANSWERS` must not grow.** It is `[duckduckgo, gemini]` and stays that way; v0 did not answer. Pin it.

## HONESTY CONSTRAINTS (binding)

- **If the condition cannot be given a checkable precondition, do not add the class.** Say so plainly and leave `RULE 4` red. **A red gate that is correct beats a green gate that is a lie** — and this repo has just spent three goals refusing to make that trade.
- **Never upgrade a row to `ANSWERS`** without a real measured answer.
- Do not widen any existing pattern so v0 matches it. The refusal must reach the new class on its own merits, or not at all.
- Never fabricate a verification, a test pass, or a measurement.

## FILES

- You own: `src/prompt/verification-class.ts`, `test/verification-class.test.ts`, and `capabilities/model-verification.json` (the `v0` row and the `classes` map only — every other row's `class`, `measuredAt`, HTTP status, ms, pool state and `evidence` must be byte-identical; prove that, do not assert it).
- You must NOT edit: `test/model-verification-consistent.test.ts` (it is the JUDGE — it going green is your receipt, and it going red for the right reason is an acceptable outcome you must then report), `test/model-answer-surface-gate.test.ts`, `test/verification-class.test.ts`'s existing assertions about OTHER classes, `src/prompt/registry.ts`, `src/prompt/openai.ts`, `src/prompt/http.ts`, `src/prompt/pool.ts`, `src/runtime/dom-primitives.ts`, `src/prompt/driver.ts`, `src/profile/profile.ts`, `capabilities/v0/profile.json`, `capabilities/venice/profile.json`, any other `test/**`, `scripts/audit/**`, and `.brain/**` (the orchestrator owns the goals index).
- A sibling lane (GOAL 169) is editing `src/prompt/pool.ts` and `src/prompt/http.ts` RIGHT NOW. **Do not touch those two files.**
- If you add a NEW test file it MUST be wired into `scripts["test:unit"]` in package.json AND README's unit-test file count updated. Prefer extending `test/verification-class.test.ts`.
- Do NOT `git add -A`, do NOT commit — leave work in the tree and report the exact file list.
- `npm run test:unit` on this box has pre-existing EACCES failures (`data/browser/headless-test` is mode 0700 owned by `ui2api`, the suite runs as `me`). Environmental. Run targeted files.

## RULES
- EVERY command gets a real timeout: `timeout -k 5 200 npx tsx --test test/<file>.test.ts`. Exit 124 is a NAMED FAILURE you report.
- Read before editing. ADD NO COMMENTS unless the code cannot be read without one; where a comment explains a HONESTY rule, write prose that names the reason.
- Never fabricate a verification, a test pass, or a measurement.

## DELIVER
1. The class name, and the one-line meaning — plus proof a reader could not mistake it for a diagnosis of WHICH cause.
2. The machine-checkable precondition, in full.
3. The five mutual-exclusion proofs, quoted.
4. How `v0`'s row was DERIVED (not hand-filed) — quote the classifier call and its output.
5. Proof every other row in the record is byte-identical except `v0`'s class and the `classes` map.
6. Whether `RULE 4` went green, and if it stayed red, exactly why.
7. Commands run and real output (`# pass`, `# fail`).
8. Files changed.
9. What you could NOT prove, named plainly.
