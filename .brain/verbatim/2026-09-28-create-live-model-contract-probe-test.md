Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test runner).

TASK: create EXACTLY ONE new file, `test/prod-live-chat-surface-probe.test.ts`. Create nothing else. Do NOT modify ANY other file — especially NOT `test/prod-live-chat-surface.test.ts` (that file is owned by someone else; leave it untouched). Do NOT commit, do NOT `git add`, do NOT restart services, do NOT write to `data/`, do NOT edit any tsconfig, do NOT run the full test suite.

WHAT IT TESTS (contract over LIVE HTTP against the already-running service at http://127.0.0.1:9797):
1. `GET /v1/models` returns JSON with a NON-EMPTY `data` array of ids. ANTI-VACUITY: fail if the array is empty or the endpoint is unreachable.
2. For EVERY advertised id, `POST /v1/chat/completions` with body `{"model":"<id>","messages":[{"role":"user","content":"Reply with exactly: PRODCHECK"}]}` must be ACCEPTED — i.e. status must NOT be 404 with an `unknown_model`-shaped body. This is the core contract: a model advertised by /v1/models but refused by /v1/chat/completions is the worst state this system can be in, because a consumer materialises one provider per advertised model.
3. Every response must be parseable JSON and must contain EITHER a real answer OR a NAMED failure reason (a string field naming why, e.g. login-gated / not-ready / restricted / blocked). It must NEVER be a bare unhandled 500 and NEVER an HTML error page (check the content-type is JSON and the body does not start with `<`).
4. ANTI-VACUITY on the endpoint itself: if 127.0.0.1:9797 is unreachable the test must FAIL, not silently pass.

CRITICAL CONSTRAINTS:
- Do NOT assert that every site returns a correct answer. Many sites are HONESTLY blocked / signed-out / login-gated. Asserting a correct answer everywhere would demand a lie. The test asserts the CONTRACT only.
- Per-site real answers are reported separately, out of band — the test does not encode them.
- The test must be tolerant of SLOW browser round trips: use a generous per-request timeout (300000 ms) so a slow site is not misread as a failure. A 240s+ browser round trip is normal here.
- Real timeout budget: driving 22 browser-backed sites can take many minutes. Keep it bounded and honest.
- Do NOT launch a browser of your own. Drive the deployed service over HTTP only.
- Use only Node built-ins (node:test, node:assert) plus `fetch` (Node 18+). Match the existing test-file conventions in this repo — read an existing test file such as `test/prod-live-chat-surface.test.ts` (read only, do not edit) to match style, naming, and how the repo does HTTP calls and base-URL/env handling (e.g. any UI2API_BASE_URL-ish env or hardcoded 127.0.0.1:9797 convention). Do not import from `src/` unless the neighbouring test already does.
- If the neighbouring test is slow-skipping or opt-in by env, FOLLOW that same convention so this new file does not break the default `npm run test:unit`.

VERIFY BEFORE YOU REPORT DONE:
- `cd /home/me/Documents/projects/ui2api && timeout -k 5 120 npx tsc --noEmit -p tsconfig.test.json` must stay at 0 errors (this repo has `npm run typecheck` covering the test tree; use it or the tsc invocation, whichever the repo defines — check package.json scripts).
- Then run ONLY your new file, bounded, e.g. `timeout -k 5 900 npx tsx --test test/prod-live-chat-surface-probe.test.ts` (or whatever invocation the repo uses for a single test file). It may take minutes.
- PROVE the gate is real with ONE MUTATION: temporarily make a copy of your file (in /tmp, NOT in the repo) that, say, injects a fake model id `zzz-not-served` into the id list it probes, run that copy, and show it FAILS (it must catch a 404 unknown_model). Report the failing output as your mutation-red evidence, then delete the temp copy. Do not leave the mutated file in the repo.

REPORT BACK: the file you created, the exact verification commands with their exit codes and real output, the test/pass/fail counts, and the quoted mutation-red output. If the live run shows a genuine contract violation, report it as a finding rather than weakening the test.
