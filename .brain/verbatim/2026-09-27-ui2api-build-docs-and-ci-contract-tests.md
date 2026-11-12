Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Four other agents are working in this tree concurrently.

## OWNERSHIP
You may create NEW test files named `test/ci-contract-*.test.ts`. Do NOT edit any existing file — not `package.json`, not the CI configs, not `src/`, not existing tests, not any doc. Read-only everywhere else. If you find a real defect in a file you do not own, REPORT it with file:line and the evidence; that is valuable output.

## THE GAP
This repo pins the RUNTIME contract meticulously and the BUILD/DOCS/CI contract hardly at all. A documented history proves the cost: **GOAL 145** — six `test/*.test.ts` files existed that NO npm script ran, so six real gates never executed; a self-referential pin that counted test files by regexing the `package.json` script string rather than `readdir`-ing the directory, invisible on exactly the axis it guarded; and CI not compiling the project for three pipelines because a `build` job died and `verify` was SKIPPED.

There is a whole layer a consumer and a maintainer depend on that nothing mechanically checks.

## YOUR TASK — cover, deriving every fact from disk (never hand-typed, or it rots like the pins it replaces)

1. **Every `npm run <script>` the project's own docs tell a human to run actually exists in `package.json`.** Scan `README.md`, `AGENTS.md`, `docs/*.md` for `npm run <name>` and `npx tsx src/cli.ts` invocations; assert each named script exists and each referenced `src/` path exists. This is the discipline already applied to test files, extended to the commands a person is TOLD to run. A doc saying `npm run verify` when no such script exists is worse than no doc.
2. **The documented CLI commands exist in the real CLI.** AGENTS.md has a `## Commands` block (`prompt`, `promptd`, `analyse`, `profile …`, `requirements`, `install …`, `hub`, `serve`, `remap`, `generate`, `chrome start|status|stop`, …). Assert each documented subcommand is actually dispatched by `src/cli.ts`. The MORE VALUABLE direction is the reverse: a command that is dispatched but UNDOCUMENTED. **Read `test/cli-command-coverage.test.ts` FIRST** — it may already cover this; extend or complement rather than duplicate, and say what it does and does not cover.
3. **The `UI2API_*` knob table in AGENTS.md is complete and its `file:line` cites are real.** The table is described in AGENTS.md as machine-pinned, with a "read at" column pointing at `file:line`, and the repo's stated rule is that a knob added to the code without a doc row fails the suite. Assert: (a) every `UI2API_*` read in `src/`+`scripts/` has a doc row; (b) every doc row's cited FILE exists and the cited line still contains that knob. For (b) prefer asserting the file contains it, and report line drift as informational if a strict line check is too brittle — your call, but justify it. **`test/env-knob-truth.test.ts` may already cover (a): check before writing anything and do not duplicate it.**
4. **The documented `capabilities/` counts are true.** AGENTS.md says 34 dirs on disk / 33 packages, with `hunyuan-yuanbao/` being a deliberately-skipped legacy dir carrying no manifest. Assert that against `readdir` + a manifest count. If the number itself is already covered by `test/doc-numbers-truth.test.ts`'s `realPackageCount()`, do NOT duplicate — instead assert the EXCEPTION still holds: exactly one dir lacks a manifest, and it is the one named.

## DESIGN CONSTRAINTS — the whole point
- **Every rule falsifiable, and PROVEN red by mutation on a REAL file**, then restored with `git status --short` clean. Perturb a real doc line, a real cite, a real count; capture the REAL red output naming the offender; report every one. A gate never seen red is a guess. A synthetic self-test is good but does not replace the real-file mutation.
- **Derive from disk**: `readdirSync`/`readFileSync` for every list, following the idiom at `test/doc-numbers-truth.test.ts:46-52`. Reuse its exported helpers where they exist.
- **Beware false positives.** A gate that fires on legitimate content trains people to ignore it — worse than no gate. Run your scan, examine every hit, justify or eliminate each. A doc legitimately mentioning a flag-gated command is not a violation.
- If you need an allow-list, key entries by CONTENT, not line number — a line-scoped entry in this repo went stale within minutes under a concurrent edit, a lesson already paid for once.
- Assertions inside real top-level `test(...)`. NEVER inside a bare `describe` body — this repo's rule: a pin nobody counts is a pin nobody reads.

## RULES
- Do NOT edit any existing file. You are adding coverage only.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Do not run the full suite (CI runs it in the background now). Do not launch a browser. Do not commit.

## VERIFY
- Your new file(s): real `tests`/`pass`/`fail`.
- `npx tsc --noEmit` and `npm run typecheck` → clean (ignore errors in files you do not own; four agents are editing others).
- `npm run check:verbatim` → pass.

## REPORT BACK
- Every rule, what it derives from disk, and which HISTORICAL failure it would have caught — name it.
- What an existing test already covered, so you did not duplicate it — name the file, and what it does and does not cover.
- The real red output for EVERY mutation, plus confirmation each perturbation was restored.
- Any allow-list entry with its named reason.
- **Any real drift you DISCOVER in the docs, the CLI surface, the knob table or the package counts** — a documented command that does not exist, a knob cited at a line that moved, a count that is wrong, a command that exists but is undocumented. This is your most valuable output: a real finding here is a genuine defect, not just a test result.
- Real test counts, both tsc results, verbatim gate.
