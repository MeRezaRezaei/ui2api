You are an L2 search lane in /home/me/Documents/projects/ui2api. Your job is ONE narrow SEARCH, then a report. Do NOT fix anything. Do NOT edit any file.

## CONTEXT

This repo has a defect class where a single FACT is asserted in more than one place and the copies drift. One already found: a CLI command's wrong flag written in one doc and the right flag in another.

## YOUR NARROW SLICE (yours alone)

**A CLI COMMAND, FILE PATH, or ENV-VAR NAME written out in BOTH a doc and in code (or in two docs), where one could change without the other.**

## METHOD

1. Enumerate the CLI command surface from CODE: read the command dispatcher in `src/cli.ts` (grep for the command table / switch). Produce the real list of commands and, for each, its real flags. Note: a prior bug was `profile import <host> [--account email]` documented in a scan hint while the code actually reads `--identity` — that class is real, hunt for more of it.
2. For each command + flag, `grep -rn` the command name across `AGENTS.md`, `README.md`, `docs/*.md`, `.agents/skills/ui2api/**`, `CHANGELOG.md`, `CONTRIBUTING.md`. Any doc line that states a flag/usage form which does NOT match the code's real flag is a REAL candidate. Report the doc's claimed form and the code's real form side by side.
3. Do the same for FILE PATHS that docs promise: `data/sessions/<host>/<slug>/state.json`, the sessions/vault dir, `capabilities/<id>/` package layout, `sites/` build output, the chrome owner profile path, `~/.config/ui2api-chrome`, the daemon state file. For each, find every doc that asserts it and every code constant that builds it (`grep -rn` the path segments). Report any divergence.
4. Do the same for ENV-VAR NAMES: `UI2API_*`. Find every place a knob NAME is written as a literal. Classify each site:
   - the reader in `src/`/`scripts/` (OWNER — not a duplicate)
   - a doc row in `AGENTS.md`'s knob table (candidate only if the doc's stated PURPOSE/DEFAULT disagrees with the code, or the doc names a knob the code does not read)
   - a test that hard-codes the literal string instead of importing the owner's exported name const (REAL candidate — this is the drift risk)
   - a comment in another module that names the knob
   Report only the REAL ones (test-hard-codes, or doc-disagrees).
5. Note: `test/env-knob-truth.test.ts` and `test/ci-contract-knob-cites.test.ts` and `test/ci-contract-doc-commands.test.ts` already exist and may pin some of this. Check what they cover and say so — do NOT report a fact that is already machine-pinned (that is owned). But DO report where a pin exists yet still leaves a gap (e.g. it pins the file exists but not the value, or it pins a subset of commands).

## DELIVERABLE — final message, plain text:

Ranked list of REAL duplicated facts. For each:
- FACT: the command+flag, path, or knob name, quoted
- OWNERS: every `file:line` asserting it (2+ required; say "single owner" and drop otherwise)
- DRIFT: one CONCRETE edit to one owner that leaves the other wrong. Name the edit and the wrong resulting behaviour (e.g. "renaming the flag in cli.ts leaves AGENTS.md telling the operator to type a flag that is silently ignored"). "Could differ" is NOT acceptable.
- ALREADY-PINNED? yes/no + the pinning test file if yes
- RANK 1..N by blast radius (does a wrong doc line make an operator's command silently do the wrong thing? does a wrong knob name silently weaken a trust posture?) × likelihood of drift
- VERDICT REAL or WEAK + why

Negative results are valuable. Do not manufacture candidates. Every command `timeout -k 5 <secs> <cmd>`. Do not edit anything. Do not run the test suite. Do not read .brain/**.
