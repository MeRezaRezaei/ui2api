READ-ONLY live measurement task. Repo /home/me/Documents/projects/ui2api. Do NOT edit any source file, do NOT commit, do NOT `git add`, do NOT restart any service, do NOT write to data/, do NOT run the test suite or tsc.

An audit script already exists: /home/me/Documents/projects/ui2api/scripts/audit/measure-models.mjs
It sends ONE real request per model to the deployed service, retries AT MOST ONCE, classifies ANSWERS/SIGN-OUT/TIMEOUT/ERROR/NOT SERVED, and records pool state before/after each probe. Human line to stderr, JSON blob to stdout.

RUN EXACTLY THIS (bounded, 6 models x up to 2 attempts x 200s = worst case ~40min; real timeout):

cd /home/me/Documents/projects/ui2api && REQ_TIMEOUT_MS=200000 node scripts/audit/measure-models.mjs copilot-m365 duckduckgo grok inner-ai manus notion > /tmp/shard3.json 2> /tmp/shard3.log; echo "EXIT=$?"

Models: copilot-m365 duckduckgo grok inner-ai manus notion

NOTE: duckduckgo was measured OK by the operator shortly before this task ("OK usage total 17 PONG") and is the one known-good anonymous model — it is your CONTROL. If duckduckgo fails in your run while the pool shows contention, that points at the pool, not at duckduckgo. Say so if you see it.

CRITICAL RULES:
- Do NOT retry beyond what the script does. A timeout IS the result. Never retune selectors, never re-capture a session, never "try again to make it pass". Fabricating or working around a failure is the worst possible outcome.
- If the service is wedged, REPORT IT — do NOT restart the daemon.
- For every model, state whether the measurement was CONTENDED (no free pool slot at request time) or CLEAN, using the script's poolBefore/poolAfter fields.

RETURN: contents of /tmp/shard3.json, plus /tmp/shard3.log, plus a one-line-per-model table (model / class / server's own message / CONTENDED-or-CLEAN), flagging untrustworthy results.
