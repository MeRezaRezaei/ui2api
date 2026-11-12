You are child level **L2**. You own ONE artifact: `/home/me/Documents/projects/ui2api/test/cli-input-validation.test.ts` — mutation-proven pins for three new refusals in `src/cli.ts` that are currently **hand-verified but untested**.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`test/cli-input-validation.test.ts`), start time, and that first action's timestamp.

## MANDATORY WRITE DISCIPLINE
Three agents died on the preceding slice because they built everything in context before writing. **Create a minimal compiling PASSING file within your first ~10 tool calls, `git add` it, then grow it in passes, running the file after each pass.** A partial-but-green file on disk beats a complete design in your head.

## What exists now (read it first, do not re-derive)
`src/cli.ts` exports six pure seams for this work:
```
export function knownFlagsFrom(parserSource: string): Set<string>
export function numericFlagsFrom(parserSource: string): Set<string>
export function flagTokens(argv: string[]): FlagToken[]
export function unknownFlagRefusal(argv: string[]): string
export function numericFlagRefusal(argv: string[]): string
export function needsCompanionRefusal(cmd: string | undefined, arg: string | undefined, flags: Flags): string
```
plus `export interface FlagToken`. They are wired into the dispatch seam. **Import and test these directly** — the pattern is already established by `test/cli-silent-flag-refusal.test.ts` (15 tests), which is the floor you must not regress. Read it first and match its style, including how it mutation-proves.

**Why these pins matter:** a refusal nobody proved can fire is one refactor from being decorative. `generateTargetRefusal` and `vaultTightenModeArg` exist in the codebase *because* they are exported and tested.

## The measured behavior you are pinning
| input | must |
|---|---|
| `prompt "hi" --site duckduckgo --bogus` | refuse, naming `--bogus`, pointing at `--help`; exit 1; **no browser, no network** |
| `promptd --pool-max abc` | refuse, naming flag + received value + accepted form |
| `profile capture <url> --xhost-all` (no `--assist`) | refuse, naming `--assist` as the flag it needs |
| `--pool-min 0` / `--port 0` / `--timeout-ms 0` | **NOT refused** — `0` means unset, deliberately (GOAL 215 leaves that question AMBIGUOUS) |
| `prompt "hi" --site --weird` | **NOT an unknown-flag refusal** — `--weird` is the VALUE of `--site`, consumed as such |
| a positional host/URL/subcommand | never treated as a flag |
| `prompt --sites --port 9222` | accepted — inert on that command is legal |
| the flag count in the message | truthful, and **derived** from `parseFlags.toString()` |

## Rules
- Create ONLY the one new test file. Do NOT edit `src/**`, existing tests, `docs/**`, `skills/**`, `AGENTS.md`, or `scripts/**`. If you find a genuine bug in a seam, **report it — do not fix it.**
- Do NOT commit or push. You MAY `git add` **only your new file** (`test/gate-wiring.test.ts` R4 reads the git INDEX, and `test:unit` enumerates rather than globbing).
- `package.json`'s `test:unit` **ENUMERATES** — you will need to add your file in the correct alphabetical position. **Report that you did.**
- Assert inside real top-level `test(...)` calls, never a bare `describe` body (`test/assertions-are-counted.test.ts` enforces this; the repo was bitten by it before).
- **Every assertion must be mutation-proven** — break the thing it protects in a scratch copy under `/tmp/codeg-acp/` and show the real failure. A test you cannot make fail is not a test. Follow `cli-silent-flag-refusal.test.ts`'s MUTATION test style.
- Include a comment stating WHY these refusals exist (a value the operator supplied that the tool used to accept and ignore), so the next maintainer does not "simplify" them away.
- Every command carries `timeout -k 5 <secs>`.

## Verify before reporting
1. `timeout -k 5 200 npx tsx --test test/cli-input-validation.test.ts` — all pass; report the count.
2. **Mutation proof per assertion class**, with real failure output: make `unknownFlagRefusal` return `""` for an unknown flag; make `numericFlagRefusal` accept `abc`; make it refuse `0`; make `flagTokens` stop skipping a value-taking flag's value; make `needsCompanionRefusal` return `""`.
3. `timeout -k 5 200 npx tsx --test test/cli-silent-flag-refusal.test.ts` · `test/cli-argv.test.ts` · `test/cli-claims.test.ts` · `test/cli-command-coverage.test.ts` · `test/vault-tighten-pass.test.ts` · `test/smoke.test.ts` · `test/assertions-are-counted.test.ts` · `test/gate-wiring.test.ts` · `test/skills-truth.test.ts` — all pass, real counts.
4. `timeout -k 5 200 npx tsc --noEmit` and `-p tsconfig.test.json` — clean.
5. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` and `check:verbatim:goals 2>&1 | tail -1` — OK.
6. `timeout -k 5 30 git diff --stat` — confirm the blast radius is your file (+ `package.json` if you added it).

## Return
Terse and structured:
1. File + test count, and the assertion list (one line each).
2. The mutation proof per class, with **real failure output**.
3. Confirmation you did NOT regress `cli-silent-flag-refusal.test.ts`'s floor.
4. Whether you touched `package.json` / `git add`ed, and the exact insertion point.
5. Any bug found in a seam (reported, not fixed).
6. Each verification output.

**Do not end mid-sentence.** If you run short, deliver what you finished first and state honestly what you did not — a partial report with a boundary is required.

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
