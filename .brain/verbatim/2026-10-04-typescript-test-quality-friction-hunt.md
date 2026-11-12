READ-ONLY friction hunt in the TypeScript repo /home/me/Documents/projects/ui2api. Repo root: /home/me/Documents/projects/ui2api.

CHILD LEVEL: L2. You owe ONE thing: a ranked list of findings. Do NOT edit any file, do NOT commit, do NOT spawn agents.

LENS: TEST QUALITY — tests that cannot fail, or that assert something other than what they claim.
This repo's standard is explicitly "mutation-proven": a gate that has never been seen to fire is a
comment, not an assertion. Hunt for:
- an assertion that cannot fail (tautology, comparing a value to itself, assert.ok(true), a length
  compared to itself)
- a test that passes whether or not the code under test exists (e.g. it re-implements the logic instead
  of calling it, so the real code is never exercised)
- a test whose fixture is built by the same code path it is meant to check (circular)
- a negative test that asserts a throw but would throw for an unrelated reason (e.g. it throws
  because of a typo'd import, not because the invariant fired)
- a snapshot/golden file that is regenerated rather than compared
- a test that silently tolerates absence: an early `return` when a file or env var is missing, so it
  reports green while testing nothing
- a gate that pins a SOURCE-TEXT pattern where the code could satisfy the text while being wrong
  (and, conversely, text probes with a magic window that breaks on unrelated edits — one already had
  exactly this bug)

There are ~185 test files under test/. Sample widely, then go deep on the 3 worst.

METHOD: for the top candidates, ACTUALLY TEST them. Copy the test to /tmp, break the invariant it
claims to protect, run the copy with `timeout -k 5 120 npx tsx --test /tmp/<copy>.test.ts`, and report
whether it FAILED as it should. A gate that still passes after its invariant is broken is the highest
value output of this task. Use TMPDIR=/home/me/.cache/orch/tmp if you hit ENOSPC.

ALREADY FIXED — do not re-report, but DO verify and say so in one line each:
gate-wiring R4/R5 (every test file named by an npm script, both directions); doc-numbers-truth
(hand-typed doc figures); ci-contract-knob-cites (UNDOC_BUDGET/CITE_BUDGET/DRIFT_BUDGET all 0);
phantom-gate-citation; the mutating-capability-postcondition and error-redaction one-owner gates
(which strip prose first); audit-transcript-gate.

FOR EACH FINDING report exactly:
1. test file:line
2. the exact quoted assertion
3. the mutation you performed and the REAL result (pass/fail + exit code)
4. what rot it can no longer catch
5. cheapness of closing it

RANK by blast_radius x likelihood x cheapness, WORST FIRST. Separate EXECUTED findings from INFERRED
ones explicitly. Max 350 words.
