You are an L2 search agent working in /home/me/Documents/projects/ui2api (TypeScript repo, "ui2api" — it drives real logged-in browser sessions to expose AI chat sites as an OpenAI-compatible API).

LEVEL CONTRACT: You are L2. Do EXACTLY the narrow read-only thing asked below and report findings as DATA. You MUST NOT: edit/create any file, run tests/builds/typechecks, investigate unrelated defect classes, read anything under .brain/**, spawn further subagents, or widen scope. If something interesting is out of scope, note it in one line under "OUT OF SCOPE LEADS" and move on.

TIMEBOX: every shell command must be bounded: `timeout -k 5 <secs> <cmd>`. Use 30-120s. Exit 124 is a named failure you report, never retried silently. The `read`/`grep`/`glob` tools need no timeout.

LIVENESS: your lane key is NOT injected in this stack; `agent-liveness beat` will refuse with NO KEY. Do not invent a key and do not fake a heartbeat. Just do the work and return.

## Background (why this task exists)
We are auditing src/ for DUPLICATED user-facing messages/sentences and duplicated consumer-classification row-sets. Definitions you must apply:
- REAL duplication = 2+ INDEPENDENT owners of the same human-visible string (or the same classification row). "Independent" = neither imports/calls the other; BOTH would need editing when the wording changes.
- WEAK/coupled = a consumer that imports/calls/delegates to the canonical owner, or a test that merely asserts the canonical owner's output.
- Blast radius factors: consumer-visible wording, security/safety gating, auth/account surfaces, public API error contract.

## YOUR SLICE (slice 1 of 5): exact literal inventory of the named message factories
For EACH function/constant below, read the COMPLETE function body (not just the signature), then report its exact literal(s) verbatim (keep interpolation placeholders exactly as written, e.g. `${site}`), the line number of the return, whether it is exported, and who calls it.

1. src/prompt/consumer-surface.ts: `consumerAccountRefusal` (around line 632) — already partly read; confirm exact returned sentence.
2. src/prompt/consumer-surface.ts: `consumerPoolRefusal` (around line 681) — read the FULL body and report the exact returned sentence for EACH code it handles (`pool_saturated`, `pool_queue_timeout`, `pool_closed`).
3. src/prompt/http.ts: `poolRefusal` (around line 772) — full body, exact literals per code.
4. src/prompt/verification-class.ts: `noAnswerRefusalIn` (around line 214) — full body. Also the constants near lines 153-168: `UNMATCHED_SELECTOR_PATTERNS`, `NO_COMPOSER_PATTERN`, `SIGN_IN_MESSAGE_PATTERN`, `NO_ANSWER_REFUSAL_PATTERNS` — report every regex/string in each, verbatim.
5. src/registry/package.ts: `packageCommandRefusal` (around line 110) — full body, exact literals per code.
6. src/runtime/session-store.ts: `unusableAccountMessage` (around line 729) — full body, exact literal.
7. src/runtime/file-attach.ts: `attachRefusal` (around line 115) — full body, exact literal per code.

WHILE IN THOSE FILES: also list any OTHER named/exported refusal or user-facing message factory in the same files (name, line, one-line purpose). Do not read whole large files end to end; stay near the named functions.

FOR EACH FACTORY ALSO: grep the whole repo for the factory's own NAME (bounded, exclude node_modules, dist, .brain) and list its call sites as file:line, marking each call site as either "delegates to owner" (WEAK) or "re-emits its own string" (REAL candidate).

## Output format (plain text, dense, no preamble)
### INVENTORY
A table: factory | file:line | exact literal (verbatim) | exported? | call sites (file:line) | delegates-vs-reemits
### OTHER NAMED FACTORIES FOUND
### DUP CANDIDATES FROM THIS SLICE
For each: FACT / OWNERS / DRIFT / RANK / VERDICT (VERDICT is exactly REAL or WEAK, with a one-clause reason). RANK is 1 = highest (consumer-visible/safety blast radius x drift likelihood).
### HONEST NEGATIVES
Things you checked that are NOT duplicated, and why.
### COMMANDS THAT FAILED OR TIMED OUT
Exact commands + exit codes, or "none".
### OUT OF SCOPE LEADS
Max 5 one-liners.
