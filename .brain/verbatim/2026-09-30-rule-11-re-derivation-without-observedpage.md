You are an L1 goal-agent in /home/me/Documents/projects/ui2api. You own EXACTLY ONE goal (GOAL 166) end to end. Do NOT expand into a neighbour's goal, do NOT spawn subagents. This is a SMALL, PRECISE change — start editing early.

## THE GOAL (from .brain/verbatim-goals.md, ROUND N+112)

GOAL 166: **RULE 11 does not re-derive a row that has no `observedPage` — so the two classes GOAL 163 added are not independently checked by the gate that exists to check them.**

Reality, MEASURED: RULE 11's implementation skips any row with no `observedPage`, and `NON-ANSWER-READ` / `ANSWER-UNREADABLE` deliberately do NOT require one (requiring it would make the class *unreachable*, not stricter). The consequence: the gate silently stops verifying the classification of exactly the answer-side failures — and those are the rows where a wrong class does the MOST damage, because a `NON-ANSWER-READ` filed as `ANSWERS` would advertise a model that serves `Exploring ideas...` as though it answered.

The lane that added those classes flagged this itself: it pinned the derivation in `test/verification-class.test.ts` by feeding each shipped row's real `evidence` / `httpStatus` / `poolAtRequest` through `classifyOutcome`. That is a weaker guarantee than the gate providing, and it is recorded as a residual rather than left to read as covered.

## YOUR JOB

Make RULE 11 re-derive a row on whatever observations it actually carries, not only on `observedPage`.

1. **Read RULE 11's implementation first** and find the exact skip. Then narrow it: a row must be re-derived whenever it carries ANY derivation-relevant evidence, and only skipped when it carries none at all.
2. **The classifier already does the work** — `classifyOutcome()` in `src/prompt/verification-class.ts` reads the service's own message, which is the record's `evidence` string. So the fix is for the gate to feed the classifier the same facts and REQUIRE AGREEMENT, rather than the gate maintaining a second, weaker derivation of its own.
3. **When a row genuinely cannot be re-derived**, it must be REPORTED as un-verified by the gate — not passed over. "The gate could not check this row" is itself information a reader needs, and silently skipping it is the defect.
4. **Prove it with the two rows that motivated this**: `v0` (filed `NON-ANSWER-READ`) and `venice` (filed `ANSWER-UNREADABLE`) must now be INDEPENDENTLY re-derived by RULE 11 itself, and must FAIL if their filed class is flipped. Today flipping either is invisible to RULE 11 — that is the hole, and a test that flips one and stays green is the mutation-red proof the fix is real.
5. **Do not make RULE 11 noisier in a way that blocks legitimate work.** A row filed by hand from a real measurement must still pass when the classifier agrees; the goal is to check more rows, not to invent reasons to fail them.

## HONESTY CONSTRAINTS (binding)

- **DO NOT CLOSE THIS BY MAKING RULE 11 SKIP MORE.** The skip IS the defect. Widening the skip, or converting the check into a warning, is the exact failure this goal exists to catch.
- **A gate that stops checking is worse than a gate that is noisy.** If a row cannot be re-derived, say so in the gate's output rather than letting it pass unread.
- The honest position is that RULE 11's coverage was *overstated* — the gate claimed to re-derive every row and did not. Say that plainly in your report; do not present the fix as a refinement.

## FILES

- You own: `test/model-verification-consistent.test.ts` (RULE 11 and its surrounding helpers ONLY), `src/prompt/verification-class.ts` (only if a small export is genuinely needed to let the gate reuse the existing derivation — **do not change any class, precondition, or classifier rule**; the two classes GOAL 163 added are correct and pinned), and `test/verification-class.test.ts` (only to keep its coverage honest if your change moves a check).
- You must NOT edit: `capabilities/model-verification.json`, `capabilities/v0/profile.json`, `capabilities/venice/profile.json`, `scripts/audit/**`, any other `test/**` file, `src/**` outside `verification-class.ts`, and `.brain/**` (the orchestrator owns the goals index). A sibling lane (GOAL 165) is deploying and re-measuring RIGHT NOW and will rewrite `capabilities/model-verification.json` — **do not touch it, and do not let your test depend on the current contents of those two rows in a way that breaks when that lane rewrites them.** Prefer a fabricated record for your mutation proofs over the shipped one; that is also what makes the proof independent of what the record happens to say today.
- If you add a NEW test file it MUST be wired into `scripts["test:unit"]` in package.json AND README's unit-test file count updated, or the GOAL 145 pin reports it unrun. Prefer extending `test/model-verification-consistent.test.ts`.
- Repo state: committed at `5168940`; the tree is clean. Do NOT `git add -A`, do NOT commit — leave work in the tree and report the exact file list.
- NOTE: `npm run test:unit` on this box has pre-existing EACCES failures because `data/browser/headless-test` is mode `0700` owned by user `ui2api` and the suite runs as `me`. Environmental, not yours. Run targeted files.

## RULES
- EVERY command gets a real timeout: `timeout -k 5 200 npx tsx --test test/<file>.test.ts`. Exit 124 is a NAMED FAILURE you report.
- Read before editing. ADD NO COMMENTS unless the code cannot be read without one; where a comment explains a HONESTY rule, write prose that names the reason.
- Never fabricate a verification, a test pass, or a measurement.

## DELIVER
1. The exact skip in RULE 11, quoted, and the condition that replaced it.
2. How the gate now re-derives a row that has no `observedPage` — which facts it feeds `classifyOutcome` and how agreement is required.
3. What happens to a row that genuinely cannot be re-derived, and how "un-verified by the gate" becomes VISIBLE rather than silent.
4. **The mutation proof**: quote a run where `v0`'s (or an equivalent fabricated row's) filed class is flipped and RULE 11 goes RED. Today that flip is invisible — that is the hole.
5. Commands run and real output (`# pass`, `# fail`).
6. Files changed.
7. What you could NOT prove, named plainly.
