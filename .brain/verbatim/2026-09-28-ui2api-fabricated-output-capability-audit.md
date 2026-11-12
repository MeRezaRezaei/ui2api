Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn your own subagents (depth <= 5) — one per package/site is ideal. Do NOT commit, do NOT run `git add`, do not write to `data/`, do not restart services.

## FILE OWNERSHIP
You own NO existing file. You may create `test/capability-untested-critical-path.test.ts` and reports under `scripts/audit/`. Do NOT modify any existing `test/**`, `src/**`, `scripts/ops/**`, `.brain/**`, `AGENTS.md`, `README.md`, `package.json`, or CI config. If a fix needs one, REPORT the exact change.

## THE FRICTION — this project's doctrine is "never fabricate", and nothing proves it
This project drives 33 packaged sites through one browser and holds a hard rule: **never fabricate traffic, never synthesize an answer.** The gates are extensive but overwhelmingly STRUCTURAL — they prove a runner is wired to a manifest, that a profile parses, that a recipe is shaped. Very little proves a capability runner actually produces the thing it claims.

**The worst case to hunt:** a runner that could return a plausible-looking FAKE, or an empty result treated as success, and still pass every gate. That would violate the project's core doctrine while the suite stayed green. Find out whether any can.

Measure, do not assume. For every capability declared in every `capabilities/*/manifest.json`:
1. Is there a test that would FAIL if that runner silently returned an empty result, a hardcoded string, or a fabricated answer?
2. Which capabilities have a runner but NO behavioural test at all?
3. Which are documented as `verified` in the docs, yet have no test keyed to the OUTPUT — only to wiring?
4. Which are honestly blocked/login-gated (legitimate, and must be reported as such, not "fixed")?

Deliverable: a ranked table — capability, site, has-behavioural-test (y/n), output-verified (y/n), risk — and the top 10 by blast radius.

## WRITE ONE GATE closing the worst cluster
`test/capability-untested-critical-path.test.ts` must assert the PROPERTY, not a count:
- for the highest-risk cluster, assert a runner CANNOT return a fabricated or empty answer as a success — an empty/placeholder result must be a FAILURE, not a pass;
- assert a capability claiming `verified` in its docs has at least one assertion keyed to its OUTPUT shape, not merely its wiring;
- anti-vacuity: it must FAIL if the capability list it inspects is empty, and if the assertion is neutered. Show the reds.
- **Do NOT pin a ratio like "all 33 covered".** Some are honestly login-gated, so that pin would be red today and forever, and a permanently-red gate gets deleted. Assert the property; report coverage honestly.

## RULES
- Never fabricate. Report gaps; do not paper them.
- `npm run typecheck` stays at 0. Do not run the full suite. No browser.

## REPORT BACK
- Lead with the ranked top-10 table.
- **Which capabilities could return a FAKE answer and still pass today** — the headline.
- Your gate: `tests`/`pass`/`fail` + mutation reds.
- What you could not measure, and why.
