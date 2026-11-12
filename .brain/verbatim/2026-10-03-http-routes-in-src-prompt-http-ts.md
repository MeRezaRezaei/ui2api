You are a child agent at LEVEL L2 (read-only research slice). You own NO files. You must not create, edit, or write ANY file. You only read and report.

Working directory: /home/me/Documents/projects/ui2api

TASK: Produce the authoritative, exact list of HTTP routes registered in `src/prompt/http.ts`.

Every command you run MUST be bounded with `timeout -k 5 <secs>`, e.g. `timeout -k 5 30 grep -n ...`.

Do this:
1. Read `src/prompt/http.ts` and find every route registration. The routing is likely done via a route table, a switch on pathname, regex matchers, or similar — find the actual mechanism, do not guess it.
2. For each route, report: the exact route token as literally registered (e.g. `/prompt`, `/v1/chat/completions`, `/capability/<site>` — report the LITERAL source spelling, including whether a dynamic segment is spelled `<site>`, `/capability/`, `:site`, a regex, etc.), the HTTP method(s), and the source `file:line` where it is registered.
3. Separately list any route-like path string that appears in the file but is NOT actually served (dead/commented/disabled), so the caller knows what NOT to cite.
4. Also note the bind host default and any bearer-token gate route exemption, with file:line.

Return a compact plain-text report: one line per route as `METHOD <route-token-as-spelled>  (src/prompt/http.ts:LINE)`, then a short section "NOT served" if any, then the bind/token facts. No prose beyond that. Accuracy of the literal spelling and line numbers matters more than completeness of prose.
