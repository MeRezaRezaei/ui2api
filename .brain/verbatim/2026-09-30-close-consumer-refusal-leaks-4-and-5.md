You are an L1 goal-agent in /home/me/Documents/projects/ui2api. You own EXACTLY ONE goal (GOAL 162) end to end. Do NOT expand into a neighbour's goal, do NOT re-plan the goal, do NOT spawn subagents. Read only what you need and edit early — three earlier lanes at the parent goal died in their analysis phase before writing anything.

## THE GOAL (from .brain/verbatim-goals.md, ROUND N+111)

The two leaks GOAL 161 left OPEN, taken as one goal because both are a consumer-facing refusal that says more than it should. Each is currently pinned in-gate as STILL-TRUE, so the day you fix it the gate goes red and that red is your receipt.

**LEAK #4 — the roster.** The unknown-account refusal appends `available: [a, b, c]`: every other stored identity for that host, handed to a caller who asked about ONE account. A roster-free version is already written and exported as `consumerAccountRefusal()` in `src/prompt/consumer-surface.ts` but is NOT wired. Land it — swap the message in `src/prompt/http.ts` and update the three shape pins that hold the roster. Start by running `timeout -k 5 250 npx tsx --test test/probe-leak.test.ts` and reading the LEAK #4 test: it will tell you exactly which message is the offending one and which pins to move.

**LEAK #5 — the 503 pool prose.** The pool refusal echoes the pool's own queue vocabulary onto the wire. `test/pool-deadline.test.ts` pins those numbers in FOUR places and one of those pins states "saturation must name the numbers" AS ITS INTENT. So the pin and the leak are in DIRECT CONFLICT, and resolving it is a design question, not a bug fix: **is "busy 4, queued 2" operator telemetry or consumer contract?** Decide it, and write the decision down. The honest resolution is almost certainly that the CODE is the client contract — `pool_saturated` is what an agent branches on — and the NUMBERS are operator telemetry that belongs on `GET /status`, not in a 503 body. If you decide otherwise, say why, in writing, in your report and in the pin. Whoever reads this in six months must be able to see the reasoning, not just the outcome. Note the two live constraints: `src/generator/lang-php.ts`'s `codeFor()` classifies refusals by the message PREFIX, and `test/codefor-prose-table.test.ts` + `test/no-internal-error-echo.test.ts` pin that wording — all three must end up agreeing with whatever you decide.

**AND THE THIRD PART, which is the one that rots.** `consumerProse()` is a redaction TABLE, not a derived list: it can only shrink when someone remembers to update it. A table that can rot open is not a gate. Derive the leak classes from the CODE instead — a marker-comment convention, or a generated list — so a new `GOAL nn` / env-knob / internal-vocabulary phrase is caught by construction rather than by memory. Whatever you land, the LEAK #4 and #5 pins must STILL be present when you are done. A green gate that no longer fails on an open leak is the exact failure this project keeps paying for.

## THE ONE THING YOU MUST NOT DO

**Do not close either leak by deleting, renaming, skipping or weakening the pin.** A gate made to pass by removing what it watched is the defect the operator named when he said a red gate told him more than a green one. If a pin must change, it changes because the DESIGN changed, and the reason is written down where a future reader will find it.

## HONESTY CONSTRAINTS (binding)

- **NEVER WIDEN THE AUTH SURFACE.** Both fixes narrow what is SAID, never what is PERMITTED. An account you may not use is still refused by the same gate, still with the same status and code, still before any browser work. Fix the wording and the shape of the refusal, not the permission. If any change you make would let a caller reach an account they could not before, that is a regression, not a fix.
- **A refusal that names MORE than it should is still a leak. One that names LESS than it should is the silent-failure defect.** The middle is: name what the caller can act on, leak nothing else. For LEAK #4 that means: which account was wrong, that retrying will not help, and where to find valid ids — and NOT the other accounts' identities. For LEAK #5: the code, and whether waiting will help — and not the pool's internal counters.
- No cookie, token, absolute path, prompt text or answer text may appear in any response body, ever.
- If you cannot prove something, SAY SO. A named unproven beats a confident guess.

## SUCCESS CRITERIA

1. LEAK #4 closed and the roster is gone from every consumer-facing refusal, with the permission demonstrably unchanged.
2. LEAK #5 closed, and the design decision written down where a future reader will find it — not only in a commit message body.
3. The consumer-prose leak classes are DERIVED from the code, with a test that fails when a new internal phrase is introduced without the derivation knowing it.
4. Gates: `npx tsc --noEmit` 0, `npm run typecheck` 0, `npm run build` 0, `check:verbatim` + `check:verbatim:goals` OK, and every gate you touch green: probe-leak, pool-deadline, codefor-prose-table, no-internal-error-echo, pool-refusal-truth, consumer-abstraction-gate, error-redaction, registry, v1-surface-agreement, openai-surface.

## FILES

- You own: `src/prompt/consumer-surface.ts`, `src/prompt/http.ts`, `src/generator/lang-php.ts` (the `codeFor()` classification only — name what you change), `test/probe-leak.test.ts`, `test/pool-deadline.test.ts`, `test/codefor-prose-table.test.ts`, `test/no-internal-error-echo.test.ts`, `test/pool-refusal-truth.test.ts`, `test/consumer-abstraction-gate.test.ts`, and any NEW test file.
- You must NOT edit: `src/prompt/registry.ts`, `src/prompt/openai.ts`, `src/runtime/session-store.ts`, `src/prompt/error-redaction.ts`, `src/prompt/driver.ts`, `src/prompt/pool.ts`, `src/runtime/dom-primitives.ts`, `capabilities/**`, and the `.brain/verbatim-goals.md` index (the orchestrator owns it).
- If you add a NEW test file it MUST be wired into `scripts["test:unit"]` in package.json AND README's unit-test file count updated, or the GOAL 145 pin reports it unrun. Prefer extending existing files.
- Repo state: everything is committed at 3d920a1 and the working tree is clean. Do NOT `git add -A`, do NOT commit, do NOT `git checkout`/`git stash`/`git restore` anything you did not write. Leave your work in the tree and report the exact file list.

## CONTEXT YOU NEED

- The 2026-09-30 measurement record (`capabilities/model-verification.json`) says 4 of 22 addressable models answer: duckduckgo, gemini, v0, venice. 11 SIGN-OUT, 3 WALL-CHALLENGE, 4 COMPOSER-DRIFT. A withheld model keeps no `chat` key on /registry and gains `chatWithheld: {class, reason}`; `GET /v1/models/<id>` answers 404 `model_withheld` naming /registry as the route where it is still reachable. That "withdraw a promise in words, never silently" pattern is the precedent your refusals should follow.
- CI (GitLab, `GITLAB_HOST=gitlab.pubg-sell.ir glab`) is currently running on the last commit. It is NOT your lane and you must not wait on it. A pipeline id proves a job was created, not that it passed.
- The repo's own red-line: never fabricate a verification, a test pass, or a measurement.

## HARD RULES

- EVERY command gets a real timeout: `timeout -k 5 250 npx tsx --test test/<file>.test.ts`. Exit 124 is a NAMED FAILURE you report, never a silent retry loop.
- Run TARGETED test files, not `npm run test:unit`. CI is the full-suite lane.
- Read before editing. No wholesale rewrites. ADD NO COMMENTS unless the code cannot be read without one; where a comment explains an HONESTY/SECURITY rule, write prose that names the reason.

## DELIVER

1. Why the parked gate was parked — mechanical truth, not a guess. (Brief: 8 pass / 6 fail, 5 real leaks, 1 wrong oracle. Verify it.)
2. LEAK #4: the exact before/after refusal text, and the proof the permission is unchanged (status, code, and that it still precedes any browser work).
3. LEAK #5: the exact before/after, AND your design decision on telemetry-vs-contract, written in full — not a summary.
4. The consumer-prose derivation: where the classes now come from, and the test that fails when a new internal phrase appears without the derivation knowing it.
5. Proof both pins were present and RED before, and GREEN after — quoted runs.
6. Commands run and real output (`# pass`, `# fail`, tsc exit code).
7. Files changed.
8. What you could NOT prove, named plainly.
