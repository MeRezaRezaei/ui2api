READ-ONLY audit of repo /home/me/Documents/projects/ui2api. You must NOT edit, create, or delete any file. Do NOT mutate git state. Do NOT start/stop any daemon or browser. Do NOT touch data/ or the session vault. Every shell command must be bounded: `timeout -k 5 <secs> <cmd>`.

Child level: L2. You owe ONE narrow answer with verbatim source quotes. You must NOT re-plan, widen scope, or spawn further work.

CONTEXT: We are auditing the OpenAI-compatible consumer surface of the ui2api `promptd` daemon for "abstraction leaks" (internal implementation details escaping into consumer-facing HTTP response bodies).

YOUR QUESTION — "DIRECTION OF MODEL SERVICEABILITY":

`GET /v1/models` lists models. `POST /v1/chat/completions` serves them. Find the PREDICATE that decides whether a package appears in /v1/models AND whether /v1/chat/completions will serve it.

Relevant files: src/prompt/http.ts (the /v1 and /registry route handlers, roughly lines 950-1350), src/prompt/registry.ts (esp. `defaultChatProfiles`, `chatSurfaceStatus`, `buildRegistryPackages`, `modelAdvertisementSummary`), src/prompt/openai.ts.

Deliver:
1. The exact function/expression and file:line that gates LISTING in /v1/models.
2. The exact function/expression and file:line that gates SERVING in POST /v1/chat/completions.
3. Verdict: is the SAME predicate used for both directions (so listed<=>servable, symmetric), or is the check DUPLICATED / ASYMMETRIC in two places? If duplicated, quote BOTH places verbatim with their own file:line.
4. Note whether any direction-specific value is hardcoded (e.g. a literal model id list, or a per-direction condition that differs).

METHOD: use grep to locate (`timeout -k 5 30 grep -n ... src/prompt/http.ts src/prompt/registry.ts src/prompt/openai.ts`), then read the surrounding regions with the read tool. Follow the call chain from the route handler into registry.ts. Do not guess — if a predicate does not exist, say "not found in source".

PRECISION OVER VOLUME: every claim must carry file:line AND a verbatim quote copied exactly from the file. A wrong quote is worse than a missing one. Report line numbers that you actually observed in the file you read.

RETURN plain text (no files written): the answer to the question above, structured as: LISTING PREDICATE (file:line + quote), SERVING PREDICATE (file:line + quote), SYMMETRY VERDICT with reasoning grounded in the two quotes.
