You are child level **L2**. You own ONE artifact: `/home/me/Documents/projects/ui2api/test/skills-truth.test.ts` — closing gaps that a verifier proved, and that a previous child already REPRODUCED but died before fixing.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`test/skills-truth.test.ts`), start time, and that first action's timestamp. Note in the line that you are the re-dispatch of a child that terminated without writing.

## RESIDUE — a previous child on this exact slice already did part of the work. USE IT, DO NOT TRUST IT.
That child ran for ~195s and reported, in full: **"All four gaps reproduced exactly. Now calibrating the fixes against the real skills so I don't introduce false positives."** — and then terminated. `git diff test/skills-truth.test.ts` is **EMPTY** and the gate still reports **13 tests / 13 pass / 0 fail**. So it changed nothing.

What it DID establish, which you may rely on as a starting hypothesis (re-verify cheaply, do not re-derive from scratch):
- each of the four gaps below reproduces against the real, unmodified gate, with the exact symptoms described;
- its own concern, quoted, was that the fixes must be **calibrated against the real skills so they do not introduce false positives** — it was about to write that calibration when it died. That calibration is the hard part of this task, not the easy part.

## THE GATE
Five checks over the tracked `skills/*/SKILL.md` family: frontmatter shape + name/dir agreement; routes registered; knobs exist as literals; site ids resolve; no bare counts + a required contract line. Every expected set is derived from the repo at test time, never hand-typed. 730 lines, 13 tests including mutation tests. Read it fully before editing, and imitate `test/doc-numbers-truth.test.ts` and `test/ci-contract-knob-cites.test.ts`.

**The gate's strongest property, which a verifier explicitly praised, is that it has NO FALSE POSITIVES** — three differently-styled honest skills each returned zero violations. **You must not regress that.** House precedent for a gate that cries wolf (`test/ci-contract-knob-cites.test.ts`): soften a pin into a disclosed, non-regressing bound rather than removing it. **Narrow a check; never delete one.**

## THE GAPS TO CLOSE

**GAP 1 (MED) — comment-only knob passes.** `knobsInCode` matches literals anywhere in `src/**`, including COMMENTS: a planted `// TODO: honour UI2API_PROBE_COMMENT_ONLY` yields no violation. So a skill can name a knob nothing reads — the exact lie this check exists to catch. Exclude comment content from the derivation. Two hard constraints: (a) do not lose a REAL knob — the set is currently 67, and you must report the count before and after and explain any difference; (b) do not strip a knob that legitimately lives inside a template literal or a runtime string. Report the number of comment-only knobs you excluded as a disclosed diagnostic, the way the repo discloses counts rather than hiding them.

**GAP 2 (MED) — a site id with NO manifest passes.** `resolvableSiteIds` counts any `capabilities/*/` directory, so `capabilities/hunyuan-yuanbao/` (the repo's deliberately manifest-less legacy dir) passes; a skill can claim a site is usable when no package is installed. Require a real `capabilities/<id>/manifest.json`, OR a key of the imported `BUILTIN_PROFILES` — the second arm must keep working (`google-ai-search` is a real profile id with no such dependency on the arm).

**GAP 3 (LOW) — the count regex misses phrasings.** These PASS but should not: `"the 33-package inventory"`, `"the 22-model surface"`, `"two dozen packages"`, `"a couple of dozen packages"`. Cover hyphenated and spelled-out forms. Guard against false positives: honest prose like "a two-minute read" or "a dozen probes" must NOT become a count claim about the surface. If you cannot separate those safely, narrow by requiring the count word to be about the surface, and **state the residual limit honestly** rather than implying total coverage.

**GAP 4 (LOW) — CRLF fires for the wrong reason.** A CRLF skill yields `keys: []` and reports "frontmatter has no `name` key", sending the author after the wrong bug. (BOM is already handled.) Detect CRLF explicitly and say so. The gate must still FIRE on a CRLF file — just for the right reason.

**GAP 5 (MED, NEW — found by a sibling lane during the fix wave, not in the original report).** A path inside a shell command is tokenized as a route. A sibling editing `skills/ui2api-operate/SKILL.md` had to rewrite `ExecStart=/usr/bin/Xvfb` to "starts `Xvfb :99` in its `ExecStart`" because CHECK 2 read `/usr/bin/Xvfb` as an unregistered route token. **That is a false positive on honest, useful operational prose** — an agent documenting a systemd unit must be able to write its `ExecStart` verbatim. Fix it properly: a route token that is clearly a filesystem path (or any absolute path/URI) is not a route assertion. Confirm with the sibling's exact example that the honest form now passes AND that a fake route like `/nope-not-real` still fires.

## Rules
- Fix ONLY `test/skills-truth.test.ts`. Do NOT edit any `skills/*/SKILL.md`, `skills/README.md`, `src/**`, `scripts/**`, `docs/**`, `AGENTS.md`, `package.json`, or `.brain/**` (except your registry line). Other agents own those RIGHT NOW.
- Do NOT `git add`, commit, or push.
- Every new/strengthened check needs its own **mutation test proving it fires on bad input and stays quiet on honest input**, in the style of the existing MUTATION tests. A check with no mutation test is unproven.
- Assert inside real top-level `test(...)` calls, never a bare `describe` body — `test/assertions-are-counted.test.ts` enforces this and the repo was bitten by it.
- Failure messages name file, offending token, and where to look.
- Every command carries `timeout -k 5 <secs>`. All probe work under `/tmp/codeg-acp/`; never mutate the real `skills/` files (back up and prove restoration with `cmp` if you must).
- If you cannot close a gap safely, say so and leave that check as-is rather than shipping a check that misfires. An honest limit beats a confident false positive.

## Verify before reporting
1. `timeout -k 5 180 npx tsx --test test/skills-truth.test.ts` — all pass; report the NEW test count.
2. Each of the verifier's original probes now FIRES: comment-only knob; `--site hunyuan-yuanbao`; `"the 33-package inventory"`; CRLF frontmatter.
3. GAP 5 both ways: `/usr/bin/Xvfb` (and an absolute path generally) is accepted; `/nope-not-real` still fires.
4. **Re-run the false-positive check yourself**: build honest sample skills under `/tmp/codeg-acp/` in at least three styles (prose-heavy, table-heavy, folded-description), including one that writes a systemd `ExecStart` and one that mentions file paths, and prove ZERO violations for each.
5. Knob count before/after, with the excluded comment-only ones listed.
6. `timeout -k 5 180 npx tsx --test test/assertions-are-counted.test.ts` · `test/gate-wiring.test.ts` · `test/doc-numbers-truth.test.ts` · `test/capability-dispatch.test.ts` — all pass.
7. `timeout -k 5 180 npx tsc --noEmit -p tsconfig.test.json` — clean.

## Return
Terse, and do not stop mid-sentence: for each of the FIVE gaps — reproduced?, what changed, proof it fires. Then knob counts, the false-positive re-check, every verification output, and any limit you could not close. If you run out of budget, report what you FINISHED first and what you did not — a partial report with an honest boundary is required, a mid-thought fragment is not.
