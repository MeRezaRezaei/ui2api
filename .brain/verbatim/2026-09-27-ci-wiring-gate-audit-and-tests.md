Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Four other agents are working in this tree concurrently.

## RESIDUE YOU INHERIT — read this first, it saves you starting over
A previous agent worked this exact task and was INTERRUPTED before reporting. It left TWO untracked files, ~993 lines, written but NEVER RUN and NEVER VERIFIED:
  `test/gate-wiring.test.ts` — 618 lines
  `test/helpers/ci-contract-scan.ts` — 375 lines
Treat them as a draft from someone who knew the codebase. Read them critically, run them, and decide what to keep. They may not compile, may encode wrong assumptions, or may overlap rules another agent was writing. **Do not adopt them on faith and do not discard them — audit them, and say in your report what you kept, changed and dropped, and why.**

## OWNERSHIP
You own those two files. You may also create `test/gate-wiring-*.test.ts`. Do NOT edit any EXISTING other `test/*.test.ts`, nor `package.json`, nor the CI configs, nor `src/`, nor any doc.

## WHY YOU EXIST
This repo has a documented history of gates that were CORRECT but never RAN, or ran only in the author's mind. Three real instances:
1. **GOAL 145**: six `test/*.test.ts` files existed on disk that NO npm script ran. Six green gates that meant nothing.
2. **A self-referential pin**: `test/doc-numbers-truth.test.ts` counted test files by regexing the `package.json` script STRING instead of `readdir`-ing the directory — so a file missing from the script was invisible to the very pin guarding it. Already fixed; it is the precedent.
3. **CI had not compiled the project since pipeline 196.** A `build` job died with `fatal: reference is not a tree` because the config did `git clone --depth 1` then checked out a PINNED sha — compatible only while the pin happened to BE the tip. Upstream moved and `verify` was SKIPPED. Three pipelines went by before anyone read the CI state.

The class generalises: **the wiring of the wiring.** Several gates and knobs were added recently and are not yet proven end-to-end — `npm run typecheck` in BOTH CI configs, `test/host-independence-gate.test.ts` in `scripts["test:unit"]`, `UI2API_GH_LIVE: "1"` in both configs, the chat-surface count folded through 9 doc sites, and `README.md`'s hermetic unit-test file count.

## YOUR TASK — make that layer mechanical
Every fact DERIVED from disk, never hardcoded, or it rots exactly like the pins it replaces.

1. **Every script path named in a CI config exists in the repo.** Parse `.gitlab-ci.yml` and `.github/workflows/ci.yml` for shell/npm steps; check any `test/…`, `src/…`, `scripts/…`, `.gitlab/…` path referenced actually exists. This is the class that would catch a helper referenced before it existed, or a file renamed out from under a CI step.
2. **Every `npm run <script>` in either CI config is a real `package.json` script** — and a config that INVENTS one must fail. Do NOT add a YAML dependency: check whether the project already has a parser available; otherwise a tolerant line scanner is fine, but say in a comment why it is safe for these two files.
3. **Cross-config env-knob parity.** `UI2API_REGISTRY_LIVE` and `UI2API_GH_LIVE` are set in BOTH configs. Any `UI2API_*` knob in one and not the other is a divergence — except ones you can justify, which you must REPORT rather than fail on. This is the knob that gets set in one file and silently forgotten in the other.
4. **Every `test/*.test.ts` on disk is named by `test:unit`.** REUSE the existing exported helpers `testFilesOnDisk()` / `unrunTestFiles()` / `testFilesNamedByUnitScript()` from `test/doc-numbers-truth.test.ts` — they exist for exactly this and are exported. Import them; a second implementation rots independently.
5. **Every `test/*.test.ts` on disk is named by AT LEAST ONE npm script**, not only `test:unit` — a file run solely by a bespoke script can still be forgotten in CI.
6. **Each CI config runs the documented gate chain**: build → typecheck → verbatim gates → integration → unit. Derive the expected chain and assert each config contains each step, so a config cannot quietly stop running the verbatim-completeness gate — described in the repo as "part of the human-free chain: a change that leaves .brain/ inconsistent must fail the pipeline, not a person".

## DESIGN CONSTRAINTS — the whole point
- **Every rule falsifiable, and you must PROVE each one red by mutation on a REAL file**, then restore and show `git status --short` clean for it. Perturb a real CI step (point it at a nonexistent file), a real script name, a real knob line; capture the REAL red output naming the offender; report every one. A self-test on synthetic input is good but does NOT replace the real-file mutation.
- **Derive from disk**: `readdirSync`/`readFileSync` for every list, following the idiom at `test/doc-numbers-truth.test.ts:46-52`.
- **Beware false positives.** A gate that fires on legitimate wiring trains people to ignore it — worse than no gate. Run your scan, examine every hit, justify or eliminate each. Report what you allow-listed, with a named reason per entry.
- If you need an allow-list, key entries by CONTENT (a snippet), NOT line number — a line-scoped entry in this repo went stale within minutes under a concurrent edit, a lesson already paid for once.
- Assertions inside real top-level `test(...)`. NEVER inside a bare `describe` body — this repo's rule: a pin nobody counts is a pin nobody reads.

## RULES
- Do NOT edit any existing file outside the two you own. You are adding coverage, not changing behaviour.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Do not run the full suite (CI runs it in the background now). Do not launch a browser. Do not commit.

## VERIFY
- `npx tsx --test --test-timeout=120000 test/gate-wiring.test.ts` — real `tests`/`pass`/`fail`.
- `npx tsc --noEmit` and `npm run typecheck` → clean (ignore errors in files you do not own; four agents are editing others).
- `npm run check:verbatim` → pass.

## REPORT BACK
- Every rule, what it derives from disk, and which HISTORICAL failure it would have caught — name it (GOAL 145's six unrun files, the doc-numbers self-reference, or the skipped verify job).
- **Your audit of the inherited 993-line draft**: what you kept, what you changed, what you dropped, and why. If it was unsalvageable, say so plainly — that is a useful finding, not a failure.
- The real red output for EVERY mutation, plus confirmation each perturbation was restored.
- Any allow-list entry with its named reason.
- **Any real wiring gap you DISCOVER in the live configs** — a real one is a genuine defect in the project's CI, not just a test result, and that is your most valuable output.
- Real test counts, both tsc results, verbatim gate.
