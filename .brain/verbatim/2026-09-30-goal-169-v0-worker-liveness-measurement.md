You are an L1 goal-agent in /home/me/Documents/projects/ui2api. You own EXACTLY ONE goal (GOAL 169) end to end. Do NOT expand into a neighbour's goal, do NOT spawn subagents. This is a SMALL, PRECISE investigation-and-fix — read only what you need, and form your hypothesis early.

## THE GOAL (from .brain/verbatim-goals.md, ROUND N+112)

GOAL 169: **v0's DOM was never captured, and a worker reporting itself `"health":"live"` with no page behind it is a real finding, not a capture failure.**

Reality, MEASURED during a live v0 request on 2026-09-30: `/status` reported the v0 worker `"health":"live"` while CDP on `127.0.0.1:9222` listed **17 targets and none on v0.app**; a 6s poller running concurrently with that live request captured **zero** snapshots. The driver's own `/v1/chat/completions` returned a named 502 (`v0 did not return an answer within 90000ms`). **So the pool reported a healthy worker driving a page that does not exist.**

This is the GOAL 157 defect one layer down. GOAL 157's whole lesson was that a check can measure a repo-shaped proxy while the property is the RUNNING SERVICE. Here the check reports `live` for a worker that is holding nothing at all.

## THE CENTRAL QUESTION — answer it before changing anything

**What does `"live"` actually MEASURE?** Find where the pool derives worker health and establish which of these it is:

(a) the CDP/page target is **connected** — in which case a page that has VANISHED is a real state the health check should see and currently does not;
(b) the driver object **has not been closed** — in which case `live` is measuring the wrong thing entirely and is a fiction dressed as a health signal;
(c) something else, possibly a cached/stale value that is never recomputed.

**Establish this by reading the code, and prove it with a hermetic pin, not by assertion.** A pin must be able to go RED — if you write a test that only confirms today's behaviour, it proves nothing.

## YOUR JOB

1. **State the meaning of `live` in ONE sentence**, and make that sentence TRUE. Two legitimate resolutions, and you pick the honest one:
   - **Narrow the claim**: if `live` can only ever mean "connected", then that is what the payload and the docs must say, and any stronger implication must be removed. A liveness field whose NAME overstates what it proves is the same defect as a status region read as an answer — and this repo has just spent a goal on that exact class.
   - **Strengthen the check**: if a worker whose page is gone can be detected, it must NOT be reported live.
   **Do not do both in a way that makes the check louder without making it more true.** A stricter-sounding check that still measures a proxy is worse than a modest one that says exactly what it proves.
2. **The hermetic pin**: a worker whose CDP target is ABSENT, with the assertion that the reported health is not `live` (or that `live`'s documented narrower meaning is met). It must go RED against the current code — quote the failing run before your fix and the passing run after.
3. **Check whether anything CONSUMES the field**, and what depends on it being strong. `GET /status`, `GET /health` (`stuckness`, `livenessBlock`), `chatSurfaceStatus`, any gate, the daemon-posture surface. If a consumer reads `live` as "this worker is doing useful work", then narrowing the claim is not enough — the consumers need to be told too, and any consumer that would now be misled is part of this goal.
4. **Do not regress the GOAL 156/157 work.** A legitimately busy pool at 100% is a normal state and must not flap; a wedged worker past the watchdog must still be caught. Say explicitly that your change does not alter either behaviour, and prove it with the existing gates.

## HONESTY CONSTRAINTS (binding)

- **Do not fix this by making the check louder.** "live" being wrong is a measurement defect; reporting more detail is not a fix unless the detail is what makes the claim true.
- **Never fabricate a verification or a measurement.** Everything you claim must come from a command you ran and quoted.
- If the honest answer is "(b) it only ever meant not-closed", then that is the finding and you say so — even though it means the field is misnamed rather than the check being weak. **A misnamed field corrected honestly is a better outcome than a field made to sound stronger.**
- If you cannot establish the answer, say so plainly and leave the code alone. A named unknown beats a confident guess, and this goal is a measurement goal.

## FILES

- You own: wherever the worker health / `live` value is produced and reported (`src/prompt/pool.ts`, `src/prompt/http.ts`'s `/status` and `/health` handlers, and any posture/liveness module they call), the new or extended test file, and any doc whose text describes what `live` means (`docs/*.md`, `AGENTS.md` only if it makes a claim about liveness).
- You must NOT edit: `src/prompt/registry.ts`, `src/prompt/openai.ts`, `src/prompt/verification-class.ts`, `src/prompt/error-redaction.ts`, `src/prompt/consumer-surface.ts`, `src/runtime/dom-primitives.ts`, `src/prompt/driver.ts`, `src/profile/profile.ts`, `capabilities/**`, `test/pool-refusal-truth.test.ts`, `test/pool-deadline.test.ts`, `test/build-identity-and-health-stuckness.test.ts` (these pin the GOAL 156/157 behaviour you must not regress — READ them, and if one of them is what blocks an honest fix, REPORT it rather than editing it), and `.brain/**` (the orchestrator owns the goals index).
- If you add a NEW test file it MUST be wired into `scripts["test:unit"]` in package.json AND README's unit-test file count updated, or the GOAL 145 pin reports it unrun. Prefer extending an existing pool/status test.
- Do NOT `git add -A`, do NOT commit — leave work in the tree and report the exact file list.
- The live service is at 127.0.0.1:9797 and the Chrome CDP endpoint at 127.0.0.1:9222. You MAY make a SMALL number of bounded READ-ONLY observations (`/status`, `/health`, and a plain `GET http://127.0.0.1:9222/json/list`) to see the current shape. **Do NOT drive a real site, do NOT restart the daemon, do NOT kill workers, do NOT touch `/opt/ui2api`, `data/` or the vault.** A challenge on a real logged-in account is the one failure this project cannot undo.
- `npm run test:unit` on this box has pre-existing EACCES failures (`data/browser/headless-test` is mode 0700 owned by `ui2api`, the suite runs as `me`). Environmental. Run targeted files.
- Repo state: committed at `5b1a3ac`, tree clean.

## RULES
- EVERY command gets a real timeout: `timeout -k 5 200 npx tsx --test test/<file>.test.ts`. Exit 124 is a NAMED FAILURE you report.
- Read before editing. ADD NO COMMENTS unless the code cannot be read without one; where a comment explains a HONESTY rule, write prose that names the reason.
- Never fabricate a verification, a test pass, or a measurement.

## DELIVER
1. The one-sentence meaning of `live` **as the code currently implements it**, quoted from the source — and whether that is (a) connected, (b) not-closed, or (c) something else.
2. Which consumers read it, and what each one would now be misled about.
3. What you changed and why it is the HONEST resolution (narrow the claim, or strengthen the check — not both for the sake of it).
4. The RED-then-GREEN pin, quoted: a worker with no CDP target, before and after.
5. Explicit proof you did NOT regress the GOAL 156 watchdog or the GOAL 157 stuckness/build-stamp behaviour, with the gates you ran.
6. Commands run and real output (`# pass`, `# fail`).
7. Files changed.
8. What you could NOT prove, named plainly.
