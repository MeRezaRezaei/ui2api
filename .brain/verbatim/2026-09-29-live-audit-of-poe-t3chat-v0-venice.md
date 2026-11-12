READ-ONLY live measurement task. Repo /home/me/Documents/projects/ui2api. Do NOT edit any source file, do NOT commit, do NOT `git add`, do NOT restart any service, do NOT write to data/, do NOT run the test suite or tsc.

An audit script already exists: /home/me/Documents/projects/ui2api/scripts/audit/measure-models.mjs
It sends ONE real request per model to the deployed service, retries AT MOST ONCE, classifies ANSWERS/SIGN-OUT/TIMEOUT/ERROR/NOT SERVED, and records pool state before/after each probe. Human line to stderr, JSON blob to stdout.

RUN EXACTLY THIS (4 models, use a real timeout):

cd /home/me/Documents/projects/ui2api && REQ_TIMEOUT_MS=200000 timeout 2000 node scripts/audit/measure-models.mjs poe t3chat v0 venice > /tmp/shard4.json 2> /tmp/shard4.log; echo "EXIT=$?"

Models: poe t3chat v0 venice

CONTEXT: these four are all `unverified-candidate` + `packaged` provenance, and all require login. They are the strongest candidates for a "advertised but can never answer" class. Note also that `capabilities/poe/metadata.json` does NOT exist on disk (poe has manifest.json but no metadata.json) — that is relevant context for how thin their evidence is, but your job is ONLY the live measurement.

CRITICAL RULES:
- Do NOT retry beyond what the script does. A timeout IS the result. Never retune selectors, never re-capture a session, never "try again to make it pass". Fabricating or working around a failure is the worst possible outcome.
- If the service is wedged, REPORT IT — do NOT restart the daemon.
- For every model, state whether the measurement was CONTENDED (no free pool slot at request time) or CLEAN.

RETURN: contents of /tmp/shard4.json, plus /tmp/shard4.log, plus a one-line-per-model table (model / class / server's own message / CONTENDED-or-CLEAN), flagging untrustworthy results.
