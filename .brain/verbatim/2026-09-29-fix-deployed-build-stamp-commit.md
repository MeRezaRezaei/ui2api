You are an L2 agent. Do EXACTLY the narrow task below. Do not re-plan, do not widen scope, do not spawn subagents.

REPO: /home/me/Documents/projects/ui2api (bash + TypeScript)

CHILD LEVEL: L2. You do this one thing, then report.

THE OPERATING DOCTRINE — non-negotiable:
- Every command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure you report.
- Never ask a question whose answer is in the code — find it and print it.
- Do NOT run the full `npm run test:unit` or `npm test`.
- Do NOT `git commit`, `git push`, `git add`, or any broad `git checkout`/`git stash`. The tree is shared.
- Do NOT actually run `scripts/ops/deploy.sh` — it restarts systemd services and would restart the production daemon. You are making the change, not performing a deploy.

=== THE TASK: make the deployed build stamp carry the real commit ===

A new module `src/runtime/build-info.ts` was just added. It resolves the running build's identity through a 3-step chain, first hit wins:
1. `build-stamp` — reads `build-info.json` written **next to the compiled module** by `npm run build` (a post-`tsc` step in `package.json` writes `dist/runtime/build-info.json` from `git rev-parse HEAD` + `git status --porcelain`).
2. `git-worktree` — walks up from the module's own directory for `.git` and reads real HEAD (the `tsx` dev path).
3. `unknown` — `commit: null` with a named reason.

THE GAP, already identified and flagged by the agent that built it: **`scripts/ops/deploy.sh` rsyncs the source tree with `--exclude '.git/'` into `/opt/ui2api`, then runs `npm ci && npm run build` INSIDE the target.** The target has no `.git`, so `git rev-parse HEAD` there returns null and the deployed `build-info.json` will carry `commit: null` — honest, but useless: the whole point is that a consumer can tell which build is answering. Measured fact you should re-verify: `/opt/ui2api` has no `.git`.

WHAT TO DO:
1. Read `src/runtime/build-info.ts` and `scripts/ops/deploy.sh` (especially the staging rsync around lines 350-375 and the `npm ci + build` step right after). Confirm the gap yourself with the commands, do not take this description on faith.
2. Make the deploy write the REAL commit into the target before/around the build, so the deployed stamp is truthful. `deploy.sh` runs from the REPO (which does have `.git`), so it can resolve HEAD itself. Choose the mechanism that is simplest and most honest:
   - the stamp is written after `npm run build` in the target, from the deploy script's own `git -C "$REPO_DIR" rev-parse HEAD`, OR
   - the build is given the commit through a build-time channel.
   **Prefer the first unless you find a concrete reason the second is better.** Note: any new `UI2API_*` ENV name read in `src/` or `scripts/` requires a row in the `AGENTS.md` knob table (machine-pinned by `test/ci-contract-knob-cites.test.ts` — a read with no row FAILS, and a row with no read also FAILS). `AGENTS.md` is NOT yours to edit. So if you introduce a new env name, you must report the exact required row instead of adding it, and prefer a route that needs no knob at all.
3. The stamp must be REGENERATED on every deploy (a stale stamp describing the previous release is worse than none). Prove that by reading the deploy flow and stating where the write happens relative to `npm run build` and relative to the service restart.
4. THE FAILURE MODE TO AVOID, and it is the important one: if the commit cannot be resolved, the deploy must NOT write a stamp that implies a known build. It must either omit the file (so the chain falls through to `unknown` with its named reason) or write an explicitly-unknown stamp. **Never write a stamp whose `commit` is a placeholder, a literal string like "unknown-but-committed", or a value copied from the previous release.**
5. The rollback path (`scripts/ops/deploy.sh`'s rollback, which restores a previous tree and rebuilds) must behave the same way — read it and say whether your change covers it or whether the rollback leaves a stamp describing the wrong tree. If it does not cover it, that is a finding to report, not necessarily something to fix in a script you have not read end to end.

VERIFY (bounded, and WITHOUT running a real deploy):
- `timeout -k 5 30 bash -n scripts/ops/deploy.sh` → exit 0
- `timeout -k 5 200 npx tsc --noEmit` → exit 0
- `timeout -k 5 240 npm run build` → exit 0, and then `timeout -k 5 20 cat dist/runtime/build-info.json` — report its content
- SIMULATE the deployed shape honestly, without touching `/opt/ui2api`: copy the repo to a temp dir under /tmp, REMOVE `.git` from the copy, run the build there, and show what `build-info.json` contains. That is the exact condition the deploy creates, and it is the measurement that proves whether your fix works. Clean the temp dir up afterwards.
- If you changed the build stamp writer's schema, re-run `timeout -k 5 200 npx tsx --test test/build-identity-and-health-stuckness.test.ts` and report the counts.

BOUNDS:
- ONLY modify `scripts/ops/deploy.sh`, and `src/runtime/build-info.ts` ONLY if the fix genuinely belongs in the resolution chain rather than in the deploy script. Do NOT touch `package.json`, `AGENTS.md`, any `test/**` file, `docs/**`, or `.brain/**`.
- If the honest fix requires a new env knob (and therefore an `AGENTS.md` row), prefer NOT to, and report the row you would need if you did.

REPORT (terse, this exact shape):
- THE CONFIRMED GAP: the commands you ran and what they showed
- THE FIX: exactly what you changed in the deploy script, and why that mechanism over the alternative
- THE SIMULATED DEPLOYED RESULT: the temp-dir no-`.git` build, with the actual `build-info.json` content — this is the proof, quote it
- THE STALENESS ARGUMENT: where the write sits relative to build and restart, and why a stale stamp cannot survive
- THE UNRESOLVABLE-COMMIT BEHAVIOUR: what happens when the commit cannot be resolved, and the proof it does not write a placeholder
- THE ROLLBACK PATH: covered or not, with evidence from reading it
- bash -n, tsc --noEmit, npm run build results
- ANY NEW ENV KNOB you would need (and its exact AGENTS.md row) — or a clear statement that you needed none
- HONESTY NOTE: what you could not verify (especially: you did NOT perform a real deploy, so the running service is unchanged)
Do not claim anything you did not run.
