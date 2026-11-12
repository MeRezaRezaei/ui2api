You are child level L2. You own NO files. You produce ONE report as your final message. Do NOT edit, create, or write any file in the repo.

Repo: /home/me/Documents/projects/ui2api

TASK: Extract the honest-failure and restriction-wall shapes that a capability consumer must understand.

READ AND REPORT:

1. `src/runtime/capability-probe.ts` — how the per-account fingerprint is built, the EXACT report field names (especially `probed`, `restrictions`, `account`, `host`), and the exact shape of each entry in `restrictions[]` (what keys: kind? matches? patterns?). Quote the real code.

2. `src/prompt/driver.ts` — the `readRestrictions()` function. Report:
   - its exact function name and the file it lives in
   - the EXACT string it returns for `doneReason` (confirm it is `"restricted"`)
   - the exact field names it puts on the restriction report (e.g. `kind`, `pattern`, `hits`)
   - how `matchRestrictionMarkers` reports a hit
   Quote real code lines with `path:line`.

3. `src/capabilities/*.ts` — find how an honest login-gated capability returns. Grep for `loginGated` across `src/capabilities/`. Report:
   - the exact helper (e.g. `loginGatedResult`) and its file
   - the exact returned object field names (ok, loginGated, reason, …)
   - 2-3 concrete examples of which sites return login-gated honestly and with what reason strings (quote the reason strings EXACTLY)

4. `src/capabilities/youtube.ts` and `src/capabilities/araprat.ts` — confirm the specific capability ids each dispatches (the `_chat`-less names), and confirm which posting ones are honest login-gated.

5. Wigolo: in `src/runtime/wigolo.ts` and `src/plugin/wigolo-context.ts`, list ONLY these env names IF they literally exist as literals in those files: `UI2API_WIGOLO_ALLOW_REMOTE`, `UI2API_WIGOLO_ALLOW_REMOTE_TOKEN`, `UI2API_WIGOLO_AUTOSTART`, `UI2API_WIGOLO_USE_AUTH`. Also confirm whether `UI2API_ATTACH_PORT` literally exists in `src/**`. Report a table: KNOB -> file:line where found, or NOT FOUND.

6. Restriction marker kinds: grep `src/profile/profile.ts` for the `kind` values allowed for `restrictionMarkers` (is it exactly `upgrade` | `limit` | `login`?). Quote the validating code and its file.

RULES:
- Every command carries a real timeout: `timeout -k 5 <secs> <cmd>`.
- Do NOT edit any file. Do NOT run the test suite or tsc.
- NEVER guess a field name or a knob. If unsure, write UNSURE.

RETURN: a compact report with `path:line` citations for every claim, plus the KNOB -> file:line table. No prose padding.
