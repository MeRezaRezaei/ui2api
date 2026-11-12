You are an L3 research lane in /home/me/Documents/projects/ui2api. ONE job: read-only research about the TEST SUITE and its gates. DO NOT EDIT ANY FILE. Report findings as text.

GOAL CONTEXT: `capabilities/model-verification.json` has 22 `records[]`; 11 of them have `class: "SIGN-OUT"`. I must add an ANTI-ROT GATE that fails if a row with `class === "SIGN-OUT"` is not covered by a runbook markdown document I am about to write into `docs/`. I must PREFER EXTENDING AN EXISTING `test/*.test.ts` over adding a new file.

Report, with file:line and literal content:

1. Which test file(s) already validate `capabilities/model-verification.json`? Search `test/` for `model-verification`, `verification-class`, `SIGN-OUT`, `records`, `classVocabularyGap`, `classPrecondition`, `unmeasuredAfterMeasuredResponse`. Name the file(s) and describe the structure of the assertions already there (how they load the JSON, what they iterate, helper functions used, import style).

2. Show me the FULL listing (or the structurally complete first ~120 lines plus any helper section) of the single best existing test file to extend. I need to see: import style (node:test? assert? tsx?), how it resolves the repo root / file path, and whether it uses top-level `test(...)` calls or assertions inside `describe(...)` bodies (I have been told assertions must be inside a real top-level `test(...)` so they get counted).

3. `package.json` — show the `scripts` block VERBATIM, especially `test:unit`. Does it enumerate test files explicitly by path (a long list) or glob them? I need to know exactly whether adding a NEW test file would require a package.json edit. Quote the exact line(s).

4. Is there any existing test that reads files under `docs/`? Search `test/` for `docs/`, `readFileSync`, `readFile(`. List which test files read docs and how they resolve the path. Also check `scripts/verify-verbatim-index.mjs` and any `scripts/ci/` gates that validate docs, and whether CI (`.github/workflows/ci.yml`, `.gitlab-ci.yml`) runs anything that validates `docs/*.md` — report the exact job/step names only, do not suggest editing them.

5. Report the repo's existing docs conventions by listing `docs/*.md` with, for each, the first 15 lines (title + any front-matter) so I can match the house style. Pay special attention to `docs/UNLOCK.md` and `docs/ONBOARDING.md` since mine is an operator runbook.

6. Show the current count style: run `timeout -k 5 300 npm run test:unit 2>&1 | tail -30` and report the exact `# tests` / `# suites` / `# pass` / `# fail` lines it prints, and the EXIT code. This is a real measurement I need to quote. If it exceeds 300s it will be killed — report exit 124 as a named failure rather than retrying.

CONSTRAINTS:
- NEVER print secret material (no cookie values/tokens/session JSON).
- Every command bounded `timeout -k 5 <secs>`.
- Read-only. Do NOT edit/write/create files. Do NOT run `git add/commit/push/checkout/stash`. Do NOT edit package.json or CI files — I only need to know what they contain.

DELIVER: numbered findings 1-6 with citations and literal quotes, plus the real test:unit measurement and exit code.
