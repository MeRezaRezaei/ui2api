REPO: /home/me/Documents/projects/ui2api

CHILD LEVEL: L2. You do EXACTLY the one thing below — watch a bounded background process and report its result. Do NOT edit any file. Do NOT widen scope. Do NOT run any other test file, and NEVER run `npm test` / `npm run test:unit`.

A run is ALREADY IN PROGRESS in the background, writing its output to /tmp/status-final.txt:
  `timeout -k 5 560 npx tsx --test test/status-honesty.test.ts`

Your ONLY job:
1. Wait for that process to finish (it takes ~520s and may exceed your default command timeout — so use a GENEROUS per-command timeout, e.g. `timeout -k 5 600 bash -c 'while pgrep -f "test/status-honesty.test.ts" >/dev/null; do sleep 10; done'`, and set your tool timeout parameter to at least 620000 ms). You may also poll `/tmp/status-final.txt` with `timeout -k 5 20 tail -c 3000 /tmp/status-final.txt`.
2. When it is done, read /tmp/status-final.txt and report:
   - the aggregate counts line(s) — the `tests` / `pass` / `fail` / `suites` / `cancelled` lines, VERBATIM. If the outer `timeout -k 5 560` killed the process before it printed a summary (exit 124), say SO EXPLICITLY and instead derive and report the counts from the individual test result lines, counting `✔` and `✖` lines and `grep -c '^test('` for the declared test count, and reconciling those three numbers.
   - every `✖` failing test name, verbatim, with its assertion message quoted verbatim.
   - the last 30 lines of the file, verbatim.
3. Compare against the KNOWN-BAD baseline for this file at HEAD, which was: 19 tests, 17 pass, 2 fail — the two failures being:
   - "GOAL87: /status exposes the GOAL 83 queue fields AND measured per-worker busy detail" (assertion "a parked request must be visible as queued", 0 !== 1)
   - "GOAL87: a refusal (pool saturated) over the wire is recorded as `refused` and visible on /requests" (actual 'pool_queue_timeout', expected 'pool_saturated')
   State explicitly, for EACH of those two tests, whether it is now PASSING (✔ present) or STILL FAILING (✖ present) in this run.

Report only the observed output with verbatim quotes and your per-test pass/fail verdict. Do not speculate about causes.
