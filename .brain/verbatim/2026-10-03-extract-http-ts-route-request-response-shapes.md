You are child level **L2**. Read-only research. Repo: /home/me/Documents/projects/ui2api. You write NO files. Do not edit anything. Every command uses `timeout -k 5 N`.

TASK: Extract the EXACT request and response shapes from `src/prompt/http.ts` for these handlers. This is ground truth — do not paraphrase field names, quote the code that parses them.

For EACH of these routes, report:
1. The exact route path string as registered in http.ts (and the line number).
2. The exact JSON request body field names the code reads/destructures (e.g. `site`, `prompt`, `account`, `stream`, `model`, `messages`...). Give line numbers.
3. The exact JSON response field names the code WRITES (e.g. `ok`, `answer`, `doneReason`, `restrictions`, `site`, `models`, `data`, `accounts`, `status`, `error`, `reason`...). Give line numbers.
4. For error paths: the exact HTTP status code and the exact error message/`reason` string templates (quote them verbatim, including placeholder names like `<acct>`, `<host>`).

Routes to cover:
- `POST /prompt`
- `POST /v1/chat/completions` (both the streaming SSE and non-streaming branches; note how `stream:true` is handled and what the SSE `data:` payload looks like)
- `GET /v1/models`
- `GET /sites`
- `GET /accounts` (including the `site=` query param and the exact shape of each account entry)
- `GET /status`
- `GET /requirements`
- `GET /health`
- `GET /registry`
- the bearer-token gate (the env var name, the status code, and the exact error body/message when the token is missing or wrong)

ALSO report:
- The default daemon port and the env var that changes it.
- Whether the server binds loopback by default and which env var widens it.
- Every `UI2API_*` env var literal that appears in http.ts (exact strings, line numbers).

Return a compact structured report: one block per route with the route string, the request field names, the response field names, and verbatim error strings with line numbers. Precision matters more than prose. Do not summarize a field name loosely — if the code says `doneReason`, write `doneReason`.
