You are an L1 goal-agent in /home/me/Documents/projects/ui2api. You own EXACTLY ONE goal (GOAL 167) end to end. Do NOT expand into a neighbour's goal, do NOT spawn subagents. This is a SMALL, PRECISE change — start editing early. The tree is clean, everything committed at 4aa31f5.

## THE GOAL

`src/prompt/verification-class.ts` has a branch that can never fire, and a comment that claims otherwise.

Verified by reading the source:

    210  if (o.answerText && o.answerText.trim().length > 0 && o.httpStatus < 400) {
    211    return { cls: "ANSWERS", reason: `HTTP ${o.httpStatus} with real model output` };
    212  }
    …
    216  // A 2xx that carried text is the sharpest hazard in this set, because every
    217  // other rule keys on a failure and this one arrives looking like success. It
    218  // is checked BEFORE the ANSWERS branch can fire on any answerText, and it
    219  // requires the pool to have been idle…
    220  if (o.httpStatus >= 200 && o.httpStatus < 300 && nonAnswerTextIn(o.message)) {
    223    return { cls: "NON-ANSWER-READ", … };
    224  }

**The comment at 216-219 is FALSE.** `ANSWERS` returns eight lines earlier, so `NON-ANSWER-READ` is unreachable for ANY 2xx carrying text — which is the ONLY shape it exists for. Its four marker phrases are never emitted. The gate stayed green because no live measurement had yet reached the branch; the 2026-09-30 live sweep just did, and it derives `ANSWERS` for `venice`, where the served text is the model's intermediate reasoning.

## WHY THIS IS THE HIGHEST-VALUE FIX IN THE FILE

Filing that as `ANSWERS` **launders a non-answer into a promise** — it is precisely the GOAL 155/163 defect ("a plausible list that is mostly false") arriving through the gate that was built to stop it. `NON-ANSWER-READ` was added, with its precondition and its hermetic tests, and then made unreachable by a line that came before it.

## YOUR JOB

1. **Fix the ordering** so the `NON-ANSWER-READ` check is reached before `ANSWERS` can fire on a 2xx that the service itself reports as a non-answer. Read the whole `classifyOutcome` first and reason about which order is correct for EVERY branch, not just this one — the pool-idle guard and the `CONTENDED-TIMEOUT`/`UNCLASSIFIED`-at-busy-pool path interact, and getting the order wrong there would trade an unreachable branch for a wrong classification under contention.
2. **Fix the comment** to describe what the code does. A comment asserting a property the code lacks is a defect in its own right — it is what let this survive review.
3. **Prove the branch is now REACHABLE**, not merely reordered. A test that feeds a 2xx carrying service-reported non-answer text at an idle pool and requires `NON-ANSWER-READ`. If such a test already exists and passes today, then it is NOT exercising the branch — find out why and say so, because a green test on a dead branch is worse than no test.
4. **The anti-vacuity half, which matters more:** the same 2xx at a **busy** pool must still refuse (`UNCLASSIFIED`, a queue measurement), and a 2xx carrying text the service does NOT name as a non-answer must still be `ANSWERS`. Reordering must not steal real answers — an over-eager non-answer rule that refuses genuine answers is a worse failure than an unreachable branch, because it would under-report a working model.
5. **Re-derive the two live rows** afterwards. `capabilities/model-verification.json` currently has `v0` and `venice` as `UNCLASSIFIED` and RULE 4 is RED naming exactly them. Once the branch is reachable, re-run the classifier over each row's real evidence and file whatever it honestly derives. **Do not hand-file** — RULE 11 exists to catch exactly that, and it now re-derives every measured row.

## HONESTY CONSTRAINTS (binding)

- **Do NOT make the gate green by filing `venice` as `ANSWERS`.** That is the fabrication this goal exists to prevent. If the honest derivation is still `UNCLASSIFIED` after the fix, then it is `UNCLASSIFIED` and RULE 4 stays red and you SAY SO. **A red gate that is correct beats a green gate that is a lie.**
- **Do not widen `nonAnswerTextIn`'s patterns** so venice's reasoning text matches. venice's served text — `The user wants me to reply with exactly "PONG". This is a simple request - I should just output the…` — is the model's own reasoning arriving where the answer should be, and the service does not phrase it as a non-answer. A pattern that matches English reasoning prose is a regex guessing at prose, which this project forbids by design. **If no honest pattern can name venice's condition, the honest outcome is that it has no class yet** — and that is a finding to report, not to paper over.
- Never upgrade a row to `ANSWERS` without a real measured answer. Neither `v0` nor `venice` answered.
- If you cannot prove the branch is reachable, say so plainly.

## FILES

- You own: `src/prompt/verification-class.ts`, `test/verification-class.test.ts`, and `capabilities/model-verification.json` (the two rows only, re-derived not hand-filed).
- You must NOT edit: `test/model-verification-consistent.test.ts` (it is the JUDGE — it will tell you if you got the order wrong, and that is the point), `src/runtime/dom-primitives.ts`, `src/prompt/driver.ts`, `src/profile/profile.ts`, `src/prompt/registry.ts`, `src/prompt/openai.ts`, `src/prompt/http.ts`, `capabilities/v0/profile.json`, `capabilities/venice/profile.json`, any other `test/**`, and `.brain/**` (the orchestrator owns the goals index).
- The two profile files carry DIAGNOSED fixes that are NOT yours: venice's selector is now confirmed correct against the live DOM (one node, the PONG) yet the served text appears nowhere in that DOM — the 200 carried intermediate reasoning, so it is a streaming-read problem, not a selector problem; v0's selectors remain a bundle hypothesis and its DOM capture failed twice. **Do not touch either profile.**
- If you add a NEW test file it MUST be wired into `scripts["test:unit"]` in package.json AND README's unit-test file count updated. Prefer extending `test/verification-class.test.ts`.
- Do NOT `git add -A`, do NOT commit — leave work in the tree and report the exact file list.
- `npm run test:unit` on this box has pre-existing EACCES failures (`data/browser/headless-test` is mode 0700 owned by `ui2api`, the suite runs as `me`). Environmental. Run targeted files.

## RULES
- EVERY command gets a real timeout: `timeout -k 5 200 npx tsx --test test/<file>.test.ts`. Exit 124 is a NAMED FAILURE you report.
- Read before editing. ADD NO COMMENTS unless the code cannot be read without one; where a comment explains a HONESTY rule, write prose that names the reason.
- Never fabricate a verification, a test pass, or a measurement.

## DELIVER
1. The old and new branch order, quoted, and the reasoning for the order you chose — including why the busy-pool path is still correct.
2. The corrected comment, and what it now says that is TRUE.
3. **Proof the branch is reachable**: a test that a 2xx carrying service-reported non-answer text at an idle pool derives `NON-ANSWER-READ`, quoted. And an explanation if a test already existed and was passing on a dead branch.
4. The anti-vacuity proofs: busy pool still refuses; a 2xx with ordinary answer text still derives `ANSWERS`. Both quoted.
5. The two rows' re-derived classes — derived, not hand-filed — and whether RULE 4 went green or STAYED RED, with the reason if it stayed red.
6. Commands run and real output (`# pass`, `# fail`).
7. Files changed.
8. What you could NOT prove, named plainly.
