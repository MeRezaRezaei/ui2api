You are an L2 agent. Do EXACTLY the narrow task below: diagnose why a CI test file hangs, and make it terminate. Do not re-plan the project's architecture, do not spawn subagents, do not widen scope beyond this file and the diagnosis.

REPO: /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx)

CHILD LEVEL: L2. You do this one thing, then report.

THE OPERATING DOCTRINE — non-negotiable:
- Every command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure you report, never a silent retry.
- Never ask a question whose answer is in the code — find it and print it.
- Do NOT run the full `npm run test:unit` or `npm test`.
- Do NOT `git commit`, `git push`, `git add`, or any broad `git checkout`/`git stash`. The tree is shared with in-flight work.
- Another agent is concurrently editing `src/prompt/http.ts` and `src/prompt/pool.ts`. Do NOT touch those.

=== THE SYMPTOM, MEASURED ===

GitLab CI pipeline 551, job `verify` (id 1495), on commit `4ef0dfd`: the `build` job succeeded, then `verify` produced its last log line at **17:33:44Z** and has emitted NOTHING for 23+ minutes. The suite runs `node --import tsx --test-concurrency=4 --test-timeout=120000 --test <150 files>`.

A per-test timeout of 120s means a HANG THAT `--test-timeout` CANNOT KILL is in play: node's test timeout fails a test callback but does NOT abort work the callback started, and the process then waits for the event loop to drain. Pending network sockets keep that loop alive.

THE PRIME SUSPECT — `test/prod-live-chat-surface-probe.test.ts` (this file was just modified in this session, so it is in scope):
- Line ~303: `const LIVE = process.env.UI2API_PROBE_NO_LIVE !== "1";` and `liveTest()` registers tests only when LIVE. **Default is LIVE** — nothing in `package.json`'s `test:unit` or in CI sets `UI2API_PROBE_NO_LIVE=1`.
- Line ~70: `REQUEST_TIMEOUT_MS = Number(process.env.UI2API_PROD_PROBE_TIMEOUT_MS ?? 300_000)` — **300 seconds per model**.
- Line ~72: `MAX_IDS = Number(process.env.UI2API_PROD_PROBE_MAX_IDS ?? 24)` — 24 models.
- Line ~335-351: a NEWLY ADDED memoized sweep:
```ts
let sweepCache: Promise<ProbeOutcome[]> | undefined;
async function sweep(): Promise<ProbeOutcome[]> {
  sweepCache ??= (async () => {
    const { body } = await getJson("/v1/models");
    ...
    for (const id of probe) { const r = await probeId(id); results.push(r); ... }
    return results;
  })();
  return sweepCache;
}
```
- SIX live tests call `await sweep()` (or reachability checks). The sweep is SERIAL over up to 24 ids at up to 300s each — **up to 2 hours** in the worst case, unbounded by `--test-timeout` because the timeout fires on the test callback while the in-flight `fetch` keeps running and its socket keeps the event loop alive.

YOUR TASK:
1. **REPRODUCE IT LOCALLY, cheaply.** Do NOT run it against the live daemon on this box (that is the slow path). Instead reproduce the CI condition: point it at a dead port so every request fails fast, and bound the whole thing:
   `timeout -k 5 100 env UI2API_PROMPTD_BASE=http://127.0.0.1:9 npx tsx --test test/prod-live-chat-surface-probe.test.ts`
   Report whether it terminates and how long it took. Then reproduce the WORSE shape — a port that ACCEPTS but never responds (e.g. `nc -l 9799` or a tiny node server that accepts and never replies) — because "refused fast" and "hangs forever" are different bugs and the CI runner's behaviour is the second:
   `timeout -k 5 100 env UI2API_PROMPTD_BASE=http://127.0.0.1:<port> npx tsx --test test/prod-live-chat-surface-probe.test.ts`
   Report both, with timings. Use a small `timeout -k 5` and report exit 124 honestly as a HANG.
2. **DIAGNOSE PRECISELY.** Which of these is the mechanism, with evidence from the run: (a) the 24×300s serial sweep exceeding any sane budget; (b) the memoized `sweepCache` handing a PENDING promise to every subsequent test, so each one independently waits the full timeout — 6 tests × 120s = 12 minutes of near-silence, which matches the observed silence; (c) undici/fetch sockets keeping the event loop alive past the test timeout. State which, and say why the others are ruled out. Quote the timings.
3. **MAKE IT TERMINATE, in a way that is honest rather than silent.** Requirements:
   - A test that needs a live daemon must not be able to hang CI for hours. The repo already has a convention for this — the file's own `LIVE` gate — so extend that convention rather than inventing a new mechanism.
   - The file is in `test:unit` and will run on a CI runner with NO daemon. Decide and justify: either (i) the live half self-skips when the service is unreachable within a short bounded probe (a skip is honest ONLY if it is reported as a skip, never as a pass), or (ii) `test:unit` sets `UI2API_PROBE_NO_LIVE=1` and the live half runs only where a daemon is deliberately present. **Whichever you choose, the anti-vacuity rule holds: a run that collected NOTHING must never report a clean pass.** Read `test/doc-allow-list-liveness.test.ts` and `test/prod-live-chat-surface.test.ts` for the repo's existing idiom on this and follow it.
   - ALSO BOUND THE SWEEP ITSELF so even a live run cannot take hours: the per-id budget and the total budget must be derived, not typed, and the memoized cache must not hand a pending promise to the next test (either settle it, or do not memoize a pending promise). State which and why.
   - If you change the gate's behaviour, the change must be visible: report exactly which test names now SKIP in a no-daemon environment, and prove the file still FAILS (not skips) when the service is reachable but every model refuses — i.e. a nothing-answered run against a LIVE service must still be RED. That is the whole point of the GOAL 156 change and you must not silently weaken it.
4. **VERIFY**: re-run the dead-port and black-hole-port reproductions and report the timings AFTER the fix. `timeout -k 5 180 npx tsx --test test/doc-numbers-truth.test.ts` must stay green (this gate pins the `test:unit` file list — if you changed `package.json`, this is the gate that tells you). `timeout -k 5 180 npx tsc --noEmit` and `timeout -k 5 240 npm run typecheck`.

BOUNDS:
- ONLY modify `test/prod-live-chat-surface-probe.test.ts`, and `package.json` ONLY if you choose option (ii) (and then `test/doc-numbers-truth.test.ts` is the gate to re-check).
- Do NOT modify any other `test/**` file, any `src/**` file, `README.md`, `AGENTS.md`, `docs/**`, `capabilities/**`, or `.brain/**`.
- If the honest fix belongs somewhere you do not own, make the fix you CAN own and report the rest with file:line.

REPORT (terse, this exact shape):
- REPRODUCTION: both runs (dead port, black-hole port) with exact commands, wall times, and exit codes — state exit 124 as a HANG, do not describe it as a pass
- THE MECHANISM: which of (a)/(b)/(c) is the cause, with the evidence, and why the others are ruled out
- THE FIX: what you changed, and why you chose your approach over the alternative
- THE ANTI-VACUITY PROOF: which tests SKIP with no daemon, and the proof that a live-but-nothing-answered run is still RED
- AFTER timings for both reproductions
- doc-numbers-truth, tsc --noEmit, npm run typecheck results
- ANYTHING you found that belongs in a file you do not own (file:line + exact change needed)
- HONESTY NOTE: what you could not verify
Do not claim anything you did not run.
