You are an L3 inventory agent working in /home/me/Documents/projects/ui2api (a TypeScript repo). Your ONE job is a READ-ONLY investigation of CI plumbing. Do not edit, write, or create any file. Do not run git add/commit/push/checkout/stash/reset. Read-only only.

GOAL: establish exactly what MACHINE-READABLE CI signal already exists in this repo — things a later gate could assert against — specifically anything that records WHICH suites ran, or any per-run status/verdict artifact, and anything that currently reads CI output back.

INVESTIGATE, in this order:

1. `.gitlab-ci.yml` — read it COMPLETELY. Report: every job name, its `script`/`after_script`/`artifacts`/`rules`/`needs` blocks, how `npm test` (integration) and `npm run test:unit` are invoked, which jobs have `allow_failure: true`, what `deploy` depends on (`needs`/`rules`), and whether ANY job publishes/reads an artifact or report file. Quote the exact YAML of every job that touches the test lanes and of the deploy job's dependency wiring.

2. `scripts/ci/` — list the directory, then read every file in it (they are shell/node scripts). For each, report in 2-4 lines: what it checks, what it reads, what it writes (if anything), and whether it writes a machine-readable file (json/junit/marker). Pay special attention to any script that already reads job output, job status, or writes a summary/report artifact.

3. GitHub workflows: `.github/workflows/` — list and read them. Are they a redundant lane? Do they do anything with test results/artifacts?

4. Search the whole repo (excluding node_modules, .git, .test-sites, sites/, dist/) for existing marker/report/artifact conventions that CI or tests already use. Run greps for:
   - `process.exit(0)` and `process.exit(1)` across `test/`, `scripts/`, `src/` — list every occurrence with path:line and what it guards
   - `junit`, `report.json`, `results.json`, `summary.json`, `GITHUB_OUTPUT`, `CI_JOB_STATUS`, `--out-file`, `writeFileSync` inside `scripts/ci/`
   - `needs:artifacts`, `artifacts:reports`, `dotenv`
   - any file that writes a "verdict" or "status" file
5. Look for an existing "gate" convention in `test/`: the repo has files named `*-gate.test.ts` and `gate-wiring.test.ts`. Read `test/gate-wiring.test.ts` and report EXACTLY what it asserts and what files it pins. This matters because I want to extend an existing gate rather than invent one. Also list all `test/*gate*.test.ts` files and give one line each on what each gates.
6. Report whether ANY existing mechanism already distinguishes "suite skipped" from "suite passed" anywhere in the repo. If not, say so plainly.

Every command you run must be bounded: `timeout -k 5 <secs> <cmd>`. If a command exits 124, report it as a named failure. Never print secret material (no tokens, no .env values, no credential file contents) — if you encounter a credential, just note its path and that you did not print it.

OUTPUT: structured markdown, under 400 lines, with exact paths, line numbers and quoted YAML. Be precise and do not speculate — mark UNKNOWN where you could not determine something, and say why.
