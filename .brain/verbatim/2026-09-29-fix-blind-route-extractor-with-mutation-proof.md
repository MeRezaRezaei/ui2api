You are a CHILD AGENT at LEVEL L2. You do EXACTLY the narrow task below. You must NOT re-plan, widen scope, or spawn subagents.

REPO: /home/me/Documents/projects/ui2api
BOUNDED COMMANDS ARE MANDATORY: wrap every command in `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED FAILURE you report, never a silent retry. Never run the full test suite. Never use `git add`/`commit`/`push`/`stash`/`checkout`.

GOAL: fix a measurably BLIND route extractor in exactly ONE file: `test/served-routes-truth.test.ts`. You may edit ONLY that file.

THE DEFECT (already diagnosed — verify it yourself, do not take it on faith):
That file contains a shared `servedRoutes` extractor that regex-scans `src/prompt/http.ts` and `src/prompt/openai.ts` for route dispatch shapes so the gate can compare "routes the source claims to serve" against "routes the daemon really serves". The extractor is measurably BLIND to 3 real route shapes, so it reads 12 routes where the daemon serves 15 — and the file's own gate stays GREEN, so nobody notices. The 3 blind shapes are:
  1. `req.url?.startsWith("/capability/")` — the OPTIONAL CHAIN (`?.`) defeats the extractor's regex, which expects `req.url.startsWith(`.
  2. `path === "/v1/models"` in `src/prompt/openai.ts` — the extractor only matches the identifiers `url` and `pathname`, so a local variable named `path` is invisible to it.
  3. (a third instance of one of the above classes — find it yourself.)

REQUIRED FIX (the operator specified the exact repair, apply it):
  a. Add `(?:\?\.)?` before `\.startsWith` in the extractor so an optional chain matches.
  b. Include `path` in the identifier alternation alongside `url` and `pathname`.
Then make any OTHER minimal regex adjustment needed so the count reaches the real number.

METHOD — this is the important part:
  1. READ `test/served-routes-truth.test.ts` fully and understand what the gate asserts and how `servedRoutes` works.
  2. Establish the GROUND TRUTH independently: enumerate the routes the daemon REALLY serves by reading the dispatch code in `src/prompt/http.ts` and `src/prompt/openai.ts` (and any other file the extractor scans). Do not assume the number 15 is right — MEASURE it and report the real number.
  3. Apply the fix.
  4. PROVE IT WITH A MUTATION, which is the only acceptable proof here. The whole point of this fix is that the gate was silently green while blind. So demonstrate: (i) run the file, it passes, and the extractor now reads the correct number; (ii) MUTATE something real to prove the gate is no longer blind — e.g. temporarily rename a real route string in the dispatch code (or otherwise break one served route) and show the gate goes RED naming it, then REVERT the mutation completely and re-run to show green again. Report the exact RED output. A fix that cannot be shown to detect a break is not proven.
  5. Verify your revert is complete: `git status --short` must show ONLY `test/served-routes-truth.test.ts` modified and nothing else. Confirm and report this.

BOUNDS: edit only `test/served-routes-truth.test.ts`. Do NOT edit any `src/**` file permanently (a temporary mutation for the proof is allowed ONLY if you revert it and prove the revert with `git status --short`). Do NOT touch `package.json`, `AGENTS.md`, `docs/**`, `.brain/**`, or any other test file. Do NOT skip, delete, or disable a test to get green.

REPORT (terse, this shape):
- GROUND TRUTH: the real route count you measured, and the list, with file:line for each route.
- WHAT WAS BLIND: the 3 shapes, each with file:line, and why the old regex missed it.
- THE FIX: the exact regex/alternation changes you made.
- MUTATION PROOF: the exact command, the RED output naming the break, the revert, and the GREEN re-run.
- `git status --short` output proving only the one file changed.
- HONESTY NOTE: anything you could not verify.
Do not claim anything you did not run.
