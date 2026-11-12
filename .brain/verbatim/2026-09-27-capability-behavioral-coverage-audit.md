Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn your own subagents (depth <= 5) — one per package/site is ideal. Do NOT commit, do NOT run `git add`, do not write to `data/`, do not restart services.

## FILE OWNERSHIP
You own NO existing file. You may create `test/capability-untested-critical-path.test.ts` and you may create NEW files under `scripts/audit/`. Do NOT modify any existing `test/**`, `src/**`, `scripts/ops/**`, `.brain/**`, `AGENTS.md`, `README.md`, `package.json`, or CI config. If a fix needs one of those, REPORT the exact change instead.

## THE FRICTION — untested critical paths, ranked by blast radius
This project drives 33 packaged sites through one browser. The gates are extensive (1500+ tests) but they are overwhelmingly STRUCTURAL: they prove a runner is wired to a manifest, that a profile parses, that a recipe is shaped. Very little proves the **capability runners actually do the thing** they claim.

Measure, do not assume. For every capability declared in every `capabilities/*/manifest.json`:
1. Is there a test that would FAIL if that capability's runner silently returned an empty result, a hardcoded string, or a fabricated answer? (This project has a hard doctrine: never fabricate traffic, never synthesize an answer. A runner that could return a plausible-looking fake and pass is the worst case.)
2. Which capabilities have a runner but NO behavioural test at all?
3. Which capabilities are declared in a manifest, wired to a runner, and marked `verified` in the docs — but have no test that could detect a regression in the OUTPUT?
4. Are there capabilities whose docs claim `verified` while the gate evidence is only structural?

Produce a ranked table: capability, site, has-behavioural-test (y/n), output-verified (y/n), risk. The top 10 by blast radius is the deliverable.

## THEN WRITE ONE GATE that closes the worst cluster
`test/capability-untested-critical-path.test.ts` must assert the PROPERTY, not the count:
- for the highest-risk cluster, assert that a runner CANNOT return a fabricated or empty answer as a success — i.e. that an empty/placeholder result is a failure, not a pass;
- assert that a capability claiming `verified` in its docs has at least one assertion keyed to its OUTPUT shape, not merely its wiring;
- **anti-vacuity**: it must FAIL if the capability list it inspects is empty, and if the assertion is neutered. Show the reds.
- **Do not hardcode a ratio that a future legitimate change will break** — a pin demanding "all 33 covered" is red-today-and-forever if 2 are honestly login-gated. Assert the property and report the coverage honestly instead.

## RULES
- Never fabricate. Report gaps, do not paper them.
- `npm run typecheck` stays at 0. Do not run the full suite. No browser.

## REPORT BACK
- Lead with the ranked top-10 table.
- Which capabilities could return a FAKE answer and still pass today. This is the headline.
- Your gate: `tests`/`pass`/`fail` + mutation reds.
- What you could not measure, and why.
