You are child level **L2**. You own ONE artifact: a false claim in `/home/me/Documents/projects/ui2api/docs/ONBOARDING.md` about the `generate` CLI. Fix it, or prove the report wrong.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`docs/ONBOARDING.md`), start time, and that first action's timestamp.

## Context
`docs/ONBOARDING.md` is this project's end-user onboarding document ("copy-paste v1 flow"). It is the first thing a new user reads, so a false command in it sends them down a path that does not work.

## THE DEFECT — a documented CLI flag that the CLI does not implement
`docs/ONBOARDING.md` claims `generate --acp` emits an `acp.ts` file.

**The CLI does not do that.** An independent verification pass established: `src/cli.ts` calls `generate(map, root)` with **no options**, and the `opts.skill` path is only ever taken by a test. The ACP server is reached a different way (via the hub runtime's ACP mode, e.g. `hub run --acp` — verify the exact real command yourself in `src/cli.ts` and `src/hub/`, and check whether an ACP surface is reachable another way, such as the generated `ui2api` ACP entry point or `plugin serve`).

**Required fix:** correct the document so a new user's command works. If the ACP surface is real but reached differently, say how, with the real command. If a `--acp` flag was *intended* but never wired, do NOT document an intention — either report the missing flag as a finding, or document the reachable path. Never leave a flag in the docs that the CLI rejects or ignores.

## Also sweep for the SAME defect class in this file
While you are in `ONBOARDING.md`, check **every** command, flag, path, and file name it mentions against the code. This repo has a documented history of docs drifting from the CLI, so assume there is more than one. For each claim, verify it exists:
- every CLI subcommand and flag: check against `src/cli.ts`
- every file path it tells a user to create or read: check it exists or is genuinely produced by a command
- every npm script it references: check `package.json`
- every endpoint or env var it names

Fix in place what is wrong and **report every instance you fixed**, each with the evidence. A doc that is 90% right and silently wrong in three places is worse than one that was uniformly wrong, because the reader stops checking.

**A hard constraint on this file:** it is onboarding prose for humans. Do not turn it into a machine-checked surface and do not restructure it. Match its existing voice and its existing command-block style.

## Rules
- Fix ONLY `docs/ONBOARDING.md`. Do NOT edit `src/**`, `test/**`, `scripts/**`, `skills/**`, `AGENTS.md`, `README.md`, `docs/decisions.md`, `.brain/**` (except your registry line), or `package.json`.
- Do NOT `git add`, commit, or push.
- **Do NOT "fix" `src/cli.ts` by adding an `--acp` flag.** Your scope is the DOCUMENT. If the flag is genuinely missing from the code, that is a finding to report — implementing it is a separate decision.
- If a doc claim turns out to be TRUE, say so and change nothing — do not manufacture a change to look productive.
- Every command carries `timeout -k 5 <secs>`. Scratch under `/tmp/codeg-acp/` only.

## Verify before reporting
1. Show the real ACP reachability: `timeout -k 5 30 grep -nE '"generate"|acp' src/cli.ts` and whatever `src/hub/` shows — enough that a reader could follow it.
2. `timeout -k 5 30 grep -n "acp" docs/ONBOARDING.md` — after your fix, nothing may claim a non-existent flag.
3. For EVERY command you left in the file, prove it exists: run a batch `timeout -k 5 30 grep -c '<subcommand>' src/cli.ts` over the subcommand names you find in the doc, and report any that return 0.
4. `timeout -k 5 30 npm run check:verbatim 2>&1 | tail -1` — OK (the doc may be cited by the verbatim corpus).
5. `timeout -k 5 180 npx tsx --test test/skills-truth.test.ts` — report the real count.
6. `timeout -k 5 180 npx tsx --test test/doc-numbers-truth.test.ts` — must pass (it pins documented figures; do not introduce or remove one).
7. `timeout -k 5 30 git diff --stat docs/ONBOARDING.md` — and confirm you changed no other file.

## Return
Terse: the before/after of the ACP claim; a table of every doc claim you checked with TRUE/FALSE and the evidence; every instance you fixed; every instance you deliberately left alone and why; and each verification output. If the `--acp` flag really is missing from the code, state that plainly as a finding for the parent to decide on.
