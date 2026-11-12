You are an L1 goal-agent in /home/me/Documents/projects/ui2api. You own EXACTLY ONE goal (GOAL 163) end to end. Do NOT expand into a neighbour's goal, do NOT re-plan the goal, do NOT spawn subagents. Read only what you need and act early.

## THE GOAL (from .brain/verbatim-goals.md, ROUND N+112)

GOAL 163: the two "200 with the wrong string" models have never been re-measured — the fix is hermetically proven and the service has never run it.

GOAL 160 shipped `judgeAnswerShape()` in `src/runtime/dom-primitives.ts`: the readback seam now REFUSES a declared non-answer region (`capability.nonAnswerSelectors`) with `doneReason: "non-answer"` instead of serving it. `test/readback-freshness.test.ts` is 7/7 and pins the RED that motivated it. But **the deployed daemon is still build `bdee4ac`, and the fix landed at `20d4154`+.** So every live measurement of `v0` and `venice` to date is a measurement of code that no longer exists — the same defect GOAL 157 was written about, one goal down.

## WHAT IT TAKES

1. **Deploy the current tree to the running service.** The project's own lane is: push to `gitlab` (`GITLAB_HOST=gitlab.pubg-sell.ir`, `git push gitlab HEAD:main`), CI builds and deploys to `/opt/ui2api`. HEAD is already pushed at `73fc38e`; CI is running. WAIT for the pipeline to reach `success` and the `deploy` job to finish — use `GITLAB_HOST=gitlab.pubg-sell.ir timeout -k 5 60 glab api "projects/5/pipelines?ref=main&per_page=1"` and the jobs endpoint. A pipeline id proves a job was CREATED, not that it passed; only a `success` status on the `deploy` job is evidence. **This waiting is the one part of this goal that is legitimately blocking — it is a deploy, and the whole point of the goal is to measure the DEPLOYED service. Everything else you do, do in bounded steps.**
2. **Confirm the running binary is actually the new one** before measuring anything: `GET /health` -> `liveness.build.commit` must be the new HEAD, and `grep -c "non-answer" /opt/ui2api/dist/runtime/dom-primitives.js` must be > 0. **If the stamp is not the new commit, STOP and report that — do not measure the old binary and call it a result.** This check is the whole lesson of GOAL 157.
3. **Re-sweep ONLY `v0` and `venice`** — serially, one at a time, never concurrent. Before each request, poll `GET /status` until `busy == 0 && queued == 0` (bounded, re-check; never fire into a busy pool). The existing harness is `scripts/audit/measure-models.mjs`; a prior sweep's serial driver pattern is described in `scripts/audit/model-answers-audit-2026-09-30.md` §2. Prompt each site with the same exact-token probe the earlier sweep used, so the results are comparable.
4. **Probe `duckduckgo` FIRST and LAST as the control** — it answered 200 at both ends of the last sweep, which is what proved that service was alive throughout and made every non-answer attributable to the model rather than to the daemon. Without that bracket, your two measurements cannot be attributed. This is not optional.
5. **Rewrite `capabilities/model-verification.json` from THAT measurement** — not from the code change. The record is a dated artefact and it is written from measurement only.

## THE THREE ACCEPTABLE OUTCOMES — all are acceptable, and all must be reported

(a) **Both now return a real answer.** The record upgrades, honestly, and GOAL 160's outstanding live confirmation is discharged.
(b) **Both now return the NAMED `non-answer` refusal.** The gate works and the sites genuinely do not answer — which is a DIFFERENT and BETTER finding than "silently wrong", and it must be reported as such, not as a failure.
(c) **Either still returns 200 with wrong text.** The gate has a hole. The honest response is to SAY SO and find it — **not to widen the selectors until the string matches.** Outcome (c) is the one that matters most, and it must not be pre-empted by a profile edit made to make the test pass.

## HONESTY CONSTRAINTS (binding)

- **The profile's `nonAnswerSelectors` were derived from the FAILURE, not from a fresh DOM capture — your sweep is the first real look at either site's DOM.** If a selector does not match, that is INFORMATION, not an obstacle. Report what the page actually showed. Do not paper over a mismatch.
- The sweep is a DATED RECORD, never a CI test. A browser round trip per model would be flaky forever.
- **Never fabricate a round trip.** If a request times out, report the timeout with its numbers. If you cannot measure something, say so plainly.
- The operator's standing rule: a challenge on a real logged-in account is the one failure this project cannot undo. **Serial only. Two models. No retries beyond one. No concurrency. If the pool is busy, wait bounded and re-check.**
- If the deploy is not possible or the stamp does not move, that is a NAMED OUTCOME to report, not a reason to measure the old binary anyway.

## FILES

- You own: `capabilities/model-verification.json`, `scripts/audit/model-answers-audit-2026-09-30.md` (append a new dated section, or add a new dated audit file the way the previous sweep did — the prior audit must be KEPT and marked superseded, never deleted; the contrast between the two is itself evidence), and any profile fix ONLY if outcome (c) requires one — and if you make one, it must be a DIAGNOSED fix with the cause written down, not a widened selector chosen because it made the string match.
- You must NOT edit: `src/**` (the gate shipped and is pinned; changing it to pass your measurement is the exact failure this goal exists to catch), `test/readback-freshness.test.ts`, `test/probe-leak.test.ts`, `test/model-verification-consistent.test.ts`, `src/prompt/verification-class.ts`, and `.brain/verbatim-goals.md` (the orchestrator owns the index). If you believe a gate is WRONG, REPORT it — do not edit it.
- `capabilities/v0/profile.json` and `capabilities/venice/profile.json` are off-limits unless outcome (c) occurs, and then only for the diagnosed cause.
- Repo state: everything is committed at `73fc38e`, tree clean. Do NOT `git add -A`, do NOT commit — leave your work in the tree and report the exact file list. (The orchestrator commits; the deploy is driven by the already-pushed HEAD.)

## RULES
- EVERY command gets a real timeout sized to what it really does. A CI pipeline is minutes: `timeout -k 10 900 glab api ...` or a short poll loop with real sleeps, never an open-ended wait. Exit 124 is a NAMED FAILURE you report.
- Never fabricate a verification, a test pass, or a measurement.

## DELIVER
1. The deploy evidence: the pipeline id, the `deploy` job status, and the `liveness.build.commit` + `grep -c "non-answer"` output proving the running binary is the new one. If this failed, lead with that.
2. Per model (`v0`, `venice`): the exact request, the HTTP status, the measured ms, the pool state at request time, and the response body or its first 200 chars.
3. The `duckduckgo` control, first and last, with the same fields.
4. WHICH OF THE THREE OUTCOMES it was, stated plainly, per model.
5. The record rewrite: the exact new `class` / `measuredAt` / `evidence` per model, and the `daemonCommit` — read from the service, never typed.
6. Anything you could NOT measure, named plainly.
