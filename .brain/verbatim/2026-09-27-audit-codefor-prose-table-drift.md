Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Four other agents are working in this tree concurrently.

## RESIDUE YOU INHERIT — read this first, it saves you starting over
A previous agent worked this exact task and was INTERRUPTED before reporting. It left one untracked file:
  `test/codefor-prose-table.test.ts` — 432 lines, written but NEVER RUN and NEVER VERIFIED.
Treat it as a draft from someone who knew the codebase: read it critically, run it, and decide what to keep. It may be wrong, may not compile, or may encode assumptions its author never checked. **Do not trust it and do not discard it — audit it.**

## OWNERSHIP
You own `src/` (read + targeted edits) and `test/codefor-prose-table.test.ts` (and may create `test/codefor-*.test.ts`). Do NOT edit any EXISTING other `test/*.test.ts`, nor `.brain/`, `docs/`, `AGENTS.md`, `README.md`, or `package.json`.

## THE TASK
`codeFor()` in `src/` is the last named legacy fallback in this repo — the only remaining place where runtime behaviour is decided by a HAND-WRITTEN PROSE TABLE rather than derived from the code. The project's stated method is the opposite: derive truth from the implementation and pin it, never maintain a table that can drift. The project's own record says so explicitly: "codeFor()'s prose table remains a legacy fallback".

Establish, with evidence, what that table decides today, what would make it wrong, and then either delete it in favour of a derivation or pin it so hard it cannot rot — whichever the evidence supports.

## METHOD
1. **FIND IT AND READ IT.** `grep -rn "codeFor" src/ test/ scripts/`. Read the function and every call site. Establish: what it RETURNS; who consumes it (an HTTP error body? a CLI exit? a machine code? a message?); whether it is a *classification* (site/input → a code) or a *lookup*; and CRUCIALLY what consumers DO with the result. **A machine code a client branches on is a contract; a human-readable message is prose. That distinction determines everything that follows** — lead your report with it.
2. **FIND THE SOURCE OF TRUTH** for whatever it classifies: the dispatch table, the capability id, the runner, the manifest, the error class. The repo has an established derivation idiom — `defaultChatSurface()` derives rather than listing, and `test/capability-dispatch.test.ts` is the drift gate that fails LOUD when a hand-maintained list stops matching the code, with a scratch-fixture mutation proving it bites. Find the equivalent for `codeFor()`'s subject and MATCH that idiom.
3. **MEASURE THE DRIFT ALREADY PRESENT.** Do not assume the table is correct. Write a THROWAWAY script in /tmp (not in the repo) comparing every table entry against the derived truth. **Report what you find even if the answer is "they agree today"** — and if they disagree, that is the headline, with the exact entries and the real consequence for a consumer.
4. **DECIDE, THEN IMPLEMENT.** Two legitimate outcomes:
   - **Derive it**: replace the prose lookup with a computed one, behaviour-identical on today's data. Prove identity across the full surface.
   - **Pin it**: if the table genuinely cannot be derived — e.g. it encodes an operator-facing POLICY choice ("we call this class `login` because a human should act") rather than a fact about the code — then it is not rot, it is policy, and the right move is to pin it: a test failing LOUD when derived truth and table disagree, a named reason per entry, and a comment stating WHY it is hand-maintained and what would invalidate it. A policy table pinned against drift is honest; an unpinned one is rot.
   Choose on evidence and SAY WHICH and why. If it is genuinely half policy and half derivation, do not force a binary — split it and say so.
5. **PROVE IT.** MUTATION-PROVE whatever you deliver: perturb the derived truth (or a table entry), show the gate goes RED, restore. A gate you have never seen red is a guess. Capture the real red output.

## RULES
- Never fabricate a machine code or a contract. This project's red line: nothing advertised may be unreachable, nothing claimed may be unverified. If `codeFor()`'s output is consumed by clients, changing a value is a BREAKING change — report it loudly, do not slip it in.
- Do NOT weaken or delete an existing assertion.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- New pins inside real top-level `test(...)` — never inside a bare `describe` body.
- If deletion is unsafe, deliver the pin instead. An honest "this cannot be derived" beats a confident wrong refactor.
- Do not run the full suite (CI runs it in the background now). Do not launch a browser. Do not commit.

## VERIFY — report REAL numbers
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- Your test file(s): real `tests`/`pass`/`fail`. **State plainly what you kept from the inherited draft and what you changed or discarded, and why** — an unaudited 432-line file adopted on faith is exactly the failure mode this repo keeps punishing.
- Drift sweep: entries compared / agreeing / differing.
- Mutation: real red output, and confirmation you restored it.

## REPORT BACK
- What `codeFor()` is, what it returns, who consumes it — file:line.
- CONTRACT or PROSE, with the evidence for that classification. Lead with this.
- The drift sweep numbers, and any differences listed exactly.
- Your decision (derive / pin / split) and why.
- The diff, the pin's name and location, its mutation proof, and your audit of the inherited draft.
- Anything that contradicts this brief.
