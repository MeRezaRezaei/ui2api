Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn your own subagents (depth <= 5) — one per doc class is ideal. Do NOT commit, do NOT run `git add`, do not restart services, do not write to `data/`.

## FILE OWNERSHIP
You own `test/doc-rot-truth.test.ts` ONLY. Report every fix; apply none outside that file.

## THE DISEASE YOU ARE FIGHTING, stated precisely
In one day, FIVE gates in this repo produced false reds or false greens because they **matched text where the property was behaviour**:
1. `/health` returned a literal `ok: true` with no conditional — and served it for 23 minutes while four kimi prompts failed;
2. a single-line regex `/curl[^\n]*\/health/` missed the new `http_probe /health` indirection;
3. `split("rsync")[1]` inspected whichever block happened to be second;
4. `search(/systemctl restart/)` found the ROLLBACK's restart and compared it to the main flow's build;
5. splitting on the WORD `rsync` counted three comment blocks of prose as unguarded copies of real credentials.

A **false red on a correct script is worse than no gate**, because it blocks a good deploy. A gate that counts prose as code is that failure mode.

## A PREVIOUS ATTEMPT AT THIS GATE WAS PARKED at `.brain/parked-gates/doc-rot-truth.test.ts` (6 pass / 4 fail). Read it first — its failures were its own MUTATION proofs misbehaving, i.e. the checkers were not proven falsifiable. That is the acceptance bar: **every checker must land a real, load-bearing mutation red before you ship it.**

## YOUR TASK
`test/doc-rot-truth.test.ts`, derived from the code, never a hardcoded snapshot:
- **No unit file argues for a value it does not set.** Parse each `scripts/ops/units/*.service`; for every `User=`, `Environment=K=V`, `ExecStart=`, assert the surrounding COMMENT does not state a different value for that key. Strip `#` comments before matching, and match real key/value forms — not loose prose words. (The live instance this must catch: a comment block arguing for `User=me` sitting above `User=ui2api`. That is now fixed, so prove your checker still fires on a synthetic copy of that shape.)
- **Every `ExecStart` references a path that exists** (repo, or the box).
- **No doc names a CLI subcommand the CLI does not dispatch** — extend `test/ci-contract-doc-commands.test.ts` to `docs/DEPLOY.md`, `README.md`, and `scripts/ops/*.sh` usage strings.
- **No doc claims a port / data dir / install target contradicting the unit files or `deploy.sh`** (`9797`, `9222`, `/opt/ui2api`, `UI2API_DATA_DIR`).
- Anchor on invocation/structure. Where a claim can only be checked by prose, do not pretend to check it — say so instead.

Then REPORT every rot instance with `file:line`, the stale text, and the corrected replacement derived from the code, ranked by how badly each misleads a reader. Do NOT fix files owned by others. State which docs you checked and found CORRECT.

## RULES
- Every finding VERIFIED against the code. If you cannot prove it stale, label it `unverified` — do not report it as a defect.
- Every checker needs a load-bearing mutation red in your report.
- `npm run typecheck` stays at 0. Do not run the full suite.

## REPORT BACK
- Ranked rot instances, worst first, `file:line` + corrected text.
- `tests`/`pass`/`fail` + a mutation red for EVERY checker (the acceptance bar).
- Docs checked and found correct.
- Real counts.
