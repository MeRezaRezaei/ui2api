READ-ONLY live measurement task. Repo /home/me/Documents/projects/ui2api. Do NOT edit any source file, do NOT commit, do NOT `git add`, do NOT restart any service, do NOT write to data/, do NOT run the test suite or tsc.

An audit script already exists: /home/me/Documents/projects/ui2api/scripts/audit/measure-models.mjs
It sends ONE real request per model to the deployed service, retries AT MOST ONCE, classifies ANSWERS/SIGN-OUT/TIMEOUT/ERROR/NOT SERVED, and records pool state before/after each probe. Human line to stderr, JSON blob to stdout.

CONTEXT SPECIFIC TO THIS SHARD: the pool was observed WEDGED with all 4 slots held by kimi requests whose busyMs climbed past 500s against a 60s model timeout, and kimi is known to be a vault/ownership problem. The pool later recovered but SHRANK from 4 slots to 2. So for kimi and deepseek specifically, distinguish CAREFULLY between:
 (a) the model itself cannot answer, versus
 (b) the request queued behind a wedged pool (the script's poolBefore/poolAfter fields tell you this — if poolBefore.busy == poolBefore.total, that measurement is CONTENDED and you must say so).

RUN EXACTLY THIS (bounded, 6 models x up to 2 attempts x 200s = worst case ~40min; real timeout):

cd /home/me/Documents/projects/ui2api && REQ_TIMEOUT_MS=200000 timeout 2700 node scripts/audit/measure-models.mjs kimi deepseek tencent-aistudio hunyuan blackbox codex > /tmp/shard2.json 2> /tmp/shard2.log; echo "EXIT=$?"

Models: kimi deepseek tencent-aistudio hunyuan blackbox codex

CRITICAL RULES:
- Do NOT retry beyond what the script does. A timeout IS the result. Never retune selectors, never re-capture a session, never "try again to make it pass". Fabricating or working around a failure is the worst possible outcome.
- If the service is wedged, REPORT IT and let the result stand as TIMEOUT — do NOT restart the daemon.
- For every model, state whether the measurement was CONTENDED (pool had no free slot at request time) or CLEAN.

RETURN: contents of /tmp/shard2.json, plus /tmp/shard2.log, plus a one-line-per-model table (model / class / server's own message / CONTENDED-or-CLEAN), and explicitly flag which results are untrustworthy because of pool contention.
