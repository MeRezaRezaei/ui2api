You are CHILD LEVEL L1 owning ONE goal: author and prove the new test file /home/me/Documents/projects/ui2api/test/session-injection-fidelity.test.ts for the ui2api repo. Do not expand into any other goal, do not modify any existing file, do not re-decide the goal.

ENVIRONMENT: repo /home/me/Documents/projects/ui2api, TypeScript, node:test. Run a single test file with:
  cd /home/me/Documents/projects/ui2api && timeout -k 5 300 node --import tsx --test --test-timeout=120000 test/session-injection-fidelity.test.ts
ALWAYS wrap every shell command in `timeout -k 5 <secs>`. Never run the full suite, never `npm test`.

FILE OWNERSHIP (hard): you may CREATE only `test/session-injection-fidelity.test.ts` and any report under `scripts/audit/`. You MUST NOT modify `src/**` or any existing `test/**` file or `package.json`. If you find a fix is needed in src, REPORT `file:line` + the exact change in your final message instead of editing.

THE CODE UNDER TEST (read it first, do not change it):
- `src/runtime/session-store.ts:430-443` — `export function storageReplayScript(snap)` returns a self-contained `(()=>{const ORIGIN=...;if(location.origin!==ORIGIN)return; ...LS/SS/IDB replay... })()` string.
- `src/runtime/session-store.ts:448-464` — `export async function injectSnapshot(context, snap)` = `context.addCookies(filtered)` in a try/catch that swallows errors, plus `context.addInitScript({content: storageReplayScript(snap)})` in a try/catch that swallows errors.
- The measured bug shape: a wrong `snap.origin` makes the replay a SILENT no-op — a bare `return` with no signal, no error, no log — which is indistinguishable from success and is exactly how a correct vault produces a signed-out page.

WHAT THE TEST MUST DO:
1. REAL-FIDELITY, DETECTABLE NO-OP. Launch a real browser via the repo's own launch seam or plain `playwright` chromium (whatever works headless in this repo — check `src/runtime/browser.ts` but you may import playwright directly; keep it bounded), fresh context, and prove the replay actually populates **cookies AND localStorage** for a MATCHING origin. Use a harmless origin (e.g. `https://example.com` or an origin served from a temp dir via a tiny local http server) — NEVER log into any site, never touch the real vault, never write under `data/`. The assertion must be a real read-back of `localStorage.getItem(key)` and of a cookie value via `context.cookies()`. If injection did not land, the test FAILS — it must never pass quietly on a no-op.
2. ORIGIN MATCH PROVEN. Assert the gate matches the origin the page is ACTUALLY on, and that a snapshot built with the page's real `location.origin` lands (positive) while a snapshot built with a DIFFERENT origin does not land (negative) — and that the negative case is a NAMED outcome, not silence. IMPORTANT REALITY: today `storageReplayScript` is silent on mismatch, so the "mismatch must be named" assertion is expected to be a REAL RED against current code. Do NOT weaken or skip it. Isolate it as its own clearly-named test whose failure message states the fix required. ALSO add a companion test that exercises a corrected gate defined INSIDE the test file (a local builder that emits a named signal, e.g. `console.warn('[ui2api:injection] origin-gate-mismatch ...')` and sets `window.__UI2API_INJECTION__ = {replayed:false, reason:...}`) and prove that corrected gate DOES name the mismatch — this is the post-fix simulation and it must pass today. Report both results honestly; do not fake a green.
3. ANTI-VACUITY / MUTATION REDS (required evidence). After the test passes on the correct code, apply each mutation IN A TEMP COPY ONLY (never edit src permanently; copy the function body into your test file or use a string-mutated copy you control):
   (a) empty the replay body (replay sets nothing) → the test must FAIL;
   (b) remove the origin comparison entirely (replay unconditionally) → the mismatch/negative test must FAIL;
   (c) make the origin comparison always-true in the wrong direction → test must FAIL.
   Revert each mutation and record the exact failure output. If a mutation does NOT turn the test red, that is a defect in the test — fix the test, then record the red. Write a short report of the mutation evidence to `scripts/audit/session-injection-fidelity-mutations.md`.
4. A guard test asserting the REAL `injectSnapshot` never lets a cookie rejection or an addInitScript rejection hide: i.e. its swallowed `catch {}` blocks are a known silent path — assert on the observed behaviour and NAME it in the failure message (today it will be red for the same reason; isolate it too).

CONSTRAINTS: no `git add`, no `git commit`, no deploy.sh, no service restarts, no writes to `data/`, no changes to `/opt/ui2api`, every command bounded by `timeout -k 5`. Keep the browser work small (one or two contexts) so the file runs in well under the 120s test timeout. Use only node:test + playwright (already in node_modules) — no new dependencies.

REPORT BACK (this is all I get, be precise and paste real output):
- the exact `tests`/`pass`/`fail` counts of the final full run of your file;
- which test names are RED against current src and WHY, with the file:line of the fix each one is waiting on;
- the mutation table: mutation → did the test go red → the pasted failure line;
- the minimal correct fix as `file:line` + the exact code change you would make (do not apply it);
- anything you could not measure and why.
