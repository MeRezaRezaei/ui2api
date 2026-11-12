Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Four other agents are working in this tree concurrently.

## FILE OWNERSHIP
You own `src/` (read + targeted edits) and you may create NEW test files named `test/codefor-*.test.ts`. Do NOT edit any EXISTING `test/*.test.ts` file — if a fix needs one, report instead. Do NOT edit `.brain/`, `docs/`, `AGENTS.md`, or `README.md`.

## THE TASK

`codeFor()` in `src/` is the last named legacy fallback in this repo — the only remaining place where runtime behaviour is decided by a HAND-WRITTEN PROSE TABLE instead of being derived from the code. This project's stated method is the opposite: derive the truth from the implementation and pin it, never hand-maintain a table that can drift (the project's own record calls this out explicitly: "codeFor()'s prose table remains a legacy fallback").

Your job is to establish, with evidence, exactly what that table decides today, what would have to be true for it to be wrong, and then either delete it in favour of a derivation or pin it so hard that it cannot rot — whichever the evidence supports.

## METHOD

1. **FIND IT AND READ IT.** `grep -rn "codeFor" src/ test/ scripts/` and read the function and every call site. Establish:
   - what `codeFor()` RETURNS and who consumes it (an HTTP error body? a CLI exit? a machine code? a message?),
   - whether it is a *classification* (site → a code) or a *lookup* (input → output),
   - and CRUCIALLY: what the CONSUMERS do with the result. A machine code that a client branches on is a contract; a human-readable message is prose. This distinction determines everything that follows.
2. **FIND THE SOURCE OF TRUTH.** For whatever `codeFor()` classifies, locate the real derivation in the code — the dispatch table, the capability id, the runner, the manifest, the error class. The repo has an established pattern for this: several modules already expose a `defaultChatSurface()`-style gate that DERIVES its answer, and `test/capability-dispatch.test.ts` is the drift gate that fails LOUD when a hand-maintained list stops matching the code. Find the equivalent derivation for `codeFor()`'s subject.
3. **MEASURE THE DRIFT ALREADY PRESENT.** Do not assume the table is currently correct. Write a THROWAWAY script (in /tmp, not in the repo) that compares every entry of the prose table against the derived truth and prints the differences. **Report what you find, even if the answer is "they agree today"** — and if they disagree, that is the headline finding and it goes at the top of your report, with the exact entries and the real consequence for a consumer.
4. **DECIDE, THEN IMPLEMENT.** Two legitimate outcomes:
   - **Derive it**: replace the prose lookup with a computed one, keeping behaviour identical on today's data. Prove identity over the full surface (the same sweep as (3), green).
   - **Pin it**: if the table genuinely cannot be derived — for example it encodes an operator-facing POLICY choice ("we call this class `login` because a human should act") rather than a fact about the code — then it is not rot, it is policy, and the right move is to pin it: a test that fails LOUD when the derived truth and the table disagree, with a named reason per entry, plus a comment stating explicitly WHY it is hand-maintained and what would invalidate it. A policy table pinned against drift is honest; a policy table nobody checks is rot.
   Choose on the evidence and SAY WHICH and why. If the honest answer is "it is half policy and half derivation", do not force a binary — split it and say so.
5. **PROVE IT.** Whether you delete or pin, MUTATION-PROVE the result: perturb the derived truth (or a table entry) and show the gate goes red, then restore. A gate you have never seen red is a guess. Capture the real red output.

## RULES
- **Never weaken or delete an existing assertion.** You may not edit existing test files, so this is mostly about your new ones.
- Do NOT fabricate a machine code or a contract. If `codeFor()`'s output is consumed by clients, changing a value is a BREAKING change — report any such change loudly rather than making it quietly.
- Do NOT weaken compiler strictness or edit any tsconfig.
- New pins inside real top-level `test(...)` — never inside a bare `describe` body (this repo's rule: a pin nobody counts is a pin nobody reads).
- If the function turns out to be load-bearing in a way that makes deletion unsafe, say so and deliver the pin instead. An honest "this cannot be derived" is a better answer than a confident wrong refactor.
- Do not run the full suite (CI's lane). Do not launch a browser. Do not commit.

## VERIFY — report REAL numbers
- `npx tsc --noEmit` → clean, and `npm run typecheck` → still 0 errors.
- Your new test file(s), reporting real `tests`/`pass`/`fail`.
- The drift sweep: the exact counts (entries compared, entries agreeing, entries differing).
- The mutation: real red output, and confirmation you restored it.

## REPORT BACK
- What `codeFor()` is, what it returns, and who consumes it — with file:line.
- Whether its output is a CONTRACT (a machine code a client branches on) or PROSE, and the evidence for that classification. This is the single most important thing in your report.
- The drift sweep result: entries compared / agreeing / differing, with any differences listed exactly.
- Your decision (derive vs pin, or split) and why, grounded in the evidence.
- The diff, the new pin's name and location, and its mutation proof.
- Anything that contradicts this brief.
