Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn your own subagents (depth <= 5) — one per doc class is ideal. Do NOT commit, do NOT run `git add`, do not restart services, do not write to `data/`.

## FILE OWNERSHIP
You own `test/doc-rot-truth.test.ts` ONLY. You REPORT every fix; you apply none outside that file.

## CONTEXT: a previous attempt at this gate was PARKED, and why you must not repeat it
A prior doc-rot gate was written and then deliberately NOT wired into `test:unit`, because **its own anti-vacuity (MUTATION) tests failed** — the checkers were not proven falsifiable. A gate nobody can trust is worse than no gate: it blocks CI on noise and gets deleted. So your FIRST obligation is that every checker you ship is PROVEN RED by mutating the thing it claims to check. Do that before anything else.

## THE FRICTION
Doc rot is active here and the gates only catch NUMERIC claims, not narrative ones. The worst live instance was a unit-file comment block arguing for `User=me` sitting directly above a line saying `User=ui2api` — measurably false, trusted, and would have walked the next reader back into the incident it described. That one is now fixed, and your gate must be able to catch its like.

## YOUR TASK
1. **`test/doc-rot-truth.test.ts`**, derived from the code, never a hardcoded snapshot. Priority order of assertions:
   - **No unit file argues for a value it does not set.** Parse every `scripts/ops/units/*.service`; for each `User=`, `Environment=K=V`, `ExecStart=`, assert the surrounding COMMENT block does not state a different value for that same key. Strip `#` comments before matching, and match on real key/value forms, not loose prose words.
   - **Every `ExecStart` references a path that exists** (in the repo, or on the box).
   - **No doc names a CLI subcommand the CLI does not dispatch** — extend the existing `test/ci-contract-doc-commands.test.ts` idea to `docs/DEPLOY.md`, `README.md`, and the `scripts/ops/*.sh` usage strings.
   - **No doc claims a port / data dir / install target that contradicts the unit files or `deploy.sh`** (`9797`, `9222`, `/opt/ui2api`, `UI2API_DATA_DIR`).
   - **MATCH BEHAVIOUR, NOT PROSE.** Three gates in this repo were false-red in one day because they matched text where the property was behaviour: a single-line regex missing a helper indirection; `split("rsync")[1]` picking the wrong block; splitting on the WORD `rsync` and counting comment lines as commands. Anchor on invocation/structure; where a claim can only be checked by prose, do not pretend to check it.
2. **REPORT every rot instance**, `file:line`, the stale text, and the exact corrected replacement derived from the code. Rank by how badly each would mislead a reader. Do NOT fix files owned by others.
3. State clearly which docs you checked and found CORRECT, so the coverage claim is honest.

## RULES
- Every finding must be VERIFIED against the code. If you cannot prove it stale, label it `unverified` and do not report it as a defect.
- Every checker must have a MUTATION RED in your report.
- `npm run typecheck` stays at 0. Do not run the full suite.

## REPORT BACK
- Ranked rot instances, worst first, `file:line` + corrected text.
- Your gate: `tests`/`pass`/`fail` + a mutation red for EVERY checker (this is the acceptance bar).
- Docs checked and found correct.
- Real counts.
