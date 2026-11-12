READ-ONLY verification task in the TypeScript repo /home/me/Documents/projects/ui2api. Repo root: /home/me/Documents/projects/ui2api.

CHILD LEVEL: L2. You owe ONE thing: a short confirmation report. Do NOT edit any file, do NOT commit, do NOT spawn agents.

LENS: REGRESSION CHECK on recently-closed work. A large wave of fixes was just closed. Your job is to
confirm each one ACTUALLY holds right now, by running the gates and re-testing the mutation where it
is cheap. Do NOT re-open, re-litigate or rewrite anything — report only.

Verify each of these, with the real exit code for each:
1. ACTIVE-WAVE item #1 — test/session-store.test.ts and test/prompt.test.ts use guardBrowser. Run BOTH
   files normally (expect green), then force an unlaunchable browser
   (UI2API_CHROME_PATH=/nonexistent/chrome UI2API_ATTACH_PORT=1) and confirm the run reports
   "skipped 0" and a NAMED verdict rather than a silent skip or a mystery failure.
2. ACTIVE-WAVE item #2 — the no-answer matcher is DERIVED. Confirm src/prompt/verification-class.ts
   imports NO_ANSWER_REFUSAL_RE from ./error-redaction.js and holds no hand-typed pattern of its own;
   confirm the clause literal appears in exactly ONE file under src/ (grep it and count).
3. ACTIVE-WAVE item #3 — src/capabilities/araprat.ts has no private login-gated builder; its posting
   caps call loginGatedResult (from ./gated.js).
4. ACTIVE-WAVE item #5 — scripts/ci/verify-commit-map.sh exists, is wired as scripts.check:commit-map
   in package.json, and behaves: good synthetic map exits 0, header flipped to "new old" exits
   NON-ZERO with a named reason, a row missing its second field exits NON-ZERO.
5. GOAL 238 — inside cmdHubPublish, assertSafePackageSegment("host", host) appears BEFORE the first
   resolve()/buildPackage( call, searching the CODE with comments stripped (the raw source contains
   those tokens inside the explanatory comment, which is exactly what tripped an earlier version of
   this gate).
6. The two body caps: ACP_MAX_BODY_BYTES in src/agent/acp.ts and HUB_MAX_BODY_BYTES in src/hub/api.ts
   both exist, are enforced, and a body over the cap is refused with 413 payload_too_large and is never
   parsed.

Then run the two meta-gates and report: `npm run check:verbatim` and `npm run check:verbatim:goals`.

Also report: does `scripts["test:unit"]` still begin with a runner prefix (node/npx/tsx)? How many test
files does it name, and does that equal the number of test/*.test.ts files on disk (excluding none)?
Is any test/*.test.ts file NOT named by it?

BOUND every command: `timeout -k 5 <secs> ...`. Use TMPDIR=/home/me/.cache/orch/tmp if you see ENOSPC.
A hang is a named failure (exit 124) — report it, never wait on it.

OUTPUT: a compact table of the 6 items with PASS/FAIL and the real exit code, the two check:verbatim
results, the runner-prefix answer, the file-count comparison, and anything that has REGRESSED since it
was closed. Max 300 words.
