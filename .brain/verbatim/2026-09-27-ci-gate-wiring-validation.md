Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Four other agents are working in this tree concurrently.

## OWNERSHIP
You may create ONE new test file: `test/gate-wiring.test.ts`. Do NOT edit any existing file. Read-only everywhere else.

## THE SITUATION — and why a new gate is needed

This repo has a documented, repeated history of gates that were correct but **never ran**, or that ran only in the author's mind. Three real instances:
1. **GOAL 145**: six test files existed on disk that NO npm script ran. Their gates were real and were simply never executed in CI. Six green gates that meant nothing.
2. **The `doc-numbers-truth` regression**: its test-file count regexed the `package.json` script STRING instead of `readdir`-ing the directory, so it was self-referential on exactly the axis it claimed to protect — a file missing from the script was invisible to the pin guarding it. (That one is already fixed; it is the precedent for what you are about to build.)
3. **CI had not compiled this project since pipeline 196** because a `build` job died on `git clone --depth 1` + a pinned sha, and `verify` was SKIPPED. The gates were fine; the wiring was broken; nothing noticed for three pipelines.

A fourth class is about to be added and is the one you are here for: several gates/configs were wired in the last hour and are **not yet proven end-to-end**:
- `npm run typecheck` was added to the `build` job of BOTH `.gitlab-ci.yml` and `.github/workflows/ci.yml`
- `test/host-independence-gate.test.ts` was added to `scripts["test:unit"]` in `package.json`
- `UI2API_GH_LIVE: "1"` was added to both CI configs (gating the credential-leak gate's live `gh` half)
- the chat-surface count was folded through 9 doc sites, each of which is supposed to carry a DATED measurement plus the command that re-derives it
- `README.md` claims a hermetic unit-test file count that must equal the real `test:unit` list

**None of that is proven by anything that runs on a clean machine.** The pins that exist guard the docs and the file lists, but nothing guards the WIRING OF THE WIRING — that a gate named in a CI config is a real file, that a CI step names a script that exists, that no knob is set in one config and forgotten in the other.

## YOUR TASK — build `test/gate-wiring.test.ts`

It must mechanically assert, deriving everything from disk (never a hardcoded list, or it will rot exactly like the pins it replaces):

1. **Every script path named in a CI config exists in the repo.** Parse `.gitlab-ci.yml` and `.github/workflows/ci.yml` for the shell/npm steps and check any `test/…`, `src/…`, `scripts/…`, `.gitlab/…` path they reference actually exists. This is the class that would have caught the wigolo clone helper being referenced before it existed, or a test file renamed out from under a CI step.
2. **Every `npm run <script>` in either CI config is a real script in `package.json`** — and conversely, a script that a CI config INVENTS (e.g. `npm run typecheck` when no such script exists) must fail. Use the repo's existing YAML-reading approach: check whether `package.json`'s deps include a YAML parser, or whether the configs are simple enough to scan textually; if you need YAML, do NOT add a dependency — a tolerant line scanner is acceptable, but say in a comment why it is safe here.
3. **Cross-config parity for env knobs.** `UI2API_REGISTRY_LIVE` and `UI2API_GH_LIVE` are set in both configs. Any `UI2API_*` knob that appears in one config and not the other is a divergence — EXCEPT ones you can justify (report those rather than failing on them). This is the knob that was set in one file and would silently be missing in the other.
4. **Every `test/*.test.ts` on disk is named by `test:unit`** — read the existing `testFilesOnDisk()` / `unrunTestFiles()` helpers from `test/doc-numbers-truth.test.ts` and REUSE them rather than reimplementing (import them; that file exports them for exactly this). If a future pin duplicates that logic, two pins rot independently.
5. **Every `test/*.test.ts` on disk is named by AT LEAST ONE npm script** — not just `test:unit`. A file run only by a bespoke script can still be forgotten in CI.
6. **Each CI config runs the gate chain the project claims it runs.** Derive the expected chain from the documented one (build → typecheck → verbatim gates → integration → unit) and assert each config contains each step, so a config cannot quietly stop running the verbatim-completeness gate — the corpus gate is explicitly described in the repo as "part of the human-free chain: a change that leaves .brain/ inconsistent must fail the pipeline, not a person".

## DESIGN CONSTRAINTS — these are the whole point

- **Every rule must be falsifiable, and you must PROVE each one by mutation.** A gate you have never seen red is a guess. For each rule, perturb something real (temporarily point a CI step at a nonexistent file; temporarily rename a script; temporarily delete a knob line), capture the REAL red output naming the offender, then restore — and show `git status --short` clean for those files afterwards. Report every red output. A self-test that feeds the predicate synthetic input is good, but it does not replace the real-file mutation.
- **Derive from disk.** Use `readdirSync` / `readFileSync` for every list. Follow the idiom at `test/doc-numbers-truth.test.ts:46-52` and its exported helpers.
- **Be careful about false positives.** A gate that fires on legitimate wiring trains people to ignore it, which is worse than no gate. Run your scan, examine every hit, and justify or eliminate each one. Report what you found and what you allow-listed, with a named reason per entry.
- If the gate needs an allow-list, key entries by CONTENT (a snippet), not by line number — a line-scoped entry in this repo went stale within minutes under a concurrent edit, which is a lesson already paid for once.
- Assertions inside real top-level `test(...)`. NEVER inside a bare `describe` body — this repo's rule: a pin nobody counts is a pin nobody reads.

## RULES
- Do NOT edit any existing file. You are adding coverage, not changing behaviour.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Do not run the full suite (CI's lane). Do not launch a browser. Do not commit.

## VERIFY
- `npx tsx --test --test-timeout=120000 test/gate-wiring.test.ts` — real `tests`/`pass`/`fail`.
- `npx tsc --noEmit` and `npm run typecheck` → clean (ignore errors in files you do not own; four agents are editing other test files concurrently).
- `npm run check:verbatim` → pass.

## REPORT BACK
- Every rule, what it derives from disk, and how it would have caught a real historical instance (name it: GOAL 145's six unrun files, or the doc-numbers self-reference, or the skipped verify job).
- The real red output for EVERY mutation, and confirmation each perturbation was restored (`git status`).
- Any allow-list entry with its named reason.
- Any wiring gap you DISCOVER in the live configs — this is important output: a real one would be a genuine finding about the project's CI, not just a test result.
- Real test counts, both tsc results, verbatim gate.
