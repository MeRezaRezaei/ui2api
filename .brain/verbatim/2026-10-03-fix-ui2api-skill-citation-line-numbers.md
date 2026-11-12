You are child level **L2**. You own ONE artifact: two off-by-one line citations in the ui2api skill family. Fix them, or prove the report wrong.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`skills/ui2api-chat/SKILL.md` + `skills/ui2api-capabilities/SKILL.md`), start time, and that first action's timestamp.

## Context
The skills are prose assertions about code, cited as `path/file.ts:line`. An independent verifier walked all 70 citations, found them ~95% true, and found exactly **two off-by-one** citations. Fixing them is cheap; leaving them teaches a reader to distrust every citation in the family, which is the rot this family exists to prevent.

## THE TWO FINDINGS
1. `src/runtime/session-store.ts:852` — should be **853**. The cited symbol is `CONSUMER_ACCOUNT_FIELDS`, which is the wire-shape allow-list `["account","capturedAt","usable"]`. Find the real line yourself and cite it.
2. `src/runtime/capability-probe.ts:66` — should be **67**. Verify what is actually on each line before you change anything, and cite the line that really holds the claim.

## While you are in these two files — ONE more thing the verifier noted (do NOT fix, just report)
`skills/ui2api-chat/SKILL.md` reportedly contains a comment-derived claim: that `/accounts` entries are `{account, capturedAt, usable?}` **rather than** the `{slug, identity, host, source}` shape asserted in `http.ts`'s own comment. The verifier confirmed the WIRE shape is the allow-list one. So the skill may be right while a source comment in `http.ts` is stale. **Confirm which is true, and REPORT the stale comment with its file:line as a separate finding** — do NOT edit `src/prompt/http.ts`; a source comment is outside your scope and belongs to a separate decision.

## Rules
- Fix ONLY line citations inside `skills/ui2api-chat/SKILL.md` and `skills/ui2api-capabilities/SKILL.md`. Do NOT edit `src/**`, `test/**`, `docs/**`, `package.json`, `scripts/**`, `.brain/**` (except your registry line), `skills/README.md`, `skills/ui2api/SKILL.md`, or `skills/ui2api-operate/SKILL.md`. (Sibling agents own the last two.)
- Do NOT `git add`, commit, or push.
- Prefer a CLEANER citation over a merely corrected one: if the claim does not need an exact line, cite `path/file.ts` alone. The repo's own knob-pin lesson is that a line-exact pin teaches maintainers to skip the file when it drifts — a disclosed, softer pin is better than a precise wrong one.
- Gate rules still bind you: frontmatter EXACTLY `name` + `description`; no bare counts; the contract line `Derive live state; never trust a count in this file.` stays verbatim; every code claim cites a `path/file.ts`; any `UI2API_*` name must exist as a literal in `src/**` or `scripts/**`; any route token must be a real registered route; any site id must resolve to a real `capabilities/<id>/` dir or a `BUILTIN_PROFILES` key.
- Every command carries `timeout -k 5 <secs>`. Scratch under `/tmp/codeg-acp/` only.

## Verify before reporting
1. For each corrected citation, show the real content of BOTH the cited line and the line you moved to: `timeout -k 5 30 sed -n '850,856p' src/runtime/session-store.ts` and `timeout -k 5 30 sed -n '64,70p' src/runtime/capability-probe.ts` (adjust to the real ranges).
2. `timeout -k 5 180 npx tsx --test test/skills-truth.test.ts` — 13/13 (or whatever the count is by then; report the real number and note if a sibling changed it concurrently).
3. Frontmatter of both files — exactly `['name','description']`.
4. Contract line present once in each: `timeout -k 5 30 grep -c "Derive live state; never trust a count in this file." skills/ui2api-chat/SKILL.md skills/ui2api-capabilities/SKILL.md`.
5. No bare counts: `timeout -k 5 30 grep -nE '[0-9]+ (chat models|packages|verified sites|builtins|capabilit)' skills/ui2api-chat/SKILL.md skills/ui2api-capabilities/SKILL.md` — nothing.
6. `timeout -k 5 60 npm run check:verbatim 2>&1 | tail -1`.
7. `git status --short` — confirm you touched ONLY your two files (plus the registry line).

## Return
Terse: before/after for each citation with the proving output, whether you kept an exact line or dropped to a file-level pin and why, your finding on the stale `http.ts` comment (file:line + what it should say), and every verification output.
