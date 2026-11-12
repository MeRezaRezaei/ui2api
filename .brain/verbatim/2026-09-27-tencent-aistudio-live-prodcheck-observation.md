You are level L2, doing exactly ONE narrow live observation. Do NOT widen scope, do NOT spawn subagents, do NOT edit ANY file, do NOT commit, do NOT `git add`, do NOT restart services, do NOT run deploy.sh, do NOT write to data/.

Working dir: /home/me/Documents/projects/ui2api (read-only use; just run curl).

TASK: hit the RUNNING service at http://127.0.0.1:9797 and observe the REAL response for model id `tencent-aistudio`.

Run exactly this (real timeout, browser round trip is slow):
timeout -k 5 240 curl -s -m 240 -X POST http://127.0.0.1:9797/v1/chat/completions -H 'content-type: application/json' -d '{"model":"tencent-aistudio","messages":[{"role":"user","content":"Reply with exactly: PRODCHECK"}]}' -w '\n---HTTP:%{http_code} TIME:%{time_total}\n'

AT MOST ONE RETRY if the first attempt fails/times out.

Then classify and report EXACTLY this, no more:
- id: tencent-aistudio
- class: one of REAL ANSWER | SIGNED-OUT/NO-ANSWER | ERROR | TIMEOUT | NOT SERVED
- http: the numeric status
- echoed: yes/no (does the body contain the literal text PRODCHECK)
- serverMessage: the server's OWN message/error string, quoted verbatim and TRIMMED to 200 chars max. If the body has no named message, say "none".
- bodySample: up to 300 chars of the raw body, verbatim.

RULES: report only what you actually received. A timeout IS the result. Never fabricate an answer, never infer from docs. If curl is killed by timeout, class=TIMEOUT. Return ONLY that report as plain text.
