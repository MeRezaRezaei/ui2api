Repo /home/me/Documents/projects/ui2api. A live promptd is running on http://127.0.0.1:9797.

You are a read-only AUDIT subagent (L2 — do exactly this, nothing more). Do NOT edit, commit, git add, restart services, or write to data/. You may write ONE report file at scripts/audit/probe-a-wire-endpoints.md (create the dir if needed).

TASK: probe the NON-BROWSER wire surface of the OpenAI-compatible daemon. These are all cheap non-browser HTTP calls; use `timeout -k 5 25 curl ...` on every one (Law: every command carries a real timeout; exit 124 is a named failure, report it).

Run and record the EXACT status code + body (truncate long bodies) for each:

1. `GET /v1/models/gemini` (single model fetch — many clients call this)
2. `GET /v1/models/ui2api%2Fkimi` and `GET /v1/models/nope` 
3. `POST /v1/embeddings` with `{"model":"gemini","input":"hi"}`
4. `POST /v1/audio/speech` with `{"model":"gemini","input":"hi","voice":"alloy"}`
5. `POST /v1/audio/transcriptions` with `{"model":"gemini"}`
6. `POST /v1/completions` (legacy) with `{"model":"gemini","prompt":"hi"}`
7. `POST /v1/chat/completions` with a body that is NOT valid JSON (malformed) — record the envelope shape
8. `POST /v1/chat/completions` with `{"model":"does-not-exist","messages":[{"role":"user","content":"hi"}]}` — record the error envelope shape EXACTLY (does it have error.message/type/param/code?)
9. `GET /v1/chat/completions` (wrong method) — what happens?
10. `GET /v1/models` — dump the full JSON and compute: how many entries, and the set of DISTINCT keys present on each entry (use `curl -s ... | python3 -c "import sys,json; d=json.load(sys.stdin); print(len(d['data'])); print(sorted(d['data'][0].keys()))"`). Then report which fields an OpenAI client library conventionally needs that are ABSENT (e.g. created as a real timestamp, context_window, max_tokens limit, capabilities object nesting, etc).
11. Check `curl -s -D- -o /dev/null http://127.0.0.1:9797/v1/models` for response headers.
12. Grep the code for whether /v1/embeddings, /v1/audio, /v1/completions, /v1/models/ appear anywhere: `grep -rn "v1/embeddings\|v1/audio\|v1/completions\|v1/models/" src/ | head -40`

Every claim in your report must cite either a real curl status+body or a `file:line`. Never guess. Report raw evidence, not prose narrative.

Return in your final message: a compact table of endpoint -> status code -> error code/type -> verdict (present/absent), plus the exact error envelope JSON for rows 7 and 8, plus the /v1/models key list and the missing-fields analysis for row 10.
