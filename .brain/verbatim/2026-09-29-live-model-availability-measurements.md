READ-ONLY live measurement task. Repo /home/me/Documents/projects/ui2api. Do NOT edit any source file, do NOT commit, do NOT `git add`, do NOT restart any service, do NOT write to data/, do NOT run the test suite or tsc.

An audit script already exists and is tested-in-shape: /home/me/Documents/projects/ui2api/scripts/audit/measure-models.mjs
It sends ONE real request per model to the deployed service, retries AT MOST ONCE, classifies ANSWERS/SIGN-OUT/TIMEOUT/ERROR/NOT SERVED, and records pool state before/after each probe. It prints a human line to stderr and a JSON blob to stdout.

RUN EXACTLY THIS (bounded, 6 models x up to 2 attempts x 200s = worst case ~40min; use a generous but real timeout):

cd /home/me/Documents/projects/ui2api && REQ_TIMEOUT_MS=200000 timeout 2700 node scripts/audit/measure-models.mjs gemini chatgpt claude copilot perplexity huggingchat > /tmp/shard1.json 2> /tmp/shard1.log; echo "EXIT=$?"

Models: gemini chatgpt claude copilot perplexity huggingchat

CRITICAL RULES:
- Do NOT retry beyond what the script does. If a model times out, that IS the result. Never retune selectors, never re-capture sessions, never "try again to make it pass". Fabricating or working around a failure is the worst possible outcome.
- If the script errors out, report the error verbatim; do not improvise a different measurement method.
- If the service appears wedged (pool busy == total for a long stretch), report that observation — it is itself a finding. Do NOT restart the daemon to fix it.

RETURN: the contents of /tmp/shard1.json (the JSON), plus any lines from /tmp/shard1.log, plus a one-line-per-model table of model / class / the server's own message. State explicitly which numbers you actually measured vs which are missing.
