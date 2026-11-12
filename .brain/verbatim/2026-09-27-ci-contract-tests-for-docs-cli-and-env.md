Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Four other agents are working in this tree concurrently.

## OWNERSHIP
You own NEW test files named `test/ci-contract-*.test.ts`. Do NOT edit any existing file — not `package.json`, not the CI configs, not `src/`, not existing tests. Read-only everywhere else.

## THE PROBLEM YOU ARE ADDRESSING — a project with a documented history of gates that never ran

This repo has been bitten THREE times by the same class, and each time the gates themselves were fine — the WIRING was broken:
1. **GOAL 145**: six `test/*.test.ts` files existed on disk that NO npm script ran. Six real gates that were never executed in CI. Green, and meaningless.
2. **A self-referential pin**: `test/doc-numbers-truth.test.ts` counted test files by regexing the `package.json` script STRING instead of `readdir`-ing the directory — so a file missing from the script was invisible to the very pin guarding it. Already fixed; it is the precedent.
3. **CI had not compiled the project since pipeline 196.** A `build` job died with `fatal: reference is not a tree` because the config did `git clone --depth 1` and then checked out a PINNED sha — compatible only while the pin happened to be the tip. Upstream moved, and the `verify` job was SKIPPED entirely. Three pipelines went by before anyone read the CI state.

The class generalises beyond test files, and that is what you are here for: **this repo pins the RUNTIME contract meticulously and the BUILD/CI contract not at all.** There is a whole layer of facts a consumer and a maintainer depend on that nothing mechanically checks:
- `package.json` `scripts` vs what a person is told to run (README, AGENTS.md, `docs/ONBOARDING.md`).
- The documented command surface — AGENTS.md has a `## Commands` block listing `npm run build`, `npx tsx src/cli.ts <cmd>`, `npm test`, `npm run test:unit`, and the full `UI2API_*` knob table with a "read at" file:line column.
- The `capabilities/` package count (33 dirs carrying a `manifest.json`, out of 34 on disk — `hunyuan-yuanbao/` is a deliberately-skipped legacy dir with no manifest).

## YOUR TASK — build a small set of `test/ci-contract-*.test.ts` files

Choose the split; two or three files is fine. Every fact must be DERIVED from disk, never hand-typed, or it will rot exactly like the pins it replaces.

Cover, at minimum:

1. **Every `npm run <script>` that the project's own documentation tells a human to run actually exists in `package.json`.** Grep `README.md`, `AGENTS.md`, `docs/*.md` for `npm run <name>` and `npx tsx src/cli.ts` invocations and assert each named script exists and each referenced `src/` path exists. This is the same discipline already applied to test files, extended to the commands a person is TOLD to run. A doc that says `npm run verify` when no such script exists is worse than no doc.
2. **The documented CLI commands exist in the real CLI.** AGENTS.md documents a `## Commands` block (`prompt`, `promptd`, `analyse`, `profile …`, `requirements`, `install …`, `hub`, `serve`, `remap`, `generate`, `chrome start|status|stop`, …). Assert each documented subcommand is actually dispatched by `src/cli.ts` — grep its dispatch and fail naming any command that is documented but absent, or (the more valuable direction) note any that are dispatched but undocumented. Read `test/cli-command-coverage.test.ts` FIRST: it may already cover part of this, in which case extend or complement it rather than duplicating.
3. **The `UI2API_*` knob table in AGENTS.md is complete and its file:line cites are real.** The table is explicitly described in AGENTS.md as machine-pinned, with a "read at" column pointing at `file:line`. A knob added to the code without a doc row is supposed to fail the suite; the reverse — a doc row whose `file:line` no longer contains the knob — is drift nobody checks. Assert: (a) every `UI2API_*` read in `src/`+`scripts/` has a doc row, and (b) every doc row's cited file exists and the cited line still contains that knob (allow a small line-tolerance and say what you used, or better, assert the file contains it at all and report line drift as informational if a strict line check is too brittle — your call, justify it). **A repo test may already exist for (a): check `test/env-knob-truth.test.ts` before writing anything, and do not duplicate it.**
4. **The documented `capabilities/` counts are true.** AGENTS.md says 34 dirs on disk / 33 packages. Assert it against a `readdir` + manifest count. If the number in the prose is already covered by `test/doc-numbers-truth.test.ts`'s `realPackageCount()`, do NOT duplicate — instead check the OTHER half (the 34-vs-33 discrepancy is a deliberate documented exception; assert the EXCEPTION is still true, i.e. exactly one dir lacks a manifest and it is the one named).

## DESIGN CONSTRAINTS — the whole point
- **Every rule must be falsifiable and you must PROVE it red by mutation on a real file**, then restore and show `git status --short` clean. A gate you have never seen red is a guess. Perturb a real doc line, a real cite, a real count, and capture the real red output naming the offender. Report every one.
- **Derive from disk.** `readdirSync`/`readFileSync` for every list, following the idiom at `test/doc-numbers-truth.test.ts:46-52`.
- **Beware false positives.** A gate that fires on legitimate content trains people to ignore it, which is worse than no gate. Run your scan, examine every hit, justify or eliminate it. If a doc legitimately mentions a command that is gated behind a flag, that is not a violation.
- If you need an allow-list, key entries by CONTENT not line number — a line-scoped entry in this repo went stale within minutes under a concurrent edit, a lesson already paid for once.
- Assertions inside real top-level `test(...)`. NEVER inside a bare `describe` body — this repo's rule: a pin nobody counts is a pin nobody reads.

## RULES
- Do NOT edit any existing file. You are adding coverage only.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Do not run the full suite (CI's lane). Do not launch a browser. Do not commit.

## VERIFY
- Your new file(s): real `tests`/`pass`/`fail`.
- `npx tsc --noEmit` and `npm run typecheck` → clean (ignore errors in files you do not own).
- `npm run check:verbatim` → pass.

## REPORT BACK
- Every rule, what it derives from disk, and which HISTORICAL failure it would have caught — name it (GOAL 145's six unrun files, the doc-numbers self-reference, the skipped verify job, or a new one you found).
- What you found ALREADY covered by an existing test, so you did not duplicate it — name the file and say what it does and does not cover.
- The real red output for EVERY mutation, plus confirmation each perturbation was restored.
- Any allow-list entry with its named reason.
- **Any real drift you DISCOVER in the docs or the CLI surface** — a documented command that does not exist, a knob cited at a line that moved, a count that is wrong. This is the most valuable output of your task; a real finding here is a genuine defect, not just a test result.
- Real test counts, both tsc results, verbatim gate.
