You are child level **L2**. You own ONE artifact: `/home/me/Documents/projects/ui2api/test/skills-truth.test.ts` — closing FOUR gaps an independent verifier proved in it. Fix them, or prove each report wrong.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`test/skills-truth.test.ts`), start time, and that first action's timestamp.

## Context
This gate keeps a family of agent SKILLS honest. Five checks: frontmatter shape + name/dir agreement, routes registered, knobs exist as literals, site ids resolve, no bare counts + a contract line. Every expected set is derived from the repo at test time, never hand-typed. It is 730 lines with 13 tests (including mutation tests) and currently passes 13/13. Read it fully before editing, and imitate the house style of `test/doc-numbers-truth.test.ts` and `test/ci-contract-knob-cites.test.ts`.

**A verifier praised its single strongest property: NO FALSE POSITIVES.** Three differently-styled honest skills each returned zero violations. **You must not regress that.** The repo's precedent for a gate that cries wolf is `test/ci-contract-knob-cites.test.ts`: it softened a line-exact pin into a file pin plus a disclosed, non-regressing drift count rather than removing the pin. **Narrow a check; never delete it.**

## THE FOUR GAPS (each reproduced by the verifier against the real gate)

**GAP 1 (MED) — a comment-only knob passes.** `knobsInCode` matches literals anywhere in `src/**`, including COMMENTS. The verifier planted `// TODO: honour UI2API_PROBE_COMMENT_ONLY` in a scratch `src/` file and the gate returned no violation. A skill can therefore name a knob that nothing actually reads — which is precisely the lie this check exists to catch. Fix: exclude comment content when deriving the knob set. Be careful NOT to break a knob that genuinely only appears near a comment, and do not accidentally strip a knob that lives inside a template literal or a string that must be read at runtime — verify against the real 67-knob set before and after, and report the count both times.

**GAP 2 (MED) — a site id with NO manifest passes.** `resolvableSiteIds` counts any `capabilities/*/` directory, so the repo's own deliberately-manifest-less `capabilities/hunyuan-yuanbao/` passes. A skill can claim a site is usable when it is not actually an installed package. Fix: a resolvable site id should require a real `manifest.json` (a `capabilities/<id>/manifest.json`), or be a key of the imported `BUILTIN_PROFILES`. Note the legitimate case: `google-ai-search` is a real builtin/profile id, so the BUILTIN_PROFILES arm must keep working.

**GAP 3 (LOW) — the count regex misses phrasings.** These all PASSED but should not: `"the 33-package inventory"`, `"the 22-model surface"`, `"two dozen packages"`, `"a couple of dozen packages"`. The existing mutation test only covers the space-separated digit form. Fix the pattern to catch hyphenated and spelled-out forms. Watch for false positives: an honest sentence like "the answer is a two-minute read" or "a dozen probes" must NOT become a count claim about the surface — if you cannot separate those safely, narrow by requiring the count word to be about the surface, and report the residual limit honestly rather than pretending coverage is total.

**GAP 4 (LOW) — CRLF fires for the WRONG REASON.** A CRLF-line-ending skill yields `keys: []` and fires with "frontmatter has no `name` key", which sends the author hunting the wrong bug. (A BOM is already handled correctly.) Fix: detect CRLF explicitly and say so. Also confirm the gate still FIRES on a CRLF file — it must, just for the right reason.

## Rules
- Fix ONLY `test/skills-truth.test.ts`. Do NOT edit any `skills/*/SKILL.md`, `skills/README.md`, `scripts/`, `docs/`, `.brain/` (except your registry line), or `package.json`.
- Do NOT `git add`, commit, or push.
- Every check you add MUST get its own **mutation test proving it fires on a bad input and stays quiet on an honest one**, in the style of the existing MUTATION tests. A new check with no mutation test is an unproven check.
- Assert inside real top-level `test(...)` calls, NEVER in a bare `describe` body — the repo was bitten by that (`tests 0` while gating fine) and `test/assertions-are-counted.test.ts` enforces it.
- Keep every failure message naming the file, the offending token, and where to look.
- Every command carries `timeout -k 5 <secs>`. All scratch/probe work under `/tmp/codeg-acp/`; never mutate the real `skills/` files (if you must, back up and prove restoration with `cmp`).

## Verify before reporting
1. `timeout -k 5 180 npx tsx --test test/skills-truth.test.ts` — every test passes; report the new count.
2. Reproduce each of the verifier's four probes against your FIXED gate and show each now fires: comment-only knob; `--site hunyuan-yuanbao`; `"the 33-package inventory"`; CRLF frontmatter.
3. **Re-run the verifier's Q3 false-positive check yourself**: build two or three honestly-written sample skills (prose-heavy, table-heavy, folded-description) under `/tmp/codeg-acp/`, and prove the gate reports ZERO violations for each. This is the property that must not regress.
4. `timeout -k 5 180 npx tsx --test test/assertions-are-counted.test.ts` and `test/gate-wiring.test.ts` and `test/doc-numbers-truth.test.ts` — all pass.
5. `timeout -k 5 180 npx tsc --noEmit -p tsconfig.test.json` — clean.
6. `timeout -k 5 180 npx tsx --test test/capability-dispatch.test.ts` — 31/31 (you touched nothing there; prove it).

## Return
Terse: for each of the four gaps, whether you reproduced it, what you changed, and the proof it now fires; the knob-set count before and after (must not have lost real knobs); your false-positive re-check result; every verification output; and any limit you could not close, stated plainly rather than papered over.
