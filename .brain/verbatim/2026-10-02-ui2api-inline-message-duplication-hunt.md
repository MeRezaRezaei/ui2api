You are an L2 search agent working in /home/me/Documents/projects/ui2api (TypeScript repo, "ui2api" — it drives real logged-in browser sessions to expose AI chat sites as an OpenAI-compatible API).

LEVEL CONTRACT: You are L2. Do EXACTLY the narrow read-only thing asked below and report findings as DATA. You MUST NOT: edit/create any file, run tests/builds/typechecks, investigate unrelated defect classes, read anything under .brain/**, spawn further subagents, or widen scope.

TIMEBOX: every shell command must be bounded: `timeout -k 5 <secs> <cmd>` (60-120s for the wide greps). Exit 124 is a named failure you report. `read`/`grep`/`glob` need no timeout.

LIVENESS: your lane key is NOT injected in this stack; `agent-liveness beat` refuses with NO KEY. Do not invent a key, do not fake a beat.

## Background
Other slices are inventorying the KNOWN message factories. YOUR slice is the widest net: find user-facing message literals in src/ that are NOT routed through any named factory — inline template literals, thrown Errors with human sentences, and `message:` / `reason:` / `error:` / `hint:` properties assigned multi-word prose. Inline literals are exactly where duplication hides, because there is no shared owner to grep from.

A REAL duplicate = the same human-visible sentence appearing 2+ times as INDEPENDENT literals, where neither site imports/calls the other. Blast radius = consumer-visible wording, security/safety gating, auth/account surfaces, public API error contract. Drift likelihood = no shared constant/test pinning them equal.

## YOUR SLICE (slice 4 of 5): inline user-facing template hunt
Directories in scope: src/prompt/, src/runtime/, src/hub/, src/registry/, src/plugin/, src/generator/, src/cli.ts, src/mapper/, src/analyzer/.

Techniques (each a bounded grep; report the commands):
1. Template literals containing user-facing words. Search for `` ` ``-strings that contain BOTH an interpolation `${` and a user-facing word from this list: refus, cannot, can't, must, send, pass, available, not available, failed, error, unsupported, only, allow, limit, quota, login, sign in, token, account, blocked, retry, required, missing, unknown, no stored, is not. Use a few OR-combined regex greps over src/.
2. `throw new Error(` and `new Error(` with multi-word human sentences (not single words like "timeout"). List every one with file:line and the literal.
3. Object properties assigned long prose: `message:`, `reason:`, `error:`, `hint:`, `detail:`, `why:`, `help:`, `remedy:`, `next:` followed by a string with 4+ words. List each with file:line and the literal.
4. Response-builder / JSON body shapes that carry user prose directly (look for `{ ok: false, ... }` literals with prose fields) in src/prompt/http.ts, src/hub/api.ts, src/hub/server.ts.

FOR EVERY literal you collect (aim for breadth, then triage):
(a) take a distinctive 5-8 word substring and grep it repo-wide (bounded, exclude node_modules, dist, .brain, sites) to count how many INDEPENDENT sites carry it;
(b) if 2+ independent sites carry it, read ~10 lines around each site and quote both, and classify: REAL (independent literals) vs WEAK (one imports/calls the other, or one is a test asserting the other);
(c) if exactly 1 site, drop it from the candidate list but COUNT it — report the total count of distinct single-owner literals found so the sweep's coverage is measurable.

Rank REAL candidates by blast radius x drift likelihood. A duplicate sitting on an auth/account or file-upload refusal path outranks a duplicate in a debug log line; say why in the RANK line.

## Output format (plain text, dense, no preamble)
### SWEEP COVERAGE (commands used + counts: inline literals found, single-owner, multi-owner)
### DUP CANDIDATES FROM THIS SLICE
Each as: FACT / OWNERS / DRIFT / RANK / VERDICT (VERDICT exactly REAL or WEAK + one-clause reason).
### NEAR-VARIANT PAIRS (same intent, different words — quote both and the diff)
### HONEST NEGATIVES
### COMMANDS THAT FAILED OR TIMED OUT
### OUT OF SCOPE LEADS
