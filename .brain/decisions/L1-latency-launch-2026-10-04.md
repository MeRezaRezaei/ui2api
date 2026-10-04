# L1 latency lane (launch/attach/inject) — verdict: DECLINE

Date: 2026-10-04. Lane: `src/runtime/browser.ts`, `src/runtime/session-store.ts`.

## Measured (real timed runs, live daemon pid 1895 / 127.0.0.1:9222, Chrome 152.0.7977.82)

| operation | median ms | min | max | reps |
|---|---|---|---|---|
| connectOverCDP alone | 40.0 | 34.2 | 146.2 | 10 |
| throwaway newPage()+close() probe | 194.0 | 160.3 | 232.0 | 10 |
| full connectExistingChrome(9222) | 349.0 | 253.4 | 701.4 | 10 |
| browser.newContext() | 13.1 | 9.5 | 15.0 | 10 |
| page.goto about:blank (fresh ctx+page) | 262.5 | 219.0 | 331.8 | 10 |
| cold spawnChromeAndConnect({}) | 263.6 | 262.6 | 562.2 | 2 |
| injectSnapshot (real kimi vault snap) | 18.4 | 11.1 | 56.2 | 10 |
| - addCookies alone | 10.1 | 8.6 | 22.0 | 10 |
| - addInitScript alone | 27.1 | 8.8 | 56.2 | 10 |

Payload: 5 cookies, 36 localStorage keys, replay script 6852 bytes. Verdict
`outcome: "accepted"`. No cookie values read or printed. Zero orphan Chrome
processes left behind (spawns closed; verified by process count before/after).

## Findings that decide it

1. **A live daemon IS running on this box** — pid 1895, port 9222, up since
   Oct 01, owned by OS user `ui2api`. `chrome status` ADOPTS it and spawns
   nothing. The "no daemon running" headline is FALSE. Startup is already paid
   once, not per request.

2. The 194ms throwaway-tab probe in `connectExistingChrome` (`browser.ts:388`)
   is 56% of a 349ms attach — but attach happens **once per pool lifetime**
   (`pool.ts:566`), not per request. Amortised over a pool's life it is noise.
   It is also the liveness probe proving target creation works. Removing it
   trades a real check for a non-per-request 200ms. DECLINED.

3. **The obvious win is ALREADY IMPLEMENTED and IS the pool's stated design.**
   `pool.ts:974`: "ONE REQUEST PER TAB: the slot is closed when the work is
   done", and "a slot is a CAPACITY, not a cache ... The TAB is per-request:
   opened, used, closed." The measured cost (one navigation per request) is
   documented as deliberate: "the price for 'the next request starts from a
   state this code actually understands.'" Reuse was banned by operator
   requirement after a reused page shipped a prior conversation's answer
   ("Weather in Paris") to an unrelated request.

4. **In attach mode injection is ALREADY SKIPPED.** `pool.ts:889`
   `defaultContext: this.attach || realProfileOnly` -> `driver.ts:298`
   `usingDefaultContext` -> `driver.ts:304` reuses `contexts()[0]` ->
   `driver.ts:330` gates the whole snapshot-load + `injectSnapshot` block behind
   `if (!usingDefaultContext)`. The daemon's Chrome already holds the session,
   so replay is redundant. Injection is 18ms and is not a per-request cost on
   the supported posture.

## Alternatives considered

- Remove the `newPage()`+`close()` probe: ~200ms once per pool lifetime, and it
  is a real liveness check. Rejected — a gate traded for noise.
- Reuse contexts across requests (skip `newContext`, 13ms): already done in
  attach mode; extending it to the non-attach path would reintroduce the
  stale-echo class.
- Cache the `InjectionVerdict` / skip re-injection: moot, injection is not paid
  per request in attach mode.

## What would make this wrong

Evidence that attach happens **per request** rather than per pool lifetime
(which would make 349ms a per-request cost), or that the probe is load-bearing
beyond target creation.

## Brief corrections (verified in source, not taken on faith)

- **"11 mutations" for `test/chrome-owner-launch-refusal.test.ts` is FALSE.**
  That file declares ZERO mutations (its only hits are prose at `:213`/`:216`);
  it is a behaviour + source-scan gate with 7 `t()` cases. `rg -i "11
  mutation"` returns 0 hits repo-wide. Real mutation counts elsewhere:
  prod-rollback-rebuild 22, prod-deploy-rollback 10, openai-full-contract-truth
  5, injection-verdict 3, session-injection-fidelity 3.
- **Browser startup is NOT "seconds"** on this box: cold managed spawn measured
  263-562ms. The dominant per-request cost is the navigation, by design.