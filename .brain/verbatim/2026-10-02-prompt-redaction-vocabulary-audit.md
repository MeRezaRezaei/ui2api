You are an L1 agent in a READ-ONLY audit of /home/me/Documents/projects/ui2api. You own EXACTLY ONE slice. Do not edit anything.

READ these two files END TO END with the Read tool:
- src/prompt/consumer-surface.ts (695 lines)
- src/prompt/error-redaction.ts (353 lines)

FACTS ALREADY VERIFIED (build on these; do NOT re-derive them):
- `CONCEPT_TERMS` is exported at consumer-surface.ts:541. Ownership/order docs at consumer-surface.ts:500-523 record prior leakage involving xorg, zod, classic-level, selenium, puppeteer, headful.
- error-redaction.ts:45 imports `CONCEPT_TERMS` from `./consumer-surface.js`; it is consumed at error-redaction.ts:253.
- A SEPARATE re-check vocabulary is declared near error-redaction.ts:325.
- Ownership/order comments at error-redaction.ts:150 and :216 state that shared terms must remain single-owned and must keep declared order.
- `ERROR_ONLY_TERMS` is declared near error-redaction.ts:8-26.
- Redaction order is CONTRACTUAL: `chrome` must precede `chrome-*` because first-match wins. Reversing them changed the scrubbed string `"google-chrome was headed"` into `"google- was"`.
- Compound leaves such as `chromium-browser`, `chrome-browser`, `chrome-stable`, `google-chrome-stable` and `ui2api-chrome` are INTENTIONALLY omitted because `chrome`/`chromium` already match inside them.

DELIVERABLES — return all of them:

1. The COMPLETE, VERBATIM, ORDERED member list of `CONCEPT_TERMS` (every string, in declaration order) with its declaration line number.
2. The COMPLETE, VERBATIM, ORDERED member list of `ERROR_ONLY_TERMS` with its declaration line number.
3. The exact NAME of the re-check vocabulary near error-redaction.ts:325, its COMPLETE VERBATIM ORDERED member list, and its declaration line. State plainly whether ANY of its members is a byte-identical duplicate of a `CONCEPT_TERMS` member (list the duplicates explicitly, or say none).
4. For each of the three lists, state its container kind: array literal, Set, Map, object, or derived.
5. The ACTUAL sentences (short exact quotes) at consumer-surface.ts:500-523, error-redaction.ts:150 and error-redaction.ts:216 that establish the ownership and ordering rules.
6. A DRIFT-CANDIDATE assessment per list: could one owner be edited such that the other silently becomes wrong? For each, name the concrete edit AND the resulting wrong behaviour. Where that is not possible, say "no candidate" — do not manufacture one.
7. CROSS-REPO SEARCH. Pick at least 6 DISTINCTIVE members (rare product names, package names, env-var-looking tokens) spread across the three lists. For each run:
     timeout -k 5 60 rg -n --no-heading -F -e '<member>' src scripts test
   Classify EVERY hit as one of: (a) import of the canonical owner, (b) re-derivation from the canonical owner, (c) INDEPENDENT hard-coded copy. Only (c) is a candidate. Report every (c) with file:line.
8. Any forbidden-path / path-traversal string literals in these two files — search for `/etc/`, `passwd`, `.ssh`, `id_rsa`, `authorized_keys`, `../`, `~` — with file:line, and state for each whether it is validated or raw.

HARD RULES
- READ-ONLY. No edits, no writes, no formatting, no commits, no new files.
- Do NOT read anything under `.brain/**`.
- Do NOT run tests or builds.
- EVERY shell command must be wrapped: `timeout -k 5 <secs> <cmd>` with a realistic <secs>. Exit code 124 is a NAMED FAILURE you must report — never a silent retry loop.
- Never ask a question you can answer by reading the code or the environment. Find it and print it.
- Report ONLY what you actually read. If you did not verify something, say "unverified". No inference may be presented as observation.

LEVEL CONTRACT — you are L1
- You OWN this one slice end to end. You must NOT expand into `verification-class.ts`, `capability-probe.ts`, capability manifests, or env-knob documentation — other agents own those.
- You must NOT re-decide the overall audit goal or its classification rules; they are fixed above.
- You MAY nest L2 subagents if the work genuinely splits (e.g. inventory versus cross-repo search), dispatched as PARALLEL SIBLINGS IN ONE MESSAGE. Depth cap 5. You must then WAIT for every child you spawn using `get_delegation_status(..., wait_ms: 55000)`, re-armed until each is terminal — an unwaited child is a silent result.
- Do not manufacture parallelism by splitting a chain.

HEARTBEAT (best effort, optional)
If `agent-liveness` is on PATH, run `agent-liveness beat` once. If it refuses with `NO KEY` that is EXPECTED (`AGENT_LIVENESS_KEY` is not injected in this stack): report it once in your final report and continue. Never invent a key, never fake a beat, never treat a heartbeat verdict as evidence about your own liveness.

OUTPUT FORMAT — return exactly these sections, compact, no preamble:
## Slice A - inventory
## Slice A - ownership comments (quoted)
## Slice A - drift candidates
## Slice A - cross-repo search results
## Slice A - forbidden-path literals
## Slice A - verdict
The verdict section is ONE line: `CANDIDATES: <n>` followed by the strongest candidate in a few words, or `CANDIDATES: 0 - no genuine independent owners`.
