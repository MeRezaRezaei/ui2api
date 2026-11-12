Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). A prior attempt at this task was REJECTED by its subagent guard and ran 34 min without producing a file. Work efficiently and produce the file early, then verify.

TASK: create EXACTLY ONE new file `test/prod-live-chat-surface-probe.test.ts`. Create/modify NOTHING else. Do NOT touch `test/prod-live-chat-surface.test.ts` (owned by another agent). Do NOT commit, do NOT `git add`, do NOT restart services, do NOT write to `data/`, do NOT edit any tsconfig, do NOT run the full suite.

CONTEXT — I already found the real production bug this test must encode, so DO NOT re-discover it and DO NOT spend time probing all 22 sites yourself:
The service advertises 22 model ids on `GET /v1/models`, but the warm browser pool (`src/prompt/pool.ts`) is capped at `max=4` and pre-warms only 4 builtin sites (gemini, chatgpt, claude, copilot). `acquire()` only spawns a NEW page when `workers.length + spawning < this.max`; at the ceiling, a request for any OTHER site parks as a waiter that re-parks forever on wrong-site pages and dies with `pool_queue_timeout` after 240s. So most advertised ids are advertised-but-unservable (HTTP 503, `{"error":{"code":"pool_queue_timeout",...}}`).

THE TEST MUST ASSERT THE CONTRACT — NOT THAT SITES ANSWER CORRECTLY:
1. `GET /v1/models` returns JSON with a NON-EMPTY `data` array of string ids. ANTI-VACUITY: an empty list must FAIL, and an unreachable endpoint must FAIL (never silently pass).
2. For EVERY advertised id, `POST /v1/chat/completions` with `{"model":"<id>","messages":[{"role":"user","content":"Reply with exactly: PRODCHECK"}]}` must be ACCEPTED — the response must NOT be an HTTP 404 `unknown_model`. This is the headline contract: an advertised model that /v1/chat/completions refuses is the worst state this system can be in, because a consumer materialises one provider per advertised model.
3. Every response must be parseable JSON with a `content-type` that is NOT HTML and a body that does not start with `<` (never an HTML error page), and must never be a bare unhandled 500.
4. A NAMED failure is a legitimate outcome (e.g. `pool_queue_timeout`, `pool_saturated`, `ui2api_driver_error`, a `refusal` string, a restriction/login-gated reason). Accept named failures; only 404 unknown_model, HTML, and bare 500 are contract violations. Sites being honestly blocked/signed-out is NOT a failure of this test — asserting that every site answers correctly would demand a lie.

IMPORTANT — DO NOT HAMMER THE SERVICE:
The pool has 4 slots and a 16-waiter queue; firing many concurrent browser-backed requests causes `pool_saturated` noise and a 240s wedge per site, and each request can take up to ~4 minutes. Keep the probe SERIAL (one request at a time), give each request a generous timeout (300000 ms), and make the whole run bounded. Make the per-id detail available (print/log the per-id status) but do not make the file take hours.

FOLLOW REPO CONVENTIONS: read `test/prod-live-chat-surface.test.ts` (read-only) first to match style, HTTP-call approach, base-URL/env handling, and whether single live tests are opt-in by env. Do not import from `src/` unless the neighbour does. Use node:test, node:assert, and global `fetch`.

VERIFY (report real exit codes + real output):
a. `cd /home/me/Documents/projects/ui2api && timeout -k 5 180 npm run typecheck` stays 0.
b. Run ONLY your file, bounded: `timeout -k 5 900 npx tsx --test test/prod-live-chat-surface-probe.test.ts` (or the repo's per-file invocation). It is EXPECTED that the 404-unknown_model assertion may currently FAIL, because of the pool bug above. That is a legitimate finding — REPORT IT, do NOT weaken the test to make it green.
c. ONE MUTATION to prove the gate is real, WITHOUT touching the repo: copy your file to /tmp, mutate the COPY so it probes a bogus id `zzz-not-served` that /v1/models does not advertise and assert that the mutated copy FAILS to catch it — i.e. demonstrate the check would have fired on a 404 unknown_model. Simpler and cleaner if you instead demonstrate the vacuity guard: show the empty-model-list guard fails when the list is empty. Report the quoted failing output as mutation-red evidence, then delete the temp copy. Leave no mutated file in the repo.

REPORT BACK: the file, verification commands with exit codes, tests/pass/fail counts, the quoted mutation-red output, and any contract violation you observed. Be honest: if the contract is currently violated, say so plainly.
