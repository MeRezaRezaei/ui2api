You are child level **L2**. You own ONE artifact: two stale comments in `/home/me/Documents/projects/ui2api/src/prompt/http.ts`. Fix them, or prove the report wrong.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`src/prompt/http.ts`), start time, and that first action's timestamp.

## Context
`src/prompt/http.ts` is the daemon's HTTP surface. A new family of agent skills (`skills/*/SKILL.md`) documents this wire contract for AI agents, and a gate (`test/skills-truth.test.ts`) checks those skills against the code. An independent verification pass found that **the skills are right and two comments in `http.ts` are wrong** — the comments advertise an internal data shape as if it were the consumer wire shape, so an agent reading the source would learn the wrong contract.

## THE DEFECTS — COMMENTS ONLY
Both comments claim served account rows look like `{slug, identity, host, source, capturedAt}` (variants of it).

**The truth:** the wire shape is the allow-list `["account","capturedAt","usable"]`, exported as `CONSUMER_ACCOUNT_FIELDS` in `src/runtime/session-store.ts`. Every served row is passed through `withAccountVerdict` → `defineWireProjection`, which installs a non-enumerable `toJSON` projecting the row down to exactly those fields. `{slug, identity, host, source}` is the **internal** `StoredAccount` index-row shape and is **never serialized** to a consumer.

Two sites to correct:
1. A comment near the `/accounts` handler that reads something like `GET /accounts?site=gemini -> { site, accounts: [{slug, identity, capturedAt, source}] }`.
2. The **file-header route map** near the top of the file, which claims `/capabilities/<site>` (or a neighbouring route) returns `accounts:[{slug,identity,host,source,capturedAt}]`.

**Required fix:** correct both comments to the real wire shape, and make each one name its authority — the cleanest form cites `CONSUMER_ACCOUNT_FIELDS` so the next reader can verify in one hop instead of trusting a hand-typed shape. State which fields are always present and which are conditional (the third field is optional — verify that yourself rather than assuming).

## Rules
- **COMMENTS AND WHITESPACE ONLY.** This is the single most safety-critical file in the repo (auth gate, SSRF-adjacent surface, every route). Do NOT change a single executable token: no identifier, no string, no control flow, no type, no format string. Verify your diff touches only comment lines before you report — `git diff -U0 src/prompt/http.ts` and confirm every changed line is a comment.
- Do NOT edit `src/runtime/session-store.ts`, any `skills/**` file, `test/**`, `docs/**`, `AGENTS.md`, `package.json`, or `.brain/**` (except your registry line). Sibling agents own several of those right now.
- Do NOT `git add`, commit, or push.
- Before editing, confirm the real shape yourself: read `CONSUMER_ACCOUNT_FIELDS`, `defineWireProjection` and `withAccountVerdict` in `src/runtime/session-store.ts`, and check whether any OTHER comment in `http.ts` repeats the wrong shape (fix those too if they do — same file, same defect class; report each one).
- Every command carries `timeout -k 5 <secs>`. Scratch under `/tmp/codeg-acp/` only.

## Verify before reporting
1. `timeout -k 5 30 git diff -U0 src/prompt/http.ts` — show the diff; EVERY changed line must be a comment. If any line lacks `//` or `*`, you have broken the rule: revert that hunk.
2. `timeout -k 5 30 grep -n "CONSUMER_ACCOUNT_FIELDS" src/runtime/session-store.ts` and show the declaration.
3. `timeout -k 5 30 grep -nE "slug.*identity.*(host|source)" src/prompt/http.ts` — must return nothing (no comment may still advertise the internal shape).
4. `timeout -k 5 180 npx tsc --noEmit` — clean (the src tree).
5. `timeout -k 5 180 npx tsc --noEmit -p tsconfig.test.json` — clean (the test tree).
6. `timeout -k 5 180 npx tsx --test test/skills-truth.test.ts` — report the real count and result.
7. `timeout -k 5 180 npx tsx --test test/consumer-abstraction-gate.test.ts` — this is the gate that asserts the exact field list; it MUST still pass. Run it even though you changed no executable code.
8. `timeout -k 5 180 npx tsx --test test/capability-dispatch.test.ts` — 31/31.
9. `timeout -k 5 60 npm run check:verbatim 2>&1 | tail -1`.

## Return
Terse: every comment line you changed (before/after), the proof the wire shape is what you say it is, whether you found additional instances of the same defect, confirmation that every changed line is a comment, and each verification output.
