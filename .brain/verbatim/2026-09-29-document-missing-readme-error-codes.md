You are an L2 agent. Do EXACTLY the narrow task below. Do not re-plan, do not widen scope, do not spawn subagents.

REPO: /home/me/Documents/projects/ui2api (TypeScript, node:test)

CHILD LEVEL: L2. You do this one thing, then report. You do NOT decide engineering direction and you do NOT touch files outside the ones named.

THE OPERATING DOCTRINE — non-negotiable:
- Every command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure you report.
- Never ask a question whose answer is in the code — find it and print it.
- Do NOT run the full `npm run test:unit` or `npm test` (CI owns it).
- Do NOT run `git commit`, `git push`, `git add`, or any broad `git checkout`/`git stash`. The tree is shared.
- Another agent is concurrently editing `src/prompt/pool.ts` and `test/**`. Do not touch those.

=== THE TASK: close a documentation gap that a machine gate is correctly reporting ===

`test/error-contract.test.ts` is currently RED with 2 failures, both from ONE precondition named `precondition: the real doc is green`:
```
actual: [
  'model_not_found (404) is emitted by the daemon but documented nowhere',
  'unsupported_content_part (400) is emitted by the daemon but documented nowhere'
]
```

WHAT THE GATE ACTUALLY MEASURES (read the code, do not trust this summary): `test/error-contract.test.ts` parses **README.md only** — specifically the error table around `README.md:398-409` — via a regex at roughly lines 73-77 (`/^\|\s*(\d{3})\s*\|\s*`([a-z_]+)`\s*\|/gm`), and asserts that every error code the daemon EMITS (it greps `src/prompt/http.ts` and `src/prompt/openai.ts` for emitted codes) has a row there, both directions.

THE TWO MISSING CODES, as measured by a prior agent:
1. **`model_not_found`** — emitted at `src/prompt/openai.ts:864` with HTTP 404. It appears in **zero** markdown files in the entire repo (verified by exhaustive grep). README documents the DIFFERENT codes `unknown_model` and `not_found`, so this is a genuinely undocumented code, not a naming variant. **Read `src/prompt/openai.ts` around line 864 yourself and confirm the exact code string, its HTTP status, and what it actually means** — do not copy the claim above.
2. **`unsupported_content_part`** — emitted at `src/prompt/openai.ts:921` with HTTP 400. It IS documented, but at `docs/AGENT_INTEGRATION.md:143`, in a table whose row shape would not match the README regex. So it is documented for humans but invisible to the gate.

YOUR TASK:
1. Read `src/prompt/openai.ts` around both emission sites and establish, from the SOURCE, the exact code strings, their HTTP statuses, and their real meanings. Quote the source lines in your report.
2. Read `README.md`'s existing error table (around lines 395-412) and match its EXACT column shape, ordering convention, and prose style. Add the missing rows for the codes that genuinely lack a README row. The rows must be TRUE — describe what the code actually does, read from the source, not invented.
3. For `unsupported_content_part`: decide honestly whether the right fix is (a) add a README row so the gate can see it, or (b) something else. The gate's blindness to `docs/` is a real coverage hole the prior agent reported — but closing that hole means editing `test/error-contract.test.ts`, which is NOT your file. So: add the README row (the minimal fix that makes the gate green and is correct on its own merits), and REPORT the coverage hole with a precise recommendation rather than fixing it.
4. Re-run the gate: `timeout -k 5 280 npx tsx --test test/error-contract.test.ts` → must be exit 0. Report exact pass/fail counts. It is expected to have 4 sub-tests once the precondition is satisfied.
5. Run `timeout -k 5 200 npx tsx --test test/doc-numbers-truth.test.ts` and report — a README edit can break the README count/fact gates, and you must know whether yours did.
6. `timeout -k 5 180 npx tsc --noEmit` and report.

BOUNDS:
- ONLY modify `README.md`.
- Read anything; write only `README.md`.
- Do NOT edit any `test/**` file, `src/**`, `docs/**`, `AGENTS.md`, `package.json`, or anything under `scripts/` or `capabilities/`. If you find rot in `docs/AGENT_INTEGRATION.md` or elsewhere, REPORT it with file:line, do not fix it.

REPORT (terse, this exact shape):
- THE SOURCE EVIDENCE: for each of the two codes, the exact emission site (file:line), the code string, the HTTP status, and what it means in one line — quoted from the source, not from this brief
- THE EXACT README ROWS you added (paste them)
- GREEN PROOF: command + counts for error-contract
- doc-numbers-truth: command + counts
- tsc --noEmit result
- THE COVERAGE HOLE you did NOT fix (the gate cannot see `docs/`), with your precise recommendation
- ANY OTHER ROT you noticed in README.md's error documentation and did not fix
- HONESTY NOTE: anything unverified
Do not claim anything you did not run. A row that overstates what a code does is worse than a missing row.
