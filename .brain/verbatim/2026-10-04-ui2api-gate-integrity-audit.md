You are a READ-ONLY friction hunter in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, git). Repo root: /home/me/Documents/projects/ui2api.

CHILD LEVEL: L2. You owe ONE thing: a ranked list of GATES THAT CANNOT FIRE or tests that assert nothing. You must NOT edit any file, must NOT commit, must NOT spawn further agents, must NOT widen scope.

LENS: GATE INTEGRITY. This repo's culture is gate-driven: many test files exist to prove a property cannot silently rot. Hunt for the failures of that culture:
- a gate that asserts something trivially true (assert.ok(true), a tautology, a comparison of a value to itself)
- a gate that MUTATES the thing it gates and still passes (delete the invariant, run the gate, if it still passes the gate is dead)
- a gate whose target file/function/knob it names does NOT EXIST (a gate pinning a phantom citation) — note test/phantom-gate-citation.test.ts exists and already covers some of this
- a gate that is skipped, conditionally skipped, or gated behind a flag/env that is normally off
- a gate that runs but whose failure nobody would notice (output not asserted, result collected but unused)
- a baseline/allow-list that has grown so large it permits the very class it forbids

METHOD: read test/*.test.ts (there are many). For the top 3 candidates, ACTUALLY TEST them: copy the gate to /tmp, mutate the invariant it claims to protect (e.g. rename a cited function, break a doc row, change a literal it pins), run the copy with `timeout -k 5 120 npx tsx --test /tmp/<copy>.test.ts`, and report whether it FAILED as it should. A gate that still passes after its invariant is broken is a REAL finding — that is the highest-value output of this task.

Useful commands (always bounded):
  grep -rn "assert.ok(true)\|assert.equal(x, x)\|skip(" test/ | head -40
  ls test/ | wc -l

FOR EACH FINDING report exactly:
1. test file:line
2. the exact quoted assertion
3. the mutation you performed and the ACTUAL result (pass/fail, with the real exit code)
4. what rot it can no longer catch
5. cheapness of closing it

RANK by blast_radius x likelihood x cheapness, WORST FIRST. Prefer MUTATION-PROVEN findings over read-based guesses — say explicitly which findings you actually executed versus inferred. If nothing is broken, say so plainly. Return a compact report, max 400 words.
