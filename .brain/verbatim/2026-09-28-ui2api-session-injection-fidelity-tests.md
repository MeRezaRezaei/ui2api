You are an L2 narrow agent in /home/me/Documents/projects/ui2api. You write EXACTLY ONE new file: `test/session-injection-fidelity.test.ts`. Do NOT modify any other file. Do NOT `git add`/`git commit`. Do NOT write to `data/`. Do NOT restart services. Do NOT run the full test suite. Do NOT run `npx playwright install`.

## THE MEASURED BUG (facts, already proven — do not re-litigate, do not re-measure)
- Vault snapshot for `www.kimi.ai` is correct (5 cookies, 36 localStorage incl. `access_token`).
- The daemon answers `no answer appeared on kimi within 60000ms. This site requires sign-in` while the CLI works.
- The daemon drives the PERSISTENT Chrome attached over CDP (systemd unit sets `UI2API_ATTACH_PORT=9222` for `/opt/ui2api/dist/cli.js promptd`).
- `src/prompt/pool.ts:251` → `this.attach = Boolean(opts.attach || process.env.UI2API_ATTACH_PORT)` → true.
- `src/prompt/pool.ts:459` → `defaultContext: this.attach || realProfileOnly` → true.
- `src/prompt/driver.ts:184` → `usingDefaultContext = this.defaultContext && this.browser.contexts().length > 0` → true.
- `src/prompt/driver.ts:216` → `if (!usingDefaultContext) { … injectSnapshot … }` → **THE WHOLE SESSION-INJECTION BLOCK IS SKIPPED**, silently, with no log and no error. That is the root cause.
- Measured separately and PROVEN FINE (do not re-litigate): `addInitScript` DOES reach CDP-attached pages (marker landed in both the attached default context and a fresh attached context, and in a browser this process launched). `injectSnapshot` correctly replays cookies + localStorage + sessionStorage on a MATCHING origin. `https://www.kimi.ai` does NOT redirect cross-origin (single hop to `https://www.kimi.ai/`), so the origin gate matches.
- The one genuinely broken sub-layer: `storageReplayScript` (`src/runtime/session-store.ts:430-443`) gates on `if(location.origin!==ORIGIN)return;` — a mismatch is a **SILENT no-op**, no signal anywhere.

## WHAT TO WRITE
`test/session-injection-fidelity.test.ts`, matching repo conventions (read `test/attach-gate.test.ts` and `test/session-store.test.ts` first for style: `node:test`, `node:assert/strict`, file-header comment explaining the measured bug, hermetic/temp-dir discipline). It must assert the properties that would have CAUGHT this bug class, and it must NOT be vacuous.

Required coverage — organize as real top-level `test(...)` calls (the repo has a gate, `test/assertions-are-counted.test.ts`, that fails assertions hidden in `describe` bodies; never assert in a bare `describe` body):

1. **Live replay fidelity (the load-bearing test).** Using a real browser from `playwright` launched by this process with `executablePath: "/usr/bin/google-chrome"` and `args: ["--no-sandbox"]` (bundled Chromium is NOT installed on this box — do not rely on `chromium.launch()` defaults; and do NOT connect to 127.0.0.1:9222, the daemon's browser must not be touched by a unit test), create a context, call the real `injectSnapshot` from `src/runtime/session-store.ts` (import from `../src/runtime/session-store.js` — check how sibling tests import src modules), navigate to a harmless origin, and assert the replayed values are actually present. Cover cookies AND localStorage AND sessionStorage. Skip gracefully-but-LOUDLY if no chrome binary is resolvable — and make the skip itself a named, greppable signal, never a silent pass. Use `test: { skip: ... }` or an explicit named reason; state in a comment that it must not silently green.

2. **Anti-vacuity on the replay body.** A test that FAILS if the replay body is emptied or neutered. Concretely: build a deliberately EMPTY snapshot (`localStorage: []`, `sessionStorage: []`, `indexedDB: []`) and assert the replay lands NOTHING — proving the positive test above is actually detecting the replay and not merely observing values some other path set. Pair it with a source-level pin that `storageReplayScript` still contains the `localStorage.setItem` replay and the origin comparison, so a future edit that empties the body or deletes the gate fails LOUD without needing a browser.

3. **The origin gate.** Assert the gate is exact: replaying a snapshot whose `origin` differs from the real page origin populates NOTHING, and that this is a NAMED, DETECTABLE outcome — i.e. pin that the seam exposes the mismatch rather than swallowing it. Concretely, assert the current behavior precisely and pin the exact `location.origin!==ORIGIN` comparison in the generated script text so the gate cannot be removed silently. If you conclude the correct fix is to make the mismatch a named failure at the injection seam, write the test so it FAILS against today's silent-skip code and PASSES against a corrected `injectSnapshot` — and say so explicitly in a comment plus in your final report. (This is the one test that is EXPECTED TO BE RED today. That is intentional and must be reported, not hidden. Make it unmistakably labelled, e.g. a test named to say the mismatch is currently silent, and use `test.todo`/skip with the reason if that is the repo's honest convention — check how other tests in this repo express a known-failing expectation and follow it.)

4. **The real root cause, pinned statically.** Assert on source text that the injection block in `src/prompt/driver.ts` is NOT gated on `!usingDefaultContext` in a way that skips injection when a vault snapshot exists, i.e. a transcription pin that fails if the attach-mode skip is reintroduced. Use the same source-transcription style as `test/posture-gate-truth.test.ts` / `test/ci-contract-knob-cites.test.ts` (read one of them and copy the idiom for locating lines in a source file robustly — do NOT hardcode brittle line numbers; locate by a regex and report the line you found). Cover the full chain so the test names the whole failure: `pool.ts` reads `UI2API_ATTACH_PORT` into `attach`; `pool.ts` passes `defaultContext: this.attach || realProfileOnly`; `driver.ts` turns that into `usingDefaultContext`; and the injection block must not be reachable-only-when-`!usingDefaultContext`. Write the assertion so it is RED today if the skip exists — again label it as the intentionally-red root-cause pin.

5. **Kimi origin match.** Assert that the kimi profile url's origin (`https://www.kimi.ai`, from `capabilities/kimi/profile.json` and/or `src/profile/profile.ts`) is what the replay gate would compare against, and that no cross-origin redirect is baked into the profile — a cheap, hermetic, no-network check that documents the origin-match result (measured: `https://www.kimi.ai` → `https://www.kimi.ai/`, same origin, single hop).

## CONSTRAINTS
- `npm run typecheck` must stay at 0 errors. Run it bounded: `timeout -k 5 300 npm run typecheck`.
- Run ONLY your new test file, bounded: `timeout -k 5 300 node --import tsx --test test/session-injection-fidelity.test.ts`.
- Do NOT run `npm run test:unit` or the full suite.
- Every browser/network/subprocess call in your test must be timeout-bounded (`test/test-timeout-discipline.test.ts` enforces a discipline here — read it and comply). Bound the launch and the navigations.
- Close every browser/context/page you open; no leaked handles.

## REPORT BACK (be precise and terse)
- The file you created and its `tests` / `pass` / `fail` counts from the run.
- Which tests are intentionally RED today and the one-line reason each.
- The exact `test:unit` list in `package.json` that must gain this file (report it; DO NOT edit package.json).
- The minimal correct fix for each red, as `file:line` + the change + why it is correct.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
