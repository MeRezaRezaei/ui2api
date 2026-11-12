You are child level **L2**. You own ONE artifact: the input-validation seam in `/home/me/Documents/projects/ui2api/src/cli.ts`, implementing the GOAL 215 policy that is recorded in `.brain/verbatim-goals.md`. Read that round first — it is the spec, including what is deliberately NOT decided.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`src/cli.ts` validation seam), start time, and that first action's timestamp.

## MANDATORY WRITE DISCIPLINE
Two predecessors died on related tasks by building everything in context before writing. So: keep `src/cli.ts` compiling and `npx tsc --noEmit` clean **after every single edit**. Make one change, typecheck, then the next. Never hold more than one change before writing it.

## The policy (from GOAL 215 — validate AT THE SEAM, not at the parser)
> A value the operator supplied that the tool accepts and does not honour is the worst input
> a tool can give. **Only CONTRADICTION and MALFORMATION refuse.** A flag that is merely
> *inert on the current command* stays legal.

Four things to build:
1. **Unknown flags REFUSE**, naming the flag and pointing at `--help`. Measured proof of the gap: `ui2api prompt "hi" --site duckduckgo --bogus` **silently ignored `--bogus`** and proceeded to a real 45-second browser call.
2. **Malformed numeric values REFUSE**, naming the flag, the value received, and the accepted form. Measured gap: `--pool-max abc` prints `auto`, starts the daemon, errors never. The current seam is `Number(x) || undefined`.
3. **A flag meaningful only WITH another REFUSES**, naming the flag it needs. Priority: `--xhost-all` without `--assist` — today it still opens a browser and reports a capture, so the operator believes relax-mode applied. Also `--registry-repo` without `--mirror`, and `hub run --port` without `--acp`.
4. **An inert-but-well-formed flag stays legal.** `--port` on `profile list` must NOT start failing. This is the line between a gate and a nuisance — **get it wrong in the restrictive direction and you have broken working commands.**

## HARD CONSTRAINTS — a regression here is worse than the gap
- **Do NOT resolve the `--pool-min 0` question.** GOAL 215 deliberately leaves it AMBIGUOUS (`Number(x) || undefined` currently makes `0` mean *unset*; whether `0` is "zero" or "auto" is the operator's call). Your NaN refusal must therefore fire only on **non-numeric** input and must leave `0` behaving exactly as it does today. Say so explicitly in a comment so the next reader does not "fix" it.
- **The 40-flag table is a delivered, verified artifact.** LIVE 40/40 today. Your change must not make any working flag refuse. Before you finish, re-verify that the flags the table calls LIVE still work.
- **Existing refusals must keep working byte-for-byte in behavior**: `generate --acp`/`--skill`, `vault tighten --apply --dry-run`, `add-all --known --interactive`, the ops-script argument guards. They are pinned by `test/cli-silent-flag-refusal.test.ts` (15 tests) — treat that file as the floor.
- **Unknown-flag refusal is the compatibility risk the spec accepted.** Some script may pass an extra token through. Do it anyway — that script was already broken. But: **a positional argument must never be mistaken for a flag.** Check how `argv` is consumed before you reject anything that could be a value (e.g. a prompt string starting with `-`, a URL, a path).
- **Pure, testable seams.** Export the validation as pure functions (`export function ...`) exactly as `generateTargetRefusal` / `vaultTightenModeArg` already are, so the next lane can mutation-prove them without spawning the CLI. **No I/O.**
- Errors must name the real path forward, matching the house voice of the existing refusals.

## Rules
- Fix ONLY `src/cli.ts`. Do NOT edit `test/**` (a sibling lane owns the pins and will run against your exports — leave room for them), `docs/**`, `skills/**`, `AGENTS.md`, `package.json`, or `scripts/**`.
- Do NOT `git add`, commit, or push.
- Assert nothing; the tests are the next lane. Every command carries `timeout -k 5 <secs>`.

## Verify before reporting
1. `timeout -k 5 200 npx tsc --noEmit` — clean.
2. **By hand, each of the four:** show exit code + message for `--bogus`; for `--pool-max abc`; for `--xhost-all` without `--assist`; and for `--registry-repo` without `--mirror`.
3. **The non-regression proof — this is the most important check:** `--pool-min 0`, `--port 0`, `--timeout-ms 0` behave EXACTLY as before (report before/after); `--port` on a command that ignores it still accepted; a prompt string that looks flag-ish still passed through.
4. `timeout -k 5 200 npx tsx --test test/cli-silent-flag-refusal.test.ts` · `test/cli-argv.test.ts` · `test/cli-claims.test.ts` · `test/cli-command-coverage.test.ts` · `test/vault-tighten-pass.test.ts` — all pass, real counts.
5. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` — OK.
6. `timeout -k 5 30 git diff --stat` — blast radius as intended.

## Return
Terse and structured:
1. What you built, one line per seam, with the exported names the test lane should import.
2. The by-hand evidence for each of the four refusals (exit code + exact message).
3. **The non-regression evidence** — especially the numeric-`0` cases and the flag-ish-positional case.
4. Every existing refusal re-verified unchanged.
5. Anything you found that contradicts the GOAL 215 policy as written — **report it rather than silently reinterpreting it**.
6. Each verification output.

Do not end mid-sentence. If you run short, deliver working code plus an honest statement of what is unfinished.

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
