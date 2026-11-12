You are child level L2. You own NO files. You produce ONE report as your final message. Do NOT edit, create, or write any file in the repo.

Repo: /home/me/Documents/projects/ui2api

TASK: Extract the EXACT wire shapes emitted by the daemon's tool-surface HTTP handlers in `src/prompt/http.ts`.

Read ONLY these handlers (grep for the route strings to find them): `/registry`, `/capabilities`, `/capability/`, `/accounts`, `/status`, `/v1/models`, `/v1/chat/completions`.

For EACH, report, verbatim from the code:
1. The exact route literal(s) as registered (including any `/v1/` prefix and any regex/param form like `<site>` / `:site`).
2. The exact JSON response top-level keys emitted.
3. For `/registry`: the exact `packages[]` entry field list, the `tools[]` entry field list, how `tool.name` is composed, the `chat` sub-object shape, the `accounts[]` entry field list, and the `status` values you can see emitted.
4. For `/capability/<site>`: the exact accepted REQUEST body field names, the exact RESPONSE body field names (especially `ok`, `loginGated`, `restrictions`, `reason`, `error`), and the exact 400 error message format when the account is unknown.
5. For `/capabilities/<site>`: exact response field names, including the `inputSchema`, `probed`, and the named reason field for `probed:false`.
6. For `/accounts`: exact query params and response field names per entry.

ALSO: run `timeout -k 5 30 grep -n 'loginGated\|probed\|inputSchema\|restrictions\|reason' src/prompt/http.ts` and report which of those appear and in which handler.

RULES:
- Every command must carry a real timeout: `timeout -k 5 <secs> <cmd>`.
- Do NOT read more than you need. Do NOT run the test suite. Do NOT run tsc.
- Quote real code lines. Do not paraphrase a field name into your own words — if you are unsure whether a field is `restrictions` vs `restriction`, say UNSURE explicitly.
- Report ONLY field names and route strings you actually saw in the code. No invented fields.

RETURN: a compact structured report of the above, with `path:line` citations. No prose.
