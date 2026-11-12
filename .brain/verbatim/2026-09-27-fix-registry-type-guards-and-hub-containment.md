Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Four other agents are working in this SAME tree concurrently — you own EXACTLY these two files and must not touch any other:
  test/registry.test.ts, test/hub-store-containment.test.ts

## CONTEXT

The repo just gained `tsconfig.test.json` + `npm run typecheck`, which compiles `src/` + `test/` + `scripts/` for the FIRST time. Nothing under `test/` was ever typechecked, so errors that had been accumulating invisibly for months surfaced at once. Your two files hold the errors that need JUDGEMENT rather than annotation — they sit on security- or truth-shaped gates, where "make the type go away" and "the test is right" are very different answers.

## `test/registry.test.ts` — 3 errors, ALL at line 265
- 2× `TS18047: 'c' is possibly 'null'`
- 1× `TS2345: Argument of type 'string | undefined' is not assignable to parameter of type 'string'`

The shape is `malicious.filter(validManifestCapability).map((c) => …)`. `validManifestCapability` is the **GOAL 61 read-side filter**, applied in production to HOSTILE input: a malformed installed manifest capability entry (null / primitive / id-less) must be filtered out per-entry instead of throwing and killing the whole `/registry` build for every consumer. This is a security-shaped boundary: a predicate that fails to narrow the type it guards usually means the predicate is not doing its job as a type guard, or that filtering by one shape and consuming by another has drifted apart.

**Do the real work:**
1. Read `validManifestCapability` in `src/` — its signature, its return type, its body. Is it declared as a type predicate (`x is T`)? If it returns a plain `boolean`, then `.filter()` cannot narrow, and that is a REAL finding about the production API: the function's contract promises something its signature does not deliver.
2. Read the test's fixture array at/around line 265 — what are the `malicious` entries, and what does the map body actually do with `c`?
3. Decide which is true: (a) the production predicate should be a type guard and the test is exposing a real API weakness — then fix the signature in `src/` (a one-line `x is RegistryCapability` annotation) and SAY SO clearly, because that changes a production type; or (b) the test consumes the filtered value more loosely than the filter guarantees — then fix the test honestly. Whichever it is, the assertion's INTENT must be preserved: the test exists to prove hostile manifest entries are dropped rather than crashing the registry build.
4. Prove it: MUTATION-PROVE the resulting fix. Temporarily feed a hostile entry that the filter should drop and confirm the test still catches it; and confirm the test goes red if the filter is bypassed. Capture real red output.

**IMPORTANT — do not undo a recent, deliberate change in this file.** `test/registry.test.ts` was just updated: a pin named "refuses chat claims for exactly the /v1-unservable packages (GOAL 34 named 10, GOAL 147 added 1)" now includes `google-ai-search` in its literal, because `google-ai-search` was removed from the chat surface (its profile is composer-less, its manifest declares no `*_chat` capability, and its runner is a loginGated short-circuit — so `/v1/models` was advertising a chat model with no chat tool). That pin and its surrounding gate-derived assertions MUST keep passing. Do not weaken it, do not re-add `google-ai-search` to the chat surface, and do not invent a `google_ai_search_chat` capability.

## `test/hub-store-containment.test.ts` — 3 errors
- 2× `TS2300: Duplicate identifier 'readFileSync'` at lines 3 and 6 — a duplicate `node:fs` import. Trivial, but check the two imports do not also duplicate something else (`node:path` is commonly duplicated too).
- 1× `TS2345` at line 173: a function VALUE of type `(port: number) => string` is passed where a `string` is expected. **This one is NOT trivial and may be a real bug.** The name of the test is "hub store containment" — it is about the hub's bind posture (`UI2API_HUB_BIND`, loopback `127.0.0.1` by default because the package inventory is LAN-visible on a wider bind). Passing a function where a host/port string is expected suggests the test may be asserting on something OTHER than what it names — e.g. asserting against `String(fn)` or a `.source` slip, or genuinely passing a port number as a function. Read the surrounding assertions carefully and determine what the test is ACTUALLY checking about containment. If it turns out the assertion is vacuous or checks the wrong thing, say so loudly and fix it to check the real property — a containment test that does not test containment is worse than no test. This is the same disease class as a test that asserts `assert.ok(true)`.

## RULES
- A type assertion (`as X`) is legitimate ONLY where the code is provably correct and the type is under-specified. It is NOT a way to silence a mismatch between a test's expectation and reality.
- Do NOT weaken compiler strictness. No `strict: false`, no blanket `@ts-ignore`, no tsconfig edits.
- Do NOT weaken or delete any existing assertion. A type fix that changes runtime behaviour is a BUG, not a fix.
- If you change `src/`, list it separately in your report with full justification — this is a production change, not a test fix.
- New/edited pins go inside real top-level `test(...)` — never inside a bare `describe` body.
- Do not run the full suite (CI's lane). Do not launch a browser. Do not commit.

## VERIFY — report REAL numbers, never invent them
- `npm run typecheck` — report the count before and after. Your 6 errors must be GONE. Other files' errors belong to other agents; say how many remain overall.
- `npx tsc -p tsconfig.json` → must still exit 0.
- `npx tsx --test --test-timeout=120000 test/registry.test.ts` and the same for `test/hub-store-containment.test.ts` — report real `tests`/`pass`/`fail`. `registry.test.ts` was 11/11 green before you started; it must still be.

## REPORT BACK
- `registry.test.ts:265`: which side was wrong — the production predicate's signature or the test's consumption? How you proved it. What you changed in `src/` if anything, and why that is correct rather than convenient.
- `hub-store-containment.test.ts:173`: what the assertion was ACTUALLY checking, whether it was checking the right property, and what you did about it. Be blunt if the test was vacuous.
- Mutation evidence: real red output for each file, and confirmation you restored any temporary change.
- Real typecheck before/after, per-file test counts, tsc result.
