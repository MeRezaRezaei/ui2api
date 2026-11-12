Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn your own subagents (depth <= 5) — one per package/site is ideal, that is the fastest decomposition. Do NOT commit, do NOT run `git add`, do not write to `data/`, do not restart services.

## FILE OWNERSHIP
You own NO existing file. You may create `test/capability-output-truth.test.ts` and new files under `scripts/audit/`. Do NOT modify any existing `test/**`, `src/**`, `scripts/ops/**`, `.brain/**`, `AGENTS.md`, `README.md`, `package.json`, or CI config. If a fix needs one of those, REPORT the exact change.

## THE FRICTION, and it is the most dangerous one in this repo
This project has an absolute doctrine: **never fabricate traffic, never synthesize an answer.** Its 33 capability runners drive real sites. The gates are extensive (1500+ tests) but overwhelmingly STRUCTURAL — they prove a runner is wired to a manifest, that a profile parses, that a recipe is shaped. Very little proves a runner actually does the thing it claims.

**The worst possible defect in this codebase is a runner that returns a plausible-looking FAKE answer and passes every gate.** Find whether that is possible today.

## YOUR TASK
For every capability declared in every `capabilities/*/manifest.json`:
1. Is there a test that would FAIL if that runner returned an empty result, a hardcoded string, or a fabricated answer? Distinguish: wired (proves dispatch) vs behavioural (proves output) vs output-verified (proves the OUTPUT SHAPE is right).
2. Which runners have NO behavioural test at all?
3. Which are marked `verified` in the docs while the evidence is only structural?
4. **Which capabilities could return a fake or empty answer and still pass today?** This is the headline deliverable — be exhaustive.

Produce a ranked table: capability, site, has-behavioural-test, output-verified, risk (blast radius × likelihood). Top 10 is the deliverable.

## THEN WRITE ONE GATE closing the worst cluster: `test/capability-output-truth.test.ts`
Assert the PROPERTY, not a count:
- for the highest-risk cluster, assert a runner CANNOT return a fabricated or empty answer as a success — an empty/placeholder result must be a FAILURE, not a pass;
- assert a capability claiming `verified` in its docs has at least one assertion keyed to its OUTPUT shape, not merely its wiring;
- anti-vacuity: it FAILS on an empty capability list, and when the assertion is neutered. Show the reds.
- **Do not pin a ratio like "all 33 covered"** — that is red-today-and-forever if 2 are honestly login-gated. Assert the property; report coverage honestly instead.

## RULES
- Never fabricate. Report gaps, do not paper them.
- `npm run typecheck` stays at 0. Do not run the full suite. No browser.

## REPORT BACK
- Lead with: which capabilities could return a FAKE answer and still pass today.
- The ranked top-10 table.
- Your gate: `tests`/`pass`/`fail` + mutation reds.
- What you could NOT measure, and why.
