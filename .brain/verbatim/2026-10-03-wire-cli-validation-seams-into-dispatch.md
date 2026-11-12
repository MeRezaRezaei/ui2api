You are child level **L2**. You own ONE artifact: **wiring** already-written validation seams in `/home/me/Documents/projects/ui2api/src/cli.ts` into the command path. The functions exist and are correct; **nothing calls them.** Your job is narrow and specific.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`src/cli.ts` wiring), start time, and that first action's timestamp. Note you are the re-dispatch; two predecessors died here, the second leaving this residue.

## THE RESIDUE YOU ARE BUILDING ON — verify it, do not trust it
Two predecessors wrote ~290 lines of pure, exported helpers into `src/cli.ts`. **It compiles and `npx tsc --noEmit` is clean.** The exported functions are:

```
export function knownFlagsFrom(parserSource: string): Set<string>
export function numericFlagsFrom(parserSource: string): Set<string>
export function flagTokens(argv: string[]): FlagToken[]
export function unknownFlagRefusal(argv: string[]): string
export function numericFlagRefusal(argv: string[]): string
export function needsCompanionRefusal(cmd: string | undefined, arg: string | undefined, flags: Flags): string
```

**I measured the problem precisely:** `unknownFlagRefusal`, `numericFlagRefusal` and `needsCompanionRefusal` each appear **exactly once** in the file — their own definition. `flagTokens`/`knownFlagsFrom`/`numericFlagsFrom` appear 2-3 times, all internal. **So the seams are dead code: the gap is unfixed.** Confirmed live — `ui2api prompt "hi" --site duckduckgo --bogus` still ignores `--bogus` and proceeds to a real 45-second browser call.

I also spot-checked the crux and **it is handled correctly**: `flagTokens` skips a token after `VALUE_TAKING_FLAGS.has(tok)` (so a flag's value that looks like a flag is legal input) and `continue`s on any token not starting with `--` (so positionals are never flags). That is the right behavior — **preserve it.**

## YOUR TASK — exactly three wirings
Find where the CLI dispatches a command (around `main()`, where `const [cmd, arg, ...rest] = process.argv.slice(2)` is destructured) and, **before dispatch**, refuse when any of these returns a non-empty string:

1. `unknownFlagRefusal(process.argv.slice(2))` — the GOAL 215 requirement. Measured proof of the gap: `--bogus` was silently ignored and a real browser call ran.
2. `numericFlagRefusal(process.argv.slice(2))` — so `--pool-max abc` stops printing `auto` and starting the daemon.
3. `needsCompanionRefusal(cmd, arg, flags)` — so `--xhost-all` without `--assist` (which today opens a browser and reports a capture) refuses by name.

Follow the **existing** refusal convention in this file: `generateTargetRefusal` and `vaultTightenModeArg` are pure functions whose non-empty string is `throw`n by the handler. Match that shape and the house voice of their messages.

## HARD CONSTRAINTS — a regression is worse than the gap
- **The 40-flag table is a delivered, verified artifact: LIVE 40/40 today.** Your wiring must not make any working flag refuse. `knownFlagsFrom(parserSource)` derives the set **from the parser source**, which is the right mechanism — confirm the derived set actually contains all 40 and that the count in the message is truthful.
- **DO NOT resolve the `--pool-min 0` question.** GOAL 215 leaves it AMBIGUOUS on purpose; `numericFlagRefusal` must fire only on **non-numeric** input and leave `0` exactly as today. If the residue gets this wrong, fix it and say so.
- **Positionals must never be caught**: `cmd` and `arg` (`"publish"`, `"run"`, `"serve"`, `"capture"`, …) and `rest[0]` (host / URL / module). `promptTextArg` is built on `firstNonFlagArg`, so a prompt string is a positional.
- **Existing refusals must not change**: `generate --acp`/`--skill` (exit 1), `vault tighten --apply --dry-run` (exit 1), `add-all --known --interactive`.
- Keep the helpers PURE (no I/O, no `process.exit` inside them). The throwing happens at the dispatch seam.
- If you find a genuine BUG in the residue — a helper that misfires, or a missing flag in the derived set — **fix it and report it plainly**. Do not silently work around it.

## Rules
- Fix ONLY `src/cli.ts`. Do NOT edit `test/**` (a later lane owns the pins), `docs/**`, `skills/**`, `AGENTS.md`, `package.json`, or `scripts/**`.
- Do NOT `git add`, commit, or push.
- **MANDATORY WRITE DISCIPLINE:** one edit at a time, `npx tsc --noEmit` after each. Do not batch.
- Every command carries `timeout -k 5 <secs>`.

## Verify before reporting
1. `timeout -k 5 200 npx tsc --noEmit` — clean.
2. **The gap is closed — prove it by hand**, exit code + exact message: `prompt "hi" --site duckduckgo --bogus` (must refuse FAST, **no 45s browser call, no network**); `--pool-max abc` on promptd; `--xhost-all` without `--assist`.
3. **Non-regression:** `--pool-min 0` / `--port 0` / `--timeout-ms 0` unchanged; `--port` on a command that ignores it still accepted; a flag value that looks like a flag still accepted (`--site --weird`); a positional host/URL/subcommand unaffected.
4. **Existing refusals unchanged:** `generate --acp`, `generate --skill`, `vault tighten --apply --dry-run` — all exit 1, nothing written.
5. `timeout -k 5 200 npx tsx --test test/cli-silent-flag-refusal.test.ts` · `test/cli-argv.test.ts` · `test/cli-claims.test.ts` · `test/cli-command-coverage.test.ts` · `test/vault-tighten-pass.test.ts` — all pass, real counts.
6. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` — OK.
7. `timeout -k 5 30 git diff --stat` — blast radius as intended.

## Return
Terse and structured:
1. **Where you wired each of the three**, with file:line.
2. By-hand evidence for each refusal (exit code + message), and confirmation the `--bogus` case refused **without a browser call or network**.
3. The non-regression evidence, especially numeric `0` and the flag-shaped-value case.
4. Existing refusals re-verified.
5. **Any bug found in the residue**, and whether you fixed it — plus the derived known-flag count and whether it is truthful.
6. Each verification output.

Do not end mid-sentence. If you run short, deliver working wiring plus an honest statement of what is unfinished.

## First: the orchestration protocol

You are a delegated sub-agent working under this repository's orchestration protocol. That protocol — not this prompt, and not your own judgement — decides how work is planned, dispatched, judged and merged.

- `docs/ORCHESTRATION.md` — the protocol itself. Read it before you plan anything.
- `.brain/verbatim/` — the operator's own words, unedited. Read the ones bearing on your task. They outrank any summary of them, including this one.

Five obligations from it that cannot be missed:

**1. Register as your FIRST action — before reading, before planning, before any thinking out loud.** Append ONE row to the tail of `docs/agent-registry.md` in the project root (create it if absent), in exactly this shape:

`| `<agent-label>` | <LEVEL> | <rung> | <parent> | <artifact> | <started> | running |`

That is your first tool call: an agent that reads first can die in the gap between the two and leave nothing behind. codeg also writes an `agent_run` row for you, machinery-side, whatever you do — yours is the human-readable view a fresh parent reads to continue from exactly where you stopped.

**2. Your parent waits exactly 60 seconds for that row.** Inside the minute you are PROVED ALIVE, and your obligation from then on is COLLECTION, never diagnosis — never cancel a registered child for being quiet. Past the minute you are cancelled and re-dispatched, so bank your work as `wip` FIRST. A row proves you acted ONCE, never that you are still alive, so quiet is never on its own grounds to declare you dead.

**3. Reporting "done" leaves you UNEVALUATED, and evaluating you is your PARENT's duty, not yours.** Your parent must, in the same session: verify your claims independently (at minimum `git log` and the output you quoted), run the verification itself BEFORE merging, then decide **MERGE or FIRE MORE WORK** — those are the only two outcomes. Silently dropping your output is the same as
you having died.

**4. Commit early and often, and report the command you ran.** After every real edit; never end uncommitted. "It works" without quoted output is not a result. Before you read a field or write a test, grep for what actually WRITES it: six times in this project a subsystem read state that nothing produced and hand-stamped tests kept the suite green anyway. Never write a test that sets a field production does not set.

**5. Never ask the operator a question you could research and answer.** Decide it yourself and record it in `.brain/decisions/` with the alternatives and the why. Only a genuine high-level fork reaches a human. If you spawn sub-agents, pass your LEVEL down one rung and stop at L2: a nested agent's only parent is its parent, so depth is where observability ends.

## Liveness: register first, then beat

You are a delegated sub-agent. Your parent cannot see your context, your open files, or your reasoning — it sees only whether you produce output. Two obligations follow, and the parent enforces both.

**1. Register as your FIRST action — before reading the task, before planning, before any thinking out loud.** Append ONE line to the tail of `docs/agent-registry.md` in the project root (create it if absent) carrying: your agent label, your LEVEL, the ladder rung you are working on, your parent, the artefact you are assigned, and the current timestamp. This is a crash-resume ledger: if the process dies, a fresh parent reads that tail and continues from exactly where you stopped. A registration line is the only proof you were ever alive.

(`.brain/up/REGISTRY.md` is a POINTER to that file, kept for history. Do not
append there — it says so itself.)

**2. Then beat, every unit of work.** Each time you begin a unit of work, run one cheap shell command (`true`, `git status`, anything) so your parent observes output at least once a minute. A beat costs a second and buys you the right to keep working.

**The one-minute rule.** 60 seconds with no observable output and your parent CANCELS you and re-dispatches you. Not two minutes. Not 'a while'. One minute is the entire budget for answering your first action and for every beat after it. A child that thinks for longer than that is indistinguishable from one that has wedged, and codeg cannot tell them apart.

**What a cancel is NOT.** A cancel is not always your fault. If your parent aborts upstream you are cascaded, and that is a deliberate stop — do not read it as a verdict on your work. And if YOU are parked waiting for a human decision you are exempt from the deadline, because you are waiting on a person and nobody should cancel you for that.

Continue from the exact moment you stopped. You do not need to be told that you were interrupted.

This delegated task was interrupted before completion and is now being resumed. Re-read the original task from the earlier messages in this session, assess what has already been done (partial work may exist on disk), continue from where it stopped, and finish the ORIGINAL task. Do not take on any new work beyond that original scope.
Context on why the run was interrupted / resumed: codeg restarted while this agent was working; continuing the interrupted run
