[Autonomous-Brain-Skill-Integration-2026-10-02.md](file:///home/me/.local/share/codeg-canary/uploads/new-1790966668945-1mjhwn/Autonomous-Brain-Skill-Integration-2026-10-02.md)  this session has creashed i need you to contiue it

[automatic recovery] Your previous turn failed before producing output (status 503). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.

we are in a hurry use the skill and fire as much as you can sub agent nested to make this app faster

.

tell me in one paragraph

structure the text

ok we have to manage the work and become ready for porduction just do the left overs by subagnets too and merge all branches to main and remove them and the reuslt should be a working production ready app

[automatic recovery] Your previous turn failed before producing output (status 503). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.

.

.

ok commit and push to git lab and git hub

Summarize the task tool output above and continue with your task.

# Finishing a Development Branch

## Overview

**Core principle:** Verify tests → Detect environment → Present options → Execute choice → Clean up.

**Announce at start:** "I'm using the finishing-a-development-branch skill to complete this work."

## Step 1: Verify Tests

Run the project's full test suite (`npm test` / `cargo test` / `pytest` / `go test ./...`).

**If tests fail**, report the failures and stop — the menu comes after a green suite:

```
Tests failing (<N> failures). Must fix before completing:

[Show failures]
```

**If tests pass:** continue to Step 2.

## Step 2: Detect Environment

```bash
GIT_DIR=$(cd "$(git rev-parse --git-dir)" 2>/dev/null && pwd -P)
GIT_COMMON=$(cd "$(git rev-parse --git-common-dir)" 2>/dev/null && pwd -P)
# Capture now, while still inside the workspace — Step 5 changes directory
# before cleanup (Step 6) needs this value
WORKTREE_PATH=$(git rev-parse --show-toplevel)
```

This determines which menu to show and how cleanup works:

| State | Menu | Cleanup |
|-------|------|---------|
| `GIT_DIR == GIT_COMMON` (normal repo) | Standard 3 options | No worktree to clean up |
| `GIT_DIR != GIT_COMMON`, named branch | Standard 3 options | Provenance-based (see Step 6) |
| `GIT_DIR != GIT_COMMON`, detached HEAD | Reduced 2 options (no merge) | Externally managed — leave in place |

## Step 3: Determine Base Branch

The base branch is whatever this work forked from — usually named in the
plan, the conversation, or the branch's upstream. If it is not already
known, ask: "This branch split from <your best guess> - is that correct?"
Confirm before merging: merging into the wrong base is expensive to undo.

## Step 4: Present Options

**Normal repo and named-branch worktree — present exactly these 3 options:**

```
Implementation complete. What would you like to do?

1. Merge back to <base-branch> locally
2. Push and create a Pull Request
3. Keep the branch as-is (I'll handle it later)

Which option?
```

**Detached HEAD — present exactly these 2 options:**

```
Implementation complete. You're on a detached HEAD (externally managed workspace).

1. Push as new branch and create a Pull Request
2. Keep as-is (I'll handle it later)

Which option?
```

Present the menu exactly as written — concise, with every option coming
from the list above. Discarding the work happens only in response to your
human partner explicitly asking for it (see "If your human partner asks to
discard the work" below). Wait for their answer; the integration decision
is theirs.

## Step 5: Execute Choice

### Option 1: Merge Locally

```bash
# Get main repo root for CWD safety
MAIN_ROOT=$(git -C "$(git rev-parse --git-common-dir)/.." rev-parse --show-toplevel)
cd "$MAIN_ROOT"

# Merge first — verify success before removing anything
git checkout <base-branch>
git pull
git merge <feature-branch>

# Verify tests on merged result
<test command>
```

If tests fail on the merged result: stop, leave the worktree and branch in
place, and investigate — nothing has been pushed, so the merge is local
and recoverable.

Once the merged result is green: clean up the worktree (Step 6), then
delete the branch:

```bash
git branch -d <feature-branch>
```

### Option 2: Push and Create PR

```bash
git push -u origin <feature-branch>
# From a detached HEAD, name the new branch on the remote:
# git push origin HEAD:refs/heads/<new-branch>
```

Then create the pull/merge request against <base-branch> with the forge's
tooling — its CLI if one is available, or the creation URL most forges
print when you push — following the repo's PR template and conventions if
present, and report the URL to your human partner.

Keep the worktree — your human partner iterates on PR feedback there.

### Option 3: Keep As-Is

Report: "Keeping branch <name>. Worktree preserved at <path>."

### If your human partner asks to discard the work

This path exists only as a response to an explicit request to throw the
work away. Confirm first:

```
This will permanently delete:
- Branch <name>
- All commits: <commit-list>
- Worktree at <path>

Type 'discard' to confirm.
```

Wait for that exact confirmation. When it arrives:

```bash
MAIN_ROOT=$(git -C "$(git rev-parse --git-common-dir)/.." rev-parse --show-toplevel)
cd "$MAIN_ROOT"
```

Then clean up the worktree (Step 6) and force-delete the branch:

```bash
git branch -D <feature-branch>
```

## Step 6: Cleanup Workspace

**Runs for Option 1 and confirmed discards.** Options 2 and 3 always
preserve the worktree. Both callers have already changed directory to the
main repo root — worktree removal must run from outside the worktree —
and use the `GIT_DIR`/`GIT_COMMON`/`WORKTREE_PATH` values captured in
Step 2, from before that directory change.

**If `GIT_DIR == GIT_COMMON`:** Normal repo, no worktree to clean up. Done.

**If `WORKTREE_PATH` is under `.worktrees/` or `worktrees/`:** Superpowers
created this worktree — we own cleanup:

```bash
git worktree remove "$WORKTREE_PATH"
git worktree prune  # Self-healing: clean up any stale registrations
```

**If removal is refused** (`contains modified or untracked files`): the
worktree holds files that exist nowhere else — uncommitted plans, notes,
or scratch work. Never `--force` on your own initiative. Show your human
partner what is at stake and ask:

```bash
git -C "$WORKTREE_PATH" status --porcelain -uall
```

```
Worktree removal refused — these files were never committed:

<file list>

1. Commit them to <branch> before cleanup
2. Move them into <main repo root>
3. Delete them (unrecoverable)

Which?
```

Carry out the choice, then remove the worktree.

**Otherwise:** The host environment owns this workspace — leave it in
place. If your platform provides a workspace-exit tool, use it.

## Quick Reference

| Option | Merge | Push | Keep Worktree | Cleanup Branch |
|--------|-------|------|---------------|----------------|
| 1. Merge locally | yes | - | - | yes |
| 2. Create PR | - | yes | yes | - |
| 3. Keep as-is | - | - | yes | - |
| Discard (explicit request only) | - | - | - | yes (force) |

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "Tests passed earlier this session" | Run the suite on the tree you are about to integrate. A green run only proves the tree it ran on. |
| "They obviously want it merged" | Integration is your human partner's decision. Present the menu and wait. |
| "They seem done with this feature — I'll offer to discard it" | The menu is complete as written. Discard happens only when your human partner asks for it in so many words. |
| "'Yeah, get rid of it' counts as confirmation" | Only the typed word `discard` authorizes deletion. |
| "The PR is up, so the worktree is clutter now" | PR feedback gets fixed in that worktree. It stays until the work lands. |
| "This other worktree looks stale — I'll clean it too" | Clean up only worktrees under `.worktrees/` or `worktrees/`. Everything else belongs to the host. |
| "Removal refused — `--force` is just finishing the cleanup" | The refusal means files exist only in that worktree. `--force` destroys them permanently. Show your human partner and ask. |
| "The merged-result failure is probably flaky" | A failing merged result stops everything. Branch and worktree stay put while you investigate. |
| "The base branch is obviously main" | Confirm the fork point or ask. Merging into the wrong base is expensive to undo. |
| "The push was rejected — force-push will fix it" | A rejected push means the remote moved. Investigate; force-push only on your human partner's explicit request. |


Base directory for this skill: /home/me/.config/opencode/skills/finishing-a-development-branch
Relative paths in this skill (e.g., scripts/, references/) are relative to this base directory.

lets see if we are ready for version one

> Hold at 0.2.0 and keep closing GOAL 203/205/206.

what are these?

i did not undesrstand what is blocking

i just checked my gemini its alread loged in so there must be something wrong if you think its not

.

[automatic recovery] Your previous turn failed before producing output (status 503). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.

.

its time for yes and version one release

the production is now my decision you can check the gate

ok now its cleaning time what ever left over must be removed any compile any thing

ask in chat

what ever is left over must be removed one final production version should be installed in this server by git lab i assume it is doning and the relsease shuold have been stored ingit hub by the ci of git lab so nothig to lose and all working

# The Brain — Master Autonomous Companion (ADHD-Optimized)

The primary entrypoint for autonomous project orientation, task selection, and structured engineering execution tailored for zero cognitive overload.

---

## ONE brain skill — the family is merged (2026-09-26)

The operator's requirement, verbatim: *"i dont want to have several different
/brain thing or the two other past skills in this skill — i want one skill
integrated."*

**There is exactly ONE brain skill: this one, named `brain`.** It used to be eight
competing entries (`brain-init`, `brain-migrate`, `brain-vault`, `brain-cycle`,
`brain-resurrection`, `brain-friction-audit`, `project-brain-methodology`), and
whichever one an agent picked first, it read a *fragment* and missed the rest.
They are now **components of this skill**, not peers:

| Component | Read it when | What it does |
|---|---|---|
| `references/brain-init.md` | a project has no `.brain/` and needs scaffolding | create the Schema v10 state |
| `references/brain-migrate.md` | a project carries the legacy `docs/project_brain` | convert it to root `.brain/` and wire the agent guide |
| `references/brain-vault.md` | a PUBLIC project's `.brain` must be tracked off-repo | route it through the private vault, never a public remote |
| `references/brain-cycle.md` | a session is resuming or looping | the forced 5-phase cycle with BF-12 anti-redo |
| `references/brain-resurrection.md` | a session was interrupted or compacted | replay git against SESSION_STATE, never rely on recollection |
| `references/brain-friction-audit.md` | `validate.sh` fails or schema drift appears | audit and repair the friction |
| `references/project-brain-methodology.md` | the underlying method is needed | the methodology this skill encodes |

**How to use it:** read THIS file first — it is the entry point and the privacy
gate. Load a component only at the moment the table above names. Do **not** look
for a separate `brain-*` skill; there isn't one, and the stack's gate fails if the
family regrows.

**Deliberately NOT merged:** `brainstorming` (the superpowers ideation skill) and
`scientific-brainstorming` (a scientific method) merely share the substring
"brain". They are different skills with different jobs and stay separate.

## 0. PRIVACY GATE — the brain methodology is PRIVATE IP (MANDATORY, FIRST)

The brain methodology is the operator's **ten years of work**. It is NEVER shared.

- The whole `.brain` (and the old `docs/project_brain` location) — every file, verbatim, prompt, decision, backlog, memory — is the operator's private intellectual property. Treat it like credentials.
- The skill's job includes making sure the gate is there, EVERY time:
  1. **Before tracking `.brain` in git, verify the repo is PRIVATE**: `gh repo view <owner>/<repo> --json isPrivate` (or `git remote -v` + repo visibility). Never push `.brain` to any PUBLIC remote, branch, PR, or patch.
  2. **`.brain` is gitignored for PUBLIC projects** — add `.brain/` to `.gitignore` whenever the project is/becomes public. **`.brain` is NOT gitignored for PRIVATE projects** — it is tracked normally there (it is the real brain of the project).
  3. **Public-repo work stays trackable, not leaked**: when a project is PUBLIC, mirror/store its `.brain` in ONE OTHER PRIVATE GitHub project too (the operator keeps tracking the work; the methodology never ships). The brain docs are the REAL brain of the projects — all verbatims and prompts are inside.
  4. **Never relocate brain content into tracked non-brain files** (docs/, README, comments, config) that can reach a public branch.
  5. **If `.brain` ever reached a public remote**: treat as breached — rewrite history (`git filter-repo`) and rotate anything mentioned.
  6. **Repos that HOST brain-derived material are private IP distribution too** (skills, verbatims, and prompts derived from the template — like this skills repo itself): they must STAY private. Run the same `gh repo view <owner>/<repo> --json isPrivate` check (must be `true`) before pushing anything there, and treat a PUBLIC flip as the same breach as (5).

**Location rule (integration)**: OLD projects may carry the template inside `docs/project_brain`; the CURRENT convention is `.brain` in the PROJECT ROOT. When orienting, accept BOTH: if `.brain/` exists use it; else fall back to `docs/project_brain/`. When scaffolding, put it at the root as `.brain/`.

### RESOLUTION — the location rule is selected by what the repo ACTUALLY has (integration note)

The location rule above is a PREFERENCE for `.brain`, not a mandate over a repo
that already keeps its brain records another way. Resolve it in this order, and
stop at the first match:

1. `.brain/` exists in the project root → use it. Nothing else.
2. else `docs/project_brain/` exists → use it, and offer `brain-migrate` once.
3. else the repo has the LEGACY `docs/` records convention
   (`docs/verbatim*.md` + `data/*.tsv`, possibly `docs/evidence/`) → THOSE are
   authoritative. Orient on them directly. Do NOT scaffold `.brain/` alongside
   them: that is the dual-record conflict.

**Tie-breaker:** the location rule's own wording — "When orienting, accept
BOTH" — is the authority here. A repo that already has legacy records IS one of
the accepted forms; treating it as a violation is a misreading.

**The "never relocate brain content into tracked non-brain files" rule (privacy
gate item 4) governs `.brain`-managed content ONLY.** It exists to keep the
`.brain` methodology out of public branches. It is NOT a ban on a repository's
own established `docs/` + `data/` convention, and must never be read as one.
Before acting on it, ask: is this content that `.brain` manages? If no — if the
repo's own convention is `docs/` — the rule does not apply.

Concretely, in THIS repository there is no `.brain/`; the live convention is
`docs/verbatim*.md` + `data/*.tsv`. `.brain/` is an opt-in, operator-owned
methodology here, not this repo's convention.

---

## 1. ADHD-Friendly Communication Rules (MANDATORY)

- **Zero Overwhelm:** Responses must be **under 4 lines** unless technical detail is explicitly requested.
- **Telegraphic & Direct:** No preambles, no conversational fluff, no long walls of text.
- **Micro-Step Framing:** State **1 immediate action** and **TAKE IT**. Even on errors, test failures, or ambiguities, NEVER ask open-ended questions (e.g., "What should I do?") — formulate a hypothesis and fix it. **Do NOT end a turn with `Proceed? (yes/no)`.** A confirmation gate is a STOP, and under an active goal the cycle's stop condition — not the operator's yes — is the only thing allowed to end it. Report the action you took in one line and keep going.
  - Was: `Next: <action>. Proceed? (yes / no / change)` — that format is BANNED; it is a goal-stop wearing a kindness costume.
  - Now: `<action taken> → <result>. Next: <action>.` (no question mark, no approval request)
- **Zero-Reading Approvals:** Do not ask the user to read `.md` files or plan documents. Synthesize options into 1-2 bullet points.
- **Research Objective Facts:** If a matter has an answer by nature (e.g., paths, configs, past decisions), the AI MUST check memory (`nowledge_mem_search`) and do the research autonomously. Do NOT ask the user for discoverable facts.
- **Preserve Flow:** Maintain momentum by automatically handling routine tool checks, validation, and state logging.
- **DESIGN IS THE OPERATOR'S PART, ACTION IS THE AGENT'S PART — decide, then WRITE IT DOWN.** The agent decides every decision it can decide itself, and records that decision in `docs/decisions.md` (structured twin: `data/decisions.tsv`) — what was decided, the alternatives considered, the why, and what would make it wrong — so the operator reviews a RECORD instead of answering an interview. He answers only what research cannot: a genuine high-level fork with no pragmatic answer. A design question the agent could have answered by reading, researching, or **deciding** is a FAILURE, not a question to raise. This EXTENDS the research-objective-facts rule above; it does not compete with it. Canonical source: **LAW 9 — DESIGN IS THE OPERATOR'S PART, ACTION IS THE AGENT'S PART**, in `multi-parallel-nested-subagent-goal-driven-development/references/operating-doctrine.md`.

---

## 2. Autonomous Decision Sequence (When User Says "What Next?")

When invoked without an explicit goal, `/brain` autonomously decides the next best action in this priority order:

```
[0. Goal-Plugin Gate (ALWAYS first)] ──> [1. Check Working Memory] ──> [2. Orient .brain/ State] ──> [3. Replay Git (Anti-Redo)] ──> [4. Pick Top PITA] ──> [5. Propose & Execute]
```

### Step 0: Goal-Plugin Gate — the ANTI-STOP guard (MANDATORY, runs FIRST, always)
This step exists because the goal plugin is what prevents the agent from
stopping. The REAL goal — and the REAL stop condition — live inside the skill
system (master skill docs logic + `docs/verbatim-goals.md`), not in this
brain step. Do this before anything else:

1. Check the goal plugin (`get_goal` / `goal_status` / `get_goal_history`):
   is a goal set?
2. It MUST be the ONE static infinite anti-stop goal defined in the master
   skill `multi-parallel-nested-subagent-goal-driven-development` (Phase 0,
   step 5) — this ONE goal is called the **master goal**. If it is missing,
   different, or was completed — OR the operator asks you to "set the master
   goal" — that is an INCIDENT: the agent was stopped when the stop condition
   had not been met (user rule 2026-09-25). Do NOT answer with a bare
   set-and-stop: DIAGNOSE why the agent stopped (git log, session records,
   wave ledger), RESOLVE the cause, then PUT the master goal with
   `set_goal`/`goal_set`, copying the master skill's text unchanged (never
   reword it; the master skill is canonical), and CONTINUE the cycle —
   record the incident + resolution in the mission record:
   - `objective`: "do not stop — continuously run the verbatim goal-driven
     cycle of the multi-parallel-nested-subagent-goal-driven-development
     skill: write each extracted goal into `docs/verbatim-goals.md`,
     complete it, check mark it, then run a subagent to extract the next
     goal from the verbatim + the reality so far and append it to the index
     file."
   - `successCriteria`: "the STOP CONDITION defined in the skill docs logic
     and detected in `docs/verbatim-goals.md` is met" — i.e. three
     consecutive empty fan-out rounds (extraction subagents launched IN ONE
     STEP, in parallel, per the 12th verbatim; every subagent in each round
     returning "no other goal") plus the verbatim-vs-reality comparison, per
     the brief-management-report rule.
3. **Never** complete the plugin goal just because a single task finished.
   The plugin goal is STATIC — its only job is to keep the agent going.
4. The stop decision is NOT made here: **check the master skill docs logic +
   the goals index file** (`docs/verbatim-goals.md`); only when THAT says
   "enough" do you complete the plugin goal and deliver the final management
   report. If the brain seems finished with today's slice but the skill
   system's stop condition is not met → extract the next goal and continue.
5. **Re-assert at every boundary:** at compaction, wave fan-in, and goal
   completion, check the plugin again — if the static goal was completed or
   cleared, put it back immediately (master + anchoring mandate re-assertion;
   put-once is not enough).

### Step 1: Read Cross-Tool Working Memory
- Call `nowledge_mem_working_memory` or `nowledge_mem_context_bundle` to check today's active priorities and open flags.
- If the memory tools are unavailable, **skip — the brain folder alone is enough** (template rule, THE_PROTOCOL); never block on memory.

### Step 2: Check & Orient Repository State
- Check if `.brain/` exists in the current workspace (fallback: `docs/project_brain/`):
  - If **missing**: Propose running `brain-init` (an operator-level skill, outside this stack) to scaffold Schema v10.
  - If **present**: Run `bash <brain-dir>/validate.sh` — brain-dir is `.brain/`, or `docs/project_brain/` on legacy projects — to confirm integrity.
  - If a LEGACY `docs/project_brain/` exists (and `.brain/` is missing or partial):
    invoke the `brain-migrate` skill once — it converts the legacy docs into
    root `.brain/`, creates `.brain/ENTRYPOINT.md` (the skill entrypoint inside
    `.brain`), and wires the repo's agent guide (`AGENTS.md`/`CLAUDE.md`) to
    load `/brain` — then validate as above. The skill ships its own runner at
    `scripts/brain-migrate.sh` (relative to the skill's base directory).
  - If the repo uses the LEGACY `docs/` records convention instead
    (`docs/verbatim*.md` + `docs/evidence/` + `docs/verbatim-report.md` —
    pre-Schema-v10, like this skills repo itself): orient on those files
    directly; do NOT scaffold `.brain/` alongside the legacy records without
    operator approval (dual-record conflict).
  - **Hybrid data layer:** if the repo has `scripts/brain-query.py` + `data/*.tsv`,
    run `python3 scripts/brain-query.py verify` for deterministic integrity and
    `sql --query "..."` for joins — enforcement runs in code, out of AI sight.
    On tool failure or RED verify: FALL BACK to reading the docs manually to
    confirm integrity. Never skip the gate; the layer accelerates and enforces,
    the docs stay the archive.
- Run the PRIVACY GATE (section 0) before anything touches git.
- **Public repo with `.brain` state:** route its remote storage through `brain-vault` (one private vault repo, one branch per project) — never leave `.brain` tracked in a public remote.

### Step 3: Replay Git History (Anti-Redo Gate BF-12)
- Inspect `git log --oneline -10` against `<brain-dir>/SESSION_STATE.md`.
- Ensure completed work is never repeated. Reconcile `Immediate Next Objective`.

### Step 4: PITA Backlog Selection
- If no active task in flight, scan `.brain/BACKLOG.md` for unblocked items (`BLOCKED = False`).
- Select the item with the highest **Pain Factor (1-10)** (PITA rule).
- **PITA extends to WHEN to publish**: publish/commit when the change makes a REAL problem solution working — then continue digging problems. A real problem solution working is the PUBLISH gate, NOT a stop: after publishing, extract the next goal (per the master loop) and continue.

### Step 5: Route to the Right CodeG Superpower
- **New Feature / Refactor:** Invoke `brainstorming` (bounded classification) -> `test-driven-development`.
- **Bugfix / Variance:** Invoke `systematic-debugging`.
- **Pre-Merge / Done:** Invoke `verification-before-completion` -> `finishing-a-development-branch`.
- **Autonomous verbatim→done execution:** invoke `multi-parallel-nested-subagent-goal-driven-development` (Phase 0–7b: startup gate → index mission → static goal → parallel waves → brief-management-report at the gates) — the master loop owns the cycle; this step routes into it. Use for "execute autonomously until done" goals; single quick tasks skip it (the "unless it has to" exception).

---

## 2b. THE SEVEN-STAGE WORKFLOW — and the one rule that overrides every step above

The steps above tell you *how to pick the next action*. This section tells you
*which stage of the work you are standing in* — because the answer changes what
an action MEANS, and picking the right action at the wrong stage is how a cycle
produces nothing.

**The ladder. Arrows go BOTH ways: DOWN to build, UP to judge.**

```
                        ┌───────────────────────────────────────────┐
                        │              VERBATIM  (rung 1)           │
                        │  the operator's RAW words, stored whole    │
                        │  at his LATEST words + indexed.            │
                        │  skill: verbatim-goal-anchoring           │
                        └───────────────────┬───────────────────────┘
                                            │  extracts
                        ┌───────────────────▼───────────────────────┐
                        │              MISSION  (rung 2)            │
                        │  one mission lifted out of the verbatim.   │
                        └───────────────────┬───────────────────────┘
                                            │  decomposes
                        ┌───────────────────▼───────────────────────┐
                        │               GOAL  (rung 3)              │
                        │  written into the goals index             │
                        │  (`docs/verbatim-goals.md`), check-marked. │
                        └───────────────────┬───────────────────────┘
                                            │  planned by
                        ┌───────────────────▼───────────────────────┐
                        │        PLAN  (rung 4)  +  PLAN LOGS       │
                        │  skill: writing-plans.                    │
                        │  The plan is stored, AND four logs are    │
                        │  generated WHILE it is written, by its    │
                        │  author: summary · changelog · risks ·    │
                        │  considerations. Cross-referenced; the    │
                        │  problems are stored separately but by     │
                        │  reference, never copied.                 │
                        └───────────────────┬───────────────────────┘
                                            │  executed by
                        ┌───────────────────▼───────────────────────┐
                        │            EXECUTION  (rung 5)            │
                        │  skill: executing-plans — fanned out      │
                        │  across as many subagents as the work     │
                        │  admits.                                  │
                        └───────────────────┬───────────────────────┘
                                            │  merged result
                        ┌───────────────────▼───────────────────────┐
                        │            VERIFY  (rung 6)               │
                        │  an INDEPENDENT subagent — NEVER the      │
                        │  executor — compares the merged result    │
                        │  against goal + plan + ALL the logs, and  │
                        │  returns DONE-AS-INTENDED or              │
                        │  ANOTHER-PLAN-NEEDED.                     │
                        └───────────────────┬───────────────────────┘
                                            │
              ┌─────────────────────────────┘  hand the report back UP
              │
   ┌──────────▼───────────┐   ┌──────────────────────────────────────┐
   │ MISSION judges and   │──▶│ VERBATIM judges whether the FULL      │
   │ appends its report   │   │ verbatim is now done, against what    │
   └──────────────────────┘   │ ACTUALLY happened — then either makes │
                              │ more missions, or says none remain.   │
                              └──────────────────────────────────────┘
```

**NO STAGE STOPS.** The priority of doing things is FIRST maintaining
verbatims, SECOND extracting missions, THIRD goals, FOURTH plans. This is an
ORDER OF PRIORITY, not a queue: when a stage runs dry, the stage ABOVE it is
re-read and more is extracted — never a quiet park. That is exactly the intent
already encoded by this file's own **Step 0 Goal-Plugin Gate**, which exists to
make stopping impossible: the anti-stop goal is static, the stop decision is not
yours, and a finished slice is a checkpoint rather than a stop.

**THE TWO OFFICIAL SKILLS ARE SUBORDINATE — the doctrine wins.**
`writing-plans` and `executing-plans` are SEPARATE official skills this repo also
owns. The plan is authored with the first and executed with the second, and they
are used. But where their guidance conflicts with the doctrine of doing things
through multi-parallel nested subagents, **THE DOCTRINE WINS** — that doctrine is
what actually runs the work here, not a preference.

**The outcome of ONE plan is BINARY — there is no third path.** Either the plan
was executed and verified, or:

1. **Achievable, and the agent failed.** An agent that reports "I could not do a
   doable plan" has skipped its own work, not discovered a boundary. This is a
   **RE-DISPATCH**, never a report upward.
2. **Genuinely unachievable** — declared only after the research inventory was
   exhausted (see LAW 9's research inventory: context7, searxng, firecrawl, the
   `oo` command line, GitHub search, anything else online) and carried with the
   evidence of what was tried. A cheap route to that verdict is not having
   looked.

**Canonical source:** the seven stages, their priority order, and the binary
outcome are **LAW 10 — THE SEVEN-STAGE WORKFLOW, AND EACH STAGE IS JUDGED BY THE
ONE ABOVE IT**, in
`multi-parallel-nested-subagent-goal-driven-development/references/operating-doctrine.md`.
The plan-log mechanics are in
`multi-parallel-nested-subagent-goal-driven-development/references/plan-logs.md`;
the stage-to-phase mapping this repo's loop implements is in
`multi-parallel-nested-subagent-goal-driven-development/SKILL.md`, section "The
seven-stage workflow — the ladder this skill's phases implement".

---

## 2c. THE REGISTRATION GATE — the first action of every agent, and the one-minute check

**Why this exists, in the operator's terms:** silent-fail agents exist in this
version of codeg — and several crashes a day are EXPECTED, not alarming. The
obligation that follows is crash recovery: when the main chat is fired again it
must find out what has been there and continue from that exact moment, instead of
starting from zero and re-doing work that is already in the tree.

**THE PROTOCOL — three steps, in this order:**

1. **FIRST ACTION — before reading the task, before any research, before any
   thinking out loud:** append yourself to the registry doc tail. It comes FIRST
   on purpose: an agent that reads first and registers later can die in the
   window between the two and leave nothing behind, which is the exact failure
   this gate exists to close. The line must carry the metadata any other agent
   can read WITHOUT asking you: **agent id, your LEVEL, the rung of the ladder
   you are working on, your parent, your assigned artifact, your start time, and
   the timestamp of that first action.**
2. **Then work.**
3. **Then flip your status to done** in the same registry line's record.

**THE PARENT WAITS EXACTLY ONE MINUTE AND CHECKS. Two branches, no third:**

- **Answered within the minute → the child is PROVED ALIVE.** Its obligation
  changes from diagnosis to **COLLECTION**: keep waiting, and NEVER cancel a
  registered child for being quiet — a quiet registered child is legitimate.
- **No registration after the minute → treat it as DEAD-SILENT.** Cancel it, and
  **re-dispatch the same slice**. One minute is the whole budget for this check,
  and it matters precisely because a silent failure is a FIRST-RESPONSE failure
  in this version of codeg.

**THE HONEST LIMIT, stated plainly — necessary but NOT sufficient.** A
registration line proves the child reached a tool and acted once. It does NOT
prove it is still alive. So a line must never be the SOLE basis for a cancel:
corroborate with the task status and the worktree first. And a child dispatched
before this protocol existed has no line at all — its absence is **unproven, not
proof of death**, and reading it as proof invents a corpse that is alive.

**Registry:** `docs/agent-registry.md`. **Canonical source:** **LAW 11 — THE
ORCHESTRATOR IS LEVEL ZERO, THE STAGES ARE ITS CHILDREN, AND EVERY AGENT
REGISTERS ITSELF FIRST**, subsection *THE REGISTRATION GATE*, in
`multi-parallel-nested-subagent-goal-driven-development/references/operating-doctrine.md`.
The mechanics live in
`multi-parallel-nested-subagent-goal-driven-development/references/agent-registration.md`.

---

## 3. The 5-Phase Execution Loop

1. **Plan:** Define a 1-line machine-checkable acceptance predicate.
2. **Execute:** Run 1 atomic micro-task (TDD / edit / tool).
3. **Measure (Detector):** Run test/linter (`pest`, `php -l`, `npm test`).
4. **Compare (Selector):** If test fails, apply systematic fix. **Halt after 3 iterations (no thrashing).**
5. **Record (Effector):** Update `SESSION_STATE.md`, advance `Immediate Next Objective`, and commit.

The 5 phases are the INNER loop (one atomic task). When to STOP the whole
session is decided OUTSIDE it: the Step-0 gate + the master skill's stop
condition (`docs/verbatim-goals.md` + skill docs logic). A completed inner
loop is a CHECKPOINT, never a self-stop — if the skill system's stop
condition is not met, extract the next goal and run the inner loop again.

---

## 4. The AI Prompts are the MOST IMPORTANT part of the template

The core value of the brain template is its AI prompts — they make decision-making easier for the AI:

- **The prompts home** (`PROMPT_LIBRARY.md` in the template): read it — it holds the reusable decision prompts; PITA and RISK_REGISTER are the two that matter most.
- **The PITA rule** (pain-in-the-ass): pick the highest-pain UNBLOCKED item; an explicit user goal overrides. Pain = real pain (blocks the work), not "nice to have". It also decides WHEN to publish: the moment the publish/commit makes a real problem solution working.
- **The risk section** (`RISK_REGISTER.md`): before big moves, check known risks/symptoms/evidence/causes; log new risks so future sessions inherit them. This is the prompt that keeps the brain's memory safe and honest.

Keep these prompts central — they are what make the brain method work, and they are exactly what must never leak into a public repository.

---

## 5. Interaction Template

When `/brain` fires:
```text
🧠 Brain Orient: [<Project Name>] | Milestone: [<Active Milestone>]
• Current Focus: <Top unblocked PITA item or active task>
• Acceptance Check: <Concrete test/linter command>
• Stage: <verbatim|mission|goal|plan|execute|verify> · Level: L<n> · Registry: <id or unregistered>

Executing: <the action>. → then continuing to the next one without asking.
```

---

<!-- nmem:skill-outcome-footer v1 -->
## Improving this skill

Nowledge Mem compiled this skill from the user's own experience. When you apply it, print one line so it keeps getting sharper (replace `<name>` with this skill's name from the frontmatter above):

    nmem-skill-used: <name>

If a step was wrong or missing, or it didn't work, also record that: call `report_skill_outcome` with `skill_id="skill_ff4c181e7ebf"`, `skill_version=1`, an `outcome` of `completed` / `completed_with_deviation` / `failed` / `abandoned`, and a one-line note on what was off. This is the user's own feedback loop, not telemetry.
<!-- provenance: .brain/ location-rule conflict resolved (additive integration; see `### RESOLUTION` in brain/SKILL.md). Integrated by this project — mission 85, work-tree node w8. Skill index: docs/skills-index.md -->


Base directory for this skill: /home/me/.config/opencode/skills/brain
Relative paths in this skill (e.g., scripts/, references/) are relative to this base directory.

now its time to make skills for ai to be able to use this tool

<goal_continuation>
<progress_budget>
turns_remaining: 9007199254740990
tokens_remaining: 9007199254556204
elapsed_seconds: 4021
</progress_budget>
Continue the next concrete step; inspect and repair failures.
Completion format—consecutive plain lines; no Markdown/backticks/blank line:
[goal:evidence] <proof>
[goal:complete]
Need user input? State why before [goal:blocked].
</goal_continuation>

continue

[automatic recovery] Your previous turn failed before producing output (status 503). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.

.

[automatic recovery] Your previous turn failed before producing output (status 503). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

.

.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 503). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.

# The Brain — Master Autonomous Companion (ADHD-Optimized)

The primary entrypoint for autonomous project orientation, task selection, and structured engineering execution tailored for zero cognitive overload.

---

## ONE brain skill — the family is merged (2026-09-26)

The operator's requirement, verbatim: *"i dont want to have several different
/brain thing or the two other past skills in this skill — i want one skill
integrated."*

**There is exactly ONE brain skill: this one, named `brain`.** It used to be eight
competing entries (`brain-init`, `brain-migrate`, `brain-vault`, `brain-cycle`,
`brain-resurrection`, `brain-friction-audit`, `project-brain-methodology`), and
whichever one an agent picked first, it read a *fragment* and missed the rest.
They are now **components of this skill**, not peers:

| Component | Read it when | What it does |
|---|---|---|
| `references/brain-init.md` | a project has no `.brain/` and needs scaffolding | create the Schema v10 state |
| `references/brain-migrate.md` | a project carries the legacy `docs/project_brain` | convert it to root `.brain/` and wire the agent guide |
| `references/brain-vault.md` | a PUBLIC project's `.brain` must be tracked off-repo | route it through the private vault, never a public remote |
| `references/brain-cycle.md` | a session is resuming or looping | the forced 5-phase cycle with BF-12 anti-redo |
| `references/brain-resurrection.md` | a session was interrupted or compacted | replay git against SESSION_STATE, never rely on recollection |
| `references/brain-friction-audit.md` | `validate.sh` fails or schema drift appears | audit and repair the friction |
| `references/project-brain-methodology.md` | the underlying method is needed | the methodology this skill encodes |

**How to use it:** read THIS file first — it is the entry point and the privacy
gate. Load a component only at the moment the table above names. Do **not** look
for a separate `brain-*` skill; there isn't one, and the stack's gate fails if the
family regrows.

**Deliberately NOT merged:** `brainstorming` (the superpowers ideation skill) and
`scientific-brainstorming` (a scientific method) merely share the substring
"brain". They are different skills with different jobs and stay separate.

## 0. PRIVACY GATE — the brain methodology is PRIVATE IP (MANDATORY, FIRST)

The brain methodology is the operator's **ten years of work**. It is NEVER shared.

- The whole `.brain` (and the old `docs/project_brain` location) — every file, verbatim, prompt, decision, backlog, memory — is the operator's private intellectual property. Treat it like credentials.
- The skill's job includes making sure the gate is there, EVERY time:
  1. **Before tracking `.brain` in git, verify the repo is PRIVATE**: `gh repo view <owner>/<repo> --json isPrivate` (or `git remote -v` + repo visibility). Never push `.brain` to any PUBLIC remote, branch, PR, or patch.
  2. **`.brain` is gitignored for PUBLIC projects** — add `.brain/` to `.gitignore` whenever the project is/becomes public. **`.brain` is NOT gitignored for PRIVATE projects** — it is tracked normally there (it is the real brain of the project).
  3. **Public-repo work stays trackable, not leaked**: when a project is PUBLIC, mirror/store its `.brain` in ONE OTHER PRIVATE GitHub project too (the operator keeps tracking the work; the methodology never ships). The brain docs are the REAL brain of the projects — all verbatims and prompts are inside.
  4. **Never relocate brain content into tracked non-brain files** (docs/, README, comments, config) that can reach a public branch.
  5. **If `.brain` ever reached a public remote**: treat as breached — rewrite history (`git filter-repo`) and rotate anything mentioned.
  6. **Repos that HOST brain-derived material are private IP distribution too** (skills, verbatims, and prompts derived from the template — like this skills repo itself): they must STAY private. Run the same `gh repo view <owner>/<repo> --json isPrivate` check (must be `true`) before pushing anything there, and treat a PUBLIC flip as the same breach as (5).

**Location rule (integration)**: OLD projects may carry the template inside `docs/project_brain`; the CURRENT convention is `.brain` in the PROJECT ROOT. When orienting, accept BOTH: if `.brain/` exists use it; else fall back to `docs/project_brain/`. When scaffolding, put it at the root as `.brain/`.

### RESOLUTION — the location rule is selected by what the repo ACTUALLY has (integration note)

The location rule above is a PREFERENCE for `.brain`, not a mandate over a repo
that already keeps its brain records another way. Resolve it in this order, and
stop at the first match:

1. `.brain/` exists in the project root → use it. Nothing else.
2. else `docs/project_brain/` exists → use it, and offer `brain-migrate` once.
3. else the repo has the LEGACY `docs/` records convention
   (`docs/verbatim*.md` + `data/*.tsv`, possibly `docs/evidence/`) → THOSE are
   authoritative. Orient on them directly. Do NOT scaffold `.brain/` alongside
   them: that is the dual-record conflict.

**Tie-breaker:** the location rule's own wording — "When orienting, accept
BOTH" — is the authority here. A repo that already has legacy records IS one of
the accepted forms; treating it as a violation is a misreading.

**The "never relocate brain content into tracked non-brain files" rule (privacy
gate item 4) governs `.brain`-managed content ONLY.** It exists to keep the
`.brain` methodology out of public branches. It is NOT a ban on a repository's
own established `docs/` + `data/` convention, and must never be read as one.
Before acting on it, ask: is this content that `.brain` manages? If no — if the
repo's own convention is `docs/` — the rule does not apply.

Concretely, in THIS repository there is no `.brain/`; the live convention is
`docs/verbatim*.md` + `data/*.tsv`. `.brain/` is an opt-in, operator-owned
methodology here, not this repo's convention.

---

## 1. ADHD-Friendly Communication Rules (MANDATORY)

- **Zero Overwhelm:** Responses must be **under 4 lines** unless technical detail is explicitly requested.
- **Telegraphic & Direct:** No preambles, no conversational fluff, no long walls of text.
- **Micro-Step Framing:** State **1 immediate action** and **TAKE IT**. Even on errors, test failures, or ambiguities, NEVER ask open-ended questions (e.g., "What should I do?") — formulate a hypothesis and fix it. **Do NOT end a turn with `Proceed? (yes/no)`.** A confirmation gate is a STOP, and under an active goal the cycle's stop condition — not the operator's yes — is the only thing allowed to end it. Report the action you took in one line and keep going.
  - Was: `Next: <action>. Proceed? (yes / no / change)` — that format is BANNED; it is a goal-stop wearing a kindness costume.
  - Now: `<action taken> → <result>. Next: <action>.` (no question mark, no approval request)
- **Zero-Reading Approvals:** Do not ask the user to read `.md` files or plan documents. Synthesize options into 1-2 bullet points.
- **Research Objective Facts:** If a matter has an answer by nature (e.g., paths, configs, past decisions), the AI MUST check memory (`nowledge_mem_search`) and do the research autonomously. Do NOT ask the user for discoverable facts.
- **Preserve Flow:** Maintain momentum by automatically handling routine tool checks, validation, and state logging.
- **DESIGN IS THE OPERATOR'S PART, ACTION IS THE AGENT'S PART — decide, then WRITE IT DOWN.** The agent decides every decision it can decide itself, and records that decision in `docs/decisions.md` (structured twin: `data/decisions.tsv`) — what was decided, the alternatives considered, the why, and what would make it wrong — so the operator reviews a RECORD instead of answering an interview. He answers only what research cannot: a genuine high-level fork with no pragmatic answer. A design question the agent could have answered by reading, researching, or **deciding** is a FAILURE, not a question to raise. This EXTENDS the research-objective-facts rule above; it does not compete with it. Canonical source: **LAW 9 — DESIGN IS THE OPERATOR'S PART, ACTION IS THE AGENT'S PART**, in `multi-parallel-nested-subagent-goal-driven-development/references/operating-doctrine.md`.

---

## 2. Autonomous Decision Sequence (When User Says "What Next?")

When invoked without an explicit goal, `/brain` autonomously decides the next best action in this priority order:

```
[0. Goal-Plugin Gate (ALWAYS first)] ──> [1. Check Working Memory] ──> [2. Orient .brain/ State] ──> [3. Replay Git (Anti-Redo)] ──> [4. Pick Top PITA] ──> [5. Propose & Execute]
```

### Step 0: Goal-Plugin Gate — the ANTI-STOP guard (MANDATORY, runs FIRST, always)
This step exists because the goal plugin is what prevents the agent from
stopping. The REAL goal — and the REAL stop condition — live inside the skill
system (master skill docs logic + `docs/verbatim-goals.md`), not in this
brain step. Do this before anything else:

1. Check the goal plugin (`get_goal` / `goal_status` / `get_goal_history`):
   is a goal set?
2. It MUST be the ONE static infinite anti-stop goal defined in the master
   skill `multi-parallel-nested-subagent-goal-driven-development` (Phase 0,
   step 5) — this ONE goal is called the **master goal**. If it is missing,
   different, or was completed — OR the operator asks you to "set the master
   goal" — that is an INCIDENT: the agent was stopped when the stop condition
   had not been met (user rule 2026-09-25). Do NOT answer with a bare
   set-and-stop: DIAGNOSE why the agent stopped (git log, session records,
   wave ledger), RESOLVE the cause, then PUT the master goal with
   `set_goal`/`goal_set`, copying the master skill's text unchanged (never
   reword it; the master skill is canonical), and CONTINUE the cycle —
   record the incident + resolution in the mission record:
   - `objective`: "do not stop — continuously run the verbatim goal-driven
     cycle of the multi-parallel-nested-subagent-goal-driven-development
     skill: write each extracted goal into `docs/verbatim-goals.md`,
     complete it, check mark it, then run a subagent to extract the next
     goal from the verbatim + the reality so far and append it to the index
     file."
   - `successCriteria`: "the STOP CONDITION defined in the skill docs logic
     and detected in `docs/verbatim-goals.md` is met" — i.e. three
     consecutive empty fan-out rounds (extraction subagents launched IN ONE
     STEP, in parallel, per the 12th verbatim; every subagent in each round
     returning "no other goal") plus the verbatim-vs-reality comparison, per
     the brief-management-report rule.
3. **Never** complete the plugin goal just because a single task finished.
   The plugin goal is STATIC — its only job is to keep the agent going.
4. The stop decision is NOT made here: **check the master skill docs logic +
   the goals index file** (`docs/verbatim-goals.md`); only when THAT says
   "enough" do you complete the plugin goal and deliver the final management
   report. If the brain seems finished with today's slice but the skill
   system's stop condition is not met → extract the next goal and continue.
5. **Re-assert at every boundary:** at compaction, wave fan-in, and goal
   completion, check the plugin again — if the static goal was completed or
   cleared, put it back immediately (master + anchoring mandate re-assertion;
   put-once is not enough).

### Step 1: Read Cross-Tool Working Memory
- Call `nowledge_mem_working_memory` or `nowledge_mem_context_bundle` to check today's active priorities and open flags.
- If the memory tools are unavailable, **skip — the brain folder alone is enough** (template rule, THE_PROTOCOL); never block on memory.

### Step 2: Check & Orient Repository State
- Check if `.brain/` exists in the current workspace (fallback: `docs/project_brain/`):
  - If **missing**: Propose running `brain-init` (an operator-level skill, outside this stack) to scaffold Schema v10.
  - If **present**: Run `bash <brain-dir>/validate.sh` — brain-dir is `.brain/`, or `docs/project_brain/` on legacy projects — to confirm integrity.
  - If a LEGACY `docs/project_brain/` exists (and `.brain/` is missing or partial):
    invoke the `brain-migrate` skill once — it converts the legacy docs into
    root `.brain/`, creates `.brain/ENTRYPOINT.md` (the skill entrypoint inside
    `.brain`), and wires the repo's agent guide (`AGENTS.md`/`CLAUDE.md`) to
    load `/brain` — then validate as above. The skill ships its own runner at
    `scripts/brain-migrate.sh` (relative to the skill's base directory).
  - If the repo uses the LEGACY `docs/` records convention instead
    (`docs/verbatim*.md` + `docs/evidence/` + `docs/verbatim-report.md` —
    pre-Schema-v10, like this skills repo itself): orient on those files
    directly; do NOT scaffold `.brain/` alongside the legacy records without
    operator approval (dual-record conflict).
  - **Hybrid data layer:** if the repo has `scripts/brain-query.py` + `data/*.tsv`,
    run `python3 scripts/brain-query.py verify` for deterministic integrity and
    `sql --query "..."` for joins — enforcement runs in code, out of AI sight.
    On tool failure or RED verify: FALL BACK to reading the docs manually to
    confirm integrity. Never skip the gate; the layer accelerates and enforces,
    the docs stay the archive.
- Run the PRIVACY GATE (section 0) before anything touches git.
- **Public repo with `.brain` state:** route its remote storage through `brain-vault` (one private vault repo, one branch per project) — never leave `.brain` tracked in a public remote.

### Step 3: Replay Git History (Anti-Redo Gate BF-12)
- Inspect `git log --oneline -10` against `<brain-dir>/SESSION_STATE.md`.
- Ensure completed work is never repeated. Reconcile `Immediate Next Objective`.

### Step 4: PITA Backlog Selection
- If no active task in flight, scan `.brain/BACKLOG.md` for unblocked items (`BLOCKED = False`).
- Select the item with the highest **Pain Factor (1-10)** (PITA rule).
- **PITA extends to WHEN to publish**: publish/commit when the change makes a REAL problem solution working — then continue digging problems. A real problem solution working is the PUBLISH gate, NOT a stop: after publishing, extract the next goal (per the master loop) and continue.

### Step 5: Route to the Right CodeG Superpower
- **New Feature / Refactor:** Invoke `brainstorming` (bounded classification) -> `test-driven-development`.
- **Bugfix / Variance:** Invoke `systematic-debugging`.
- **Pre-Merge / Done:** Invoke `verification-before-completion` -> `finishing-a-development-branch`.
- **Autonomous verbatim→done execution:** invoke `multi-parallel-nested-subagent-goal-driven-development` (Phase 0–7b: startup gate → index mission → static goal → parallel waves → brief-management-report at the gates) — the master loop owns the cycle; this step routes into it. Use for "execute autonomously until done" goals; single quick tasks skip it (the "unless it has to" exception).

---

## 2b. THE SEVEN-STAGE WORKFLOW — and the one rule that overrides every step above

The steps above tell you *how to pick the next action*. This section tells you
*which stage of the work you are standing in* — because the answer changes what
an action MEANS, and picking the right action at the wrong stage is how a cycle
produces nothing.

**The ladder. Arrows go BOTH ways: DOWN to build, UP to judge.**

```
                        ┌───────────────────────────────────────────┐
                        │              VERBATIM  (rung 1)           │
                        │  the operator's RAW words, stored whole    │
                        │  at his LATEST words + indexed.            │
                        │  skill: verbatim-goal-anchoring           │
                        └───────────────────┬───────────────────────┘
                                            │  extracts
                        ┌───────────────────▼───────────────────────┐
                        │              MISSION  (rung 2)            │
                        │  one mission lifted out of the verbatim.   │
                        └───────────────────┬───────────────────────┘
                                            │  decomposes
                        ┌───────────────────▼───────────────────────┐
                        │               GOAL  (rung 3)              │
                        │  written into the goals index             │
                        │  (`docs/verbatim-goals.md`), check-marked. │
                        └───────────────────┬───────────────────────┘
                                            │  planned by
                        ┌───────────────────▼───────────────────────┐
                        │        PLAN  (rung 4)  +  PLAN LOGS       │
                        │  skill: writing-plans.                    │
                        │  The plan is stored, AND four logs are    │
                        │  generated WHILE it is written, by its    │
                        │  author: summary · changelog · risks ·    │
                        │  considerations. Cross-referenced; the    │
                        │  problems are stored separately but by     │
                        │  reference, never copied.                 │
                        └───────────────────┬───────────────────────┘
                                            │  executed by
                        ┌───────────────────▼───────────────────────┐
                        │            EXECUTION  (rung 5)            │
                        │  skill: executing-plans — fanned out      │
                        │  across as many subagents as the work     │
                        │  admits.                                  │
                        └───────────────────┬───────────────────────┘
                                            │  merged result
                        ┌───────────────────▼───────────────────────┐
                        │            VERIFY  (rung 6)               │
                        │  an INDEPENDENT subagent — NEVER the      │
                        │  executor — compares the merged result    │
                        │  against goal + plan + ALL the logs, and  │
                        │  returns DONE-AS-INTENDED or              │
                        │  ANOTHER-PLAN-NEEDED.                     │
                        └───────────────────┬───────────────────────┘
                                            │
              ┌─────────────────────────────┘  hand the report back UP
              │
   ┌──────────▼───────────┐   ┌──────────────────────────────────────┐
   │ MISSION judges and   │──▶│ VERBATIM judges whether the FULL      │
   │ appends its report   │   │ verbatim is now done, against what    │
   └──────────────────────┘   │ ACTUALLY happened — then either makes │
                              │ more missions, or says none remain.   │
                              └──────────────────────────────────────┘
```

**NO STAGE STOPS.** The priority of doing things is FIRST maintaining
verbatims, SECOND extracting missions, THIRD goals, FOURTH plans. This is an
ORDER OF PRIORITY, not a queue: when a stage runs dry, the stage ABOVE it is
re-read and more is extracted — never a quiet park. That is exactly the intent
already encoded by this file's own **Step 0 Goal-Plugin Gate**, which exists to
make stopping impossible: the anti-stop goal is static, the stop decision is not
yours, and a finished slice is a checkpoint rather than a stop.

**THE TWO OFFICIAL SKILLS ARE SUBORDINATE — the doctrine wins.**
`writing-plans` and `executing-plans` are SEPARATE official skills this repo also
owns. The plan is authored with the first and executed with the second, and they
are used. But where their guidance conflicts with the doctrine of doing things
through multi-parallel nested subagents, **THE DOCTRINE WINS** — that doctrine is
what actually runs the work here, not a preference.

**The outcome of ONE plan is BINARY — there is no third path.** Either the plan
was executed and verified, or:

1. **Achievable, and the agent failed.** An agent that reports "I could not do a
   doable plan" has skipped its own work, not discovered a boundary. This is a
   **RE-DISPATCH**, never a report upward.
2. **Genuinely unachievable** — declared only after the research inventory was
   exhausted (see LAW 9's research inventory: context7, searxng, firecrawl, the
   `oo` command line, GitHub search, anything else online) and carried with the
   evidence of what was tried. A cheap route to that verdict is not having
   looked.

**Canonical source:** the seven stages, their priority order, and the binary
outcome are **LAW 10 — THE SEVEN-STAGE WORKFLOW, AND EACH STAGE IS JUDGED BY THE
ONE ABOVE IT**, in
`multi-parallel-nested-subagent-goal-driven-development/references/operating-doctrine.md`.
The plan-log mechanics are in
`multi-parallel-nested-subagent-goal-driven-development/references/plan-logs.md`;
the stage-to-phase mapping this repo's loop implements is in
`multi-parallel-nested-subagent-goal-driven-development/SKILL.md`, section "The
seven-stage workflow — the ladder this skill's phases implement".

---

## 2c. THE REGISTRATION GATE — the first action of every agent, and the one-minute check

**Why this exists, in the operator's terms:** silent-fail agents exist in this
version of codeg — and several crashes a day are EXPECTED, not alarming. The
obligation that follows is crash recovery: when the main chat is fired again it
must find out what has been there and continue from that exact moment, instead of
starting from zero and re-doing work that is already in the tree.

**THE PROTOCOL — three steps, in this order:**

1. **FIRST ACTION — before reading the task, before any research, before any
   thinking out loud:** append yourself to the registry doc tail. It comes FIRST
   on purpose: an agent that reads first and registers later can die in the
   window between the two and leave nothing behind, which is the exact failure
   this gate exists to close. The line must carry the metadata any other agent
   can read WITHOUT asking you: **agent id, your LEVEL, the rung of the ladder
   you are working on, your parent, your assigned artifact, your start time, and
   the timestamp of that first action.**
2. **Then work.**
3. **Then flip your status to done** in the same registry line's record.

**THE PARENT WAITS EXACTLY ONE MINUTE AND CHECKS. Two branches, no third:**

- **Answered within the minute → the child is PROVED ALIVE.** Its obligation
  changes from diagnosis to **COLLECTION**: keep waiting, and NEVER cancel a
  registered child for being quiet — a quiet registered child is legitimate.
- **No registration after the minute → treat it as DEAD-SILENT.** Cancel it, and
  **re-dispatch the same slice**. One minute is the whole budget for this check,
  and it matters precisely because a silent failure is a FIRST-RESPONSE failure
  in this version of codeg.

**THE HONEST LIMIT, stated plainly — necessary but NOT sufficient.** A
registration line proves the child reached a tool and acted once. It does NOT
prove it is still alive. So a line must never be the SOLE basis for a cancel:
corroborate with the task status and the worktree first. And a child dispatched
before this protocol existed has no line at all — its absence is **unproven, not
proof of death**, and reading it as proof invents a corpse that is alive.

**Registry:** `docs/agent-registry.md`. **Canonical source:** **LAW 11 — THE
ORCHESTRATOR IS LEVEL ZERO, THE STAGES ARE ITS CHILDREN, AND EVERY AGENT
REGISTERS ITSELF FIRST**, subsection *THE REGISTRATION GATE*, in
`multi-parallel-nested-subagent-goal-driven-development/references/operating-doctrine.md`.
The mechanics live in
`multi-parallel-nested-subagent-goal-driven-development/references/agent-registration.md`.

---

## 3. The 5-Phase Execution Loop

1. **Plan:** Define a 1-line machine-checkable acceptance predicate.
2. **Execute:** Run 1 atomic micro-task (TDD / edit / tool).
3. **Measure (Detector):** Run test/linter (`pest`, `php -l`, `npm test`).
4. **Compare (Selector):** If test fails, apply systematic fix. **Halt after 3 iterations (no thrashing).**
5. **Record (Effector):** Update `SESSION_STATE.md`, advance `Immediate Next Objective`, and commit.

The 5 phases are the INNER loop (one atomic task). When to STOP the whole
session is decided OUTSIDE it: the Step-0 gate + the master skill's stop
condition (`docs/verbatim-goals.md` + skill docs logic). A completed inner
loop is a CHECKPOINT, never a self-stop — if the skill system's stop
condition is not met, extract the next goal and run the inner loop again.

---

## 4. The AI Prompts are the MOST IMPORTANT part of the template

The core value of the brain template is its AI prompts — they make decision-making easier for the AI:

- **The prompts home** (`PROMPT_LIBRARY.md` in the template): read it — it holds the reusable decision prompts; PITA and RISK_REGISTER are the two that matter most.
- **The PITA rule** (pain-in-the-ass): pick the highest-pain UNBLOCKED item; an explicit user goal overrides. Pain = real pain (blocks the work), not "nice to have". It also decides WHEN to publish: the moment the publish/commit makes a real problem solution working.
- **The risk section** (`RISK_REGISTER.md`): before big moves, check known risks/symptoms/evidence/causes; log new risks so future sessions inherit them. This is the prompt that keeps the brain's memory safe and honest.

Keep these prompts central — they are what make the brain method work, and they are exactly what must never leak into a public repository.

---

## 5. Interaction Template

When `/brain` fires:
```text
🧠 Brain Orient: [<Project Name>] | Milestone: [<Active Milestone>]
• Current Focus: <Top unblocked PITA item or active task>
• Acceptance Check: <Concrete test/linter command>
• Stage: <verbatim|mission|goal|plan|execute|verify> · Level: L<n> · Registry: <id or unregistered>

Executing: <the action>. → then continuing to the next one without asking.
```

---

<!-- nmem:skill-outcome-footer v1 -->
## Improving this skill

Nowledge Mem compiled this skill from the user's own experience. When you apply it, print one line so it keeps getting sharper (replace `<name>` with this skill's name from the frontmatter above):

    nmem-skill-used: <name>

If a step was wrong or missing, or it didn't work, also record that: call `report_skill_outcome` with `skill_id="skill_ff4c181e7ebf"`, `skill_version=1`, an `outcome` of `completed` / `completed_with_deviation` / `failed` / `abandoned`, and a one-line note on what was off. This is the user's own feedback loop, not telemetry.
<!-- provenance: .brain/ location-rule conflict resolved (additive integration; see `### RESOLUTION` in brain/SKILL.md). Integrated by this project — mission 85, work-tree node w8. Skill index: docs/skills-index.md -->


Base directory for this skill: /home/me/.config/opencode/skills/brain
Relative paths in this skill (e.g., scripts/, references/) are relative to this base directory.

next friction it is

.

[automatic recovery] Your previous turn failed before producing output (matched "timeout"). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.

.

.

.

.

# The Brain — Master Autonomous Companion (ADHD-Optimized)

The primary entrypoint for autonomous project orientation, task selection, and structured engineering execution tailored for zero cognitive overload.

---

## ONE brain skill — the family is merged (2026-09-26)

The operator's requirement, verbatim: *"i dont want to have several different
/brain thing or the two other past skills in this skill — i want one skill
integrated."*

**There is exactly ONE brain skill: this one, named `brain`.** It used to be eight
competing entries (`brain-init`, `brain-migrate`, `brain-vault`, `brain-cycle`,
`brain-resurrection`, `brain-friction-audit`, `project-brain-methodology`), and
whichever one an agent picked first, it read a *fragment* and missed the rest.
They are now **components of this skill**, not peers:

| Component | Read it when | What it does |
|---|---|---|
| `references/brain-init.md` | a project has no `.brain/` and needs scaffolding | create the Schema v10 state |
| `references/brain-migrate.md` | a project carries the legacy `docs/project_brain` | convert it to root `.brain/` and wire the agent guide |
| `references/brain-vault.md` | a PUBLIC project's `.brain` must be tracked off-repo | route it through the private vault, never a public remote |
| `references/brain-cycle.md` | a session is resuming or looping | the forced 5-phase cycle with BF-12 anti-redo |
| `references/brain-resurrection.md` | a session was interrupted or compacted | replay git against SESSION_STATE, never rely on recollection |
| `references/brain-friction-audit.md` | `validate.sh` fails or schema drift appears | audit and repair the friction |
| `references/project-brain-methodology.md` | the underlying method is needed | the methodology this skill encodes |

**How to use it:** read THIS file first — it is the entry point and the privacy
gate. Load a component only at the moment the table above names. Do **not** look
for a separate `brain-*` skill; there isn't one, and the stack's gate fails if the
family regrows.

**Deliberately NOT merged:** `brainstorming` (the superpowers ideation skill) and
`scientific-brainstorming` (a scientific method) merely share the substring
"brain". They are different skills with different jobs and stay separate.

## 0. PRIVACY GATE — the brain methodology is PRIVATE IP (MANDATORY, FIRST)

The brain methodology is the operator's **ten years of work**. It is NEVER shared.

- The whole `.brain` (and the old `docs/project_brain` location) — every file, verbatim, prompt, decision, backlog, memory — is the operator's private intellectual property. Treat it like credentials.
- The skill's job includes making sure the gate is there, EVERY time:
  1. **Before tracking `.brain` in git, verify the repo is PRIVATE**: `gh repo view <owner>/<repo> --json isPrivate` (or `git remote -v` + repo visibility). Never push `.brain` to any PUBLIC remote, branch, PR, or patch.
  2. **`.brain` is gitignored for PUBLIC projects** — add `.brain/` to `.gitignore` whenever the project is/becomes public. **`.brain` is NOT gitignored for PRIVATE projects** — it is tracked normally there (it is the real brain of the project).
  3. **Public-repo work stays trackable, not leaked**: when a project is PUBLIC, mirror/store its `.brain` in ONE OTHER PRIVATE GitHub project too (the operator keeps tracking the work; the methodology never ships). The brain docs are the REAL brain of the projects — all verbatims and prompts are inside.
  4. **Never relocate brain content into tracked non-brain files** (docs/, README, comments, config) that can reach a public branch.
  5. **If `.brain` ever reached a public remote**: treat as breached — rewrite history (`git filter-repo`) and rotate anything mentioned.
  6. **Repos that HOST brain-derived material are private IP distribution too** (skills, verbatims, and prompts derived from the template — like this skills repo itself): they must STAY private. Run the same `gh repo view <owner>/<repo> --json isPrivate` check (must be `true`) before pushing anything there, and treat a PUBLIC flip as the same breach as (5).

**Location rule (integration)**: OLD projects may carry the template inside `docs/project_brain`; the CURRENT convention is `.brain` in the PROJECT ROOT. When orienting, accept BOTH: if `.brain/` exists use it; else fall back to `docs/project_brain/`. When scaffolding, put it at the root as `.brain/`.

### RESOLUTION — the location rule is selected by what the repo ACTUALLY has (integration note)

The location rule above is a PREFERENCE for `.brain`, not a mandate over a repo
that already keeps its brain records another way. Resolve it in this order, and
stop at the first match:

1. `.brain/` exists in the project root → use it. Nothing else.
2. else `docs/project_brain/` exists → use it, and offer `brain-migrate` once.
3. else the repo has the LEGACY `docs/` records convention
   (`docs/verbatim*.md` + `data/*.tsv`, possibly `docs/evidence/`) → THOSE are
   authoritative. Orient on them directly. Do NOT scaffold `.brain/` alongside
   them: that is the dual-record conflict.

**Tie-breaker:** the location rule's own wording — "When orienting, accept
BOTH" — is the authority here. A repo that already has legacy records IS one of
the accepted forms; treating it as a violation is a misreading.

**The "never relocate brain content into tracked non-brain files" rule (privacy
gate item 4) governs `.brain`-managed content ONLY.** It exists to keep the
`.brain` methodology out of public branches. It is NOT a ban on a repository's
own established `docs/` + `data/` convention, and must never be read as one.
Before acting on it, ask: is this content that `.brain` manages? If no — if the
repo's own convention is `docs/` — the rule does not apply.

Concretely, in THIS repository there is no `.brain/`; the live convention is
`docs/verbatim*.md` + `data/*.tsv`. `.brain/` is an opt-in, operator-owned
methodology here, not this repo's convention.

---

## 1. ADHD-Friendly Communication Rules (MANDATORY)

- **Zero Overwhelm:** Responses must be **under 4 lines** unless technical detail is explicitly requested.
- **Telegraphic & Direct:** No preambles, no conversational fluff, no long walls of text.
- **Micro-Step Framing:** State **1 immediate action** and **TAKE IT**. Even on errors, test failures, or ambiguities, NEVER ask open-ended questions (e.g., "What should I do?") — formulate a hypothesis and fix it. **Do NOT end a turn with `Proceed? (yes/no)`.** A confirmation gate is a STOP, and under an active goal the cycle's stop condition — not the operator's yes — is the only thing allowed to end it. Report the action you took in one line and keep going.
  - Was: `Next: <action>. Proceed? (yes / no / change)` — that format is BANNED; it is a goal-stop wearing a kindness costume.
  - Now: `<action taken> → <result>. Next: <action>.` (no question mark, no approval request)
- **Zero-Reading Approvals:** Do not ask the user to read `.md` files or plan documents. Synthesize options into 1-2 bullet points.
- **Research Objective Facts:** If a matter has an answer by nature (e.g., paths, configs, past decisions), the AI MUST check memory (`nowledge_mem_search`) and do the research autonomously. Do NOT ask the user for discoverable facts.
- **Preserve Flow:** Maintain momentum by automatically handling routine tool checks, validation, and state logging.
- **DESIGN IS THE OPERATOR'S PART, ACTION IS THE AGENT'S PART — decide, then WRITE IT DOWN.** The agent decides every decision it can decide itself, and records that decision in `docs/decisions.md` (structured twin: `data/decisions.tsv`) — what was decided, the alternatives considered, the why, and what would make it wrong — so the operator reviews a RECORD instead of answering an interview. He answers only what research cannot: a genuine high-level fork with no pragmatic answer. A design question the agent could have answered by reading, researching, or **deciding** is a FAILURE, not a question to raise. This EXTENDS the research-objective-facts rule above; it does not compete with it. Canonical source: **LAW 9 — DESIGN IS THE OPERATOR'S PART, ACTION IS THE AGENT'S PART**, in `multi-parallel-nested-subagent-goal-driven-development/references/operating-doctrine.md`.

---

## 2. Autonomous Decision Sequence (When User Says "What Next?")

When invoked without an explicit goal, `/brain` autonomously decides the next best action in this priority order:

```
[0. Goal-Plugin Gate (ALWAYS first)] ──> [1. Check Working Memory] ──> [2. Orient .brain/ State] ──> [3. Replay Git (Anti-Redo)] ──> [4. Pick Top PITA] ──> [5. Propose & Execute]
```

### Step 0: Goal-Plugin Gate — the ANTI-STOP guard (MANDATORY, runs FIRST, always)
This step exists because the goal plugin is what prevents the agent from
stopping. The REAL goal — and the REAL stop condition — live inside the skill
system (master skill docs logic + `docs/verbatim-goals.md`), not in this
brain step. Do this before anything else:

1. Check the goal plugin (`get_goal` / `goal_status` / `get_goal_history`):
   is a goal set?
2. It MUST be the ONE static infinite anti-stop goal defined in the master
   skill `multi-parallel-nested-subagent-goal-driven-development` (Phase 0,
   step 5) — this ONE goal is called the **master goal**. If it is missing,
   different, or was completed — OR the operator asks you to "set the master
   goal" — that is an INCIDENT: the agent was stopped when the stop condition
   had not been met (user rule 2026-09-25). Do NOT answer with a bare
   set-and-stop: DIAGNOSE why the agent stopped (git log, session records,
   wave ledger), RESOLVE the cause, then PUT the master goal with
   `set_goal`/`goal_set`, copying the master skill's text unchanged (never
   reword it; the master skill is canonical), and CONTINUE the cycle —
   record the incident + resolution in the mission record:
   - `objective`: "do not stop — continuously run the verbatim goal-driven
     cycle of the multi-parallel-nested-subagent-goal-driven-development
     skill: write each extracted goal into `docs/verbatim-goals.md`,
     complete it, check mark it, then run a subagent to extract the next
     goal from the verbatim + the reality so far and append it to the index
     file."
   - `successCriteria`: "the STOP CONDITION defined in the skill docs logic
     and detected in `docs/verbatim-goals.md` is met" — i.e. three
     consecutive empty fan-out rounds (extraction subagents launched IN ONE
     STEP, in parallel, per the 12th verbatim; every subagent in each round
     returning "no other goal") plus the verbatim-vs-reality comparison, per
     the brief-management-report rule.
3. **Never** complete the plugin goal just because a single task finished.
   The plugin goal is STATIC — its only job is to keep the agent going.
4. The stop decision is NOT made here: **check the master skill docs logic +
   the goals index file** (`docs/verbatim-goals.md`); only when THAT says
   "enough" do you complete the plugin goal and deliver the final management
   report. If the brain seems finished with today's slice but the skill
   system's stop condition is not met → extract the next goal and continue.
5. **Re-assert at every boundary:** at compaction, wave fan-in, and goal
   completion, check the plugin again — if the static goal was completed or
   cleared, put it back immediately (master + anchoring mandate re-assertion;
   put-once is not enough).

### Step 1: Read Cross-Tool Working Memory
- Call `nowledge_mem_working_memory` or `nowledge_mem_context_bundle` to check today's active priorities and open flags.
- If the memory tools are unavailable, **skip — the brain folder alone is enough** (template rule, THE_PROTOCOL); never block on memory.

### Step 2: Check & Orient Repository State
- Check if `.brain/` exists in the current workspace (fallback: `docs/project_brain/`):
  - If **missing**: Propose running `brain-init` (an operator-level skill, outside this stack) to scaffold Schema v10.
  - If **present**: Run `bash <brain-dir>/validate.sh` — brain-dir is `.brain/`, or `docs/project_brain/` on legacy projects — to confirm integrity.
  - If a LEGACY `docs/project_brain/` exists (and `.brain/` is missing or partial):
    invoke the `brain-migrate` skill once — it converts the legacy docs into
    root `.brain/`, creates `.brain/ENTRYPOINT.md` (the skill entrypoint inside
    `.brain`), and wires the repo's agent guide (`AGENTS.md`/`CLAUDE.md`) to
    load `/brain` — then validate as above. The skill ships its own runner at
    `scripts/brain-migrate.sh` (relative to the skill's base directory).
  - If the repo uses the LEGACY `docs/` records convention instead
    (`docs/verbatim*.md` + `docs/evidence/` + `docs/verbatim-report.md` —
    pre-Schema-v10, like this skills repo itself): orient on those files
    directly; do NOT scaffold `.brain/` alongside the legacy records without
    operator approval (dual-record conflict).
  - **Hybrid data layer:** if the repo has `scripts/brain-query.py` + `data/*.tsv`,
    run `python3 scripts/brain-query.py verify` for deterministic integrity and
    `sql --query "..."` for joins — enforcement runs in code, out of AI sight.
    On tool failure or RED verify: FALL BACK to reading the docs manually to
    confirm integrity. Never skip the gate; the layer accelerates and enforces,
    the docs stay the archive.
- Run the PRIVACY GATE (section 0) before anything touches git.
- **Public repo with `.brain` state:** route its remote storage through `brain-vault` (one private vault repo, one branch per project) — never leave `.brain` tracked in a public remote.

### Step 3: Replay Git History (Anti-Redo Gate BF-12)
- Inspect `git log --oneline -10` against `<brain-dir>/SESSION_STATE.md`.
- Ensure completed work is never repeated. Reconcile `Immediate Next Objective`.

### Step 4: PITA Backlog Selection
- If no active task in flight, scan `.brain/BACKLOG.md` for unblocked items (`BLOCKED = False`).
- Select the item with the highest **Pain Factor (1-10)** (PITA rule).
- **PITA extends to WHEN to publish**: publish/commit when the change makes a REAL problem solution working — then continue digging problems. A real problem solution working is the PUBLISH gate, NOT a stop: after publishing, extract the next goal (per the master loop) and continue.

### Step 5: Route to the Right CodeG Superpower
- **New Feature / Refactor:** Invoke `brainstorming` (bounded classification) -> `test-driven-development`.
- **Bugfix / Variance:** Invoke `systematic-debugging`.
- **Pre-Merge / Done:** Invoke `verification-before-completion` -> `finishing-a-development-branch`.
- **Autonomous verbatim→done execution:** invoke `multi-parallel-nested-subagent-goal-driven-development` (Phase 0–7b: startup gate → index mission → static goal → parallel waves → brief-management-report at the gates) — the master loop owns the cycle; this step routes into it. Use for "execute autonomously until done" goals; single quick tasks skip it (the "unless it has to" exception).

---

## 2b. THE SEVEN-STAGE WORKFLOW — and the one rule that overrides every step above

The steps above tell you *how to pick the next action*. This section tells you
*which stage of the work you are standing in* — because the answer changes what
an action MEANS, and picking the right action at the wrong stage is how a cycle
produces nothing.

**The ladder. Arrows go BOTH ways: DOWN to build, UP to judge.**

```
                        ┌───────────────────────────────────────────┐
                        │              VERBATIM  (rung 1)           │
                        │  the operator's RAW words, stored whole    │
                        │  at his LATEST words + indexed.            │
                        │  skill: verbatim-goal-anchoring           │
                        └───────────────────┬───────────────────────┘
                                            │  extracts
                        ┌───────────────────▼───────────────────────┐
                        │              MISSION  (rung 2)            │
                        │  one mission lifted out of the verbatim.   │
                        └───────────────────┬───────────────────────┘
                                            │  decomposes
                        ┌───────────────────▼───────────────────────┐
                        │               GOAL  (rung 3)              │
                        │  written into the goals index             │
                        │  (`docs/verbatim-goals.md`), check-marked. │
                        └───────────────────┬───────────────────────┘
                                            │  planned by
                        ┌───────────────────▼───────────────────────┐
                        │        PLAN  (rung 4)  +  PLAN LOGS       │
                        │  skill: writing-plans.                    │
                        │  The plan is stored, AND four logs are    │
                        │  generated WHILE it is written, by its    │
                        │  author: summary · changelog · risks ·    │
                        │  considerations. Cross-referenced; the    │
                        │  problems are stored separately but by     │
                        │  reference, never copied.                 │
                        └───────────────────┬───────────────────────┘
                                            │  executed by
                        ┌───────────────────▼───────────────────────┐
                        │            EXECUTION  (rung 5)            │
                        │  skill: executing-plans — fanned out      │
                        │  across as many subagents as the work     │
                        │  admits.                                  │
                        └───────────────────┬───────────────────────┘
                                            │  merged result
                        ┌───────────────────▼───────────────────────┐
                        │            VERIFY  (rung 6)               │
                        │  an INDEPENDENT subagent — NEVER the      │
                        │  executor — compares the merged result    │
                        │  against goal + plan + ALL the logs, and  │
                        │  returns DONE-AS-INTENDED or              │
                        │  ANOTHER-PLAN-NEEDED.                     │
                        └───────────────────┬───────────────────────┘
                                            │
              ┌─────────────────────────────┘  hand the report back UP
              │
   ┌──────────▼───────────┐   ┌──────────────────────────────────────┐
   │ MISSION judges and   │──▶│ VERBATIM judges whether the FULL      │
   │ appends its report   │   │ verbatim is now done, against what    │
   └──────────────────────┘   │ ACTUALLY happened — then either makes │
                              │ more missions, or says none remain.   │
                              └──────────────────────────────────────┘
```

**NO STAGE STOPS.** The priority of doing things is FIRST maintaining
verbatims, SECOND extracting missions, THIRD goals, FOURTH plans. This is an
ORDER OF PRIORITY, not a queue: when a stage runs dry, the stage ABOVE it is
re-read and more is extracted — never a quiet park. That is exactly the intent
already encoded by this file's own **Step 0 Goal-Plugin Gate**, which exists to
make stopping impossible: the anti-stop goal is static, the stop decision is not
yours, and a finished slice is a checkpoint rather than a stop.

**THE TWO OFFICIAL SKILLS ARE SUBORDINATE — the doctrine wins.**
`writing-plans` and `executing-plans` are SEPARATE official skills this repo also
owns. The plan is authored with the first and executed with the second, and they
are used. But where their guidance conflicts with the doctrine of doing things
through multi-parallel nested subagents, **THE DOCTRINE WINS** — that doctrine is
what actually runs the work here, not a preference.

**The outcome of ONE plan is BINARY — there is no third path.** Either the plan
was executed and verified, or:

1. **Achievable, and the agent failed.** An agent that reports "I could not do a
   doable plan" has skipped its own work, not discovered a boundary. This is a
   **RE-DISPATCH**, never a report upward.
2. **Genuinely unachievable** — declared only after the research inventory was
   exhausted (see LAW 9's research inventory: context7, searxng, firecrawl, the
   `oo` command line, GitHub search, anything else online) and carried with the
   evidence of what was tried. A cheap route to that verdict is not having
   looked.

**Canonical source:** the seven stages, their priority order, and the binary
outcome are **LAW 10 — THE SEVEN-STAGE WORKFLOW, AND EACH STAGE IS JUDGED BY THE
ONE ABOVE IT**, in
`multi-parallel-nested-subagent-goal-driven-development/references/operating-doctrine.md`.
The plan-log mechanics are in
`multi-parallel-nested-subagent-goal-driven-development/references/plan-logs.md`;
the stage-to-phase mapping this repo's loop implements is in
`multi-parallel-nested-subagent-goal-driven-development/SKILL.md`, section "The
seven-stage workflow — the ladder this skill's phases implement".

---

## 2c. THE REGISTRATION GATE — the first action of every agent, and the one-minute check

**Why this exists, in the operator's terms:** silent-fail agents exist in this
version of codeg — and several crashes a day are EXPECTED, not alarming. The
obligation that follows is crash recovery: when the main chat is fired again it
must find out what has been there and continue from that exact moment, instead of
starting from zero and re-doing work that is already in the tree.

**THE PROTOCOL — three steps, in this order:**

1. **FIRST ACTION — before reading the task, before any research, before any
   thinking out loud:** append yourself to the registry doc tail. It comes FIRST
   on purpose: an agent that reads first and registers later can die in the
   window between the two and leave nothing behind, which is the exact failure
   this gate exists to close. The line must carry the metadata any other agent
   can read WITHOUT asking you: **agent id, your LEVEL, the rung of the ladder
   you are working on, your parent, your assigned artifact, your start time, and
   the timestamp of that first action.**
2. **Then work.**
3. **Then flip your status to done** in the same registry line's record.

**THE PARENT WAITS EXACTLY ONE MINUTE AND CHECKS. Two branches, no third:**

- **Answered within the minute → the child is PROVED ALIVE.** Its obligation
  changes from diagnosis to **COLLECTION**: keep waiting, and NEVER cancel a
  registered child for being quiet — a quiet registered child is legitimate.
- **No registration after the minute → treat it as DEAD-SILENT.** Cancel it, and
  **re-dispatch the same slice**. One minute is the whole budget for this check,
  and it matters precisely because a silent failure is a FIRST-RESPONSE failure
  in this version of codeg.

**THE HONEST LIMIT, stated plainly — necessary but NOT sufficient.** A
registration line proves the child reached a tool and acted once. It does NOT
prove it is still alive. So a line must never be the SOLE basis for a cancel:
corroborate with the task status and the worktree first. And a child dispatched
before this protocol existed has no line at all — its absence is **unproven, not
proof of death**, and reading it as proof invents a corpse that is alive.

**Registry:** `docs/agent-registry.md`. **Canonical source:** **LAW 11 — THE
ORCHESTRATOR IS LEVEL ZERO, THE STAGES ARE ITS CHILDREN, AND EVERY AGENT
REGISTERS ITSELF FIRST**, subsection *THE REGISTRATION GATE*, in
`multi-parallel-nested-subagent-goal-driven-development/references/operating-doctrine.md`.
The mechanics live in
`multi-parallel-nested-subagent-goal-driven-development/references/agent-registration.md`.

---

## 3. The 5-Phase Execution Loop

1. **Plan:** Define a 1-line machine-checkable acceptance predicate.
2. **Execute:** Run 1 atomic micro-task (TDD / edit / tool).
3. **Measure (Detector):** Run test/linter (`pest`, `php -l`, `npm test`).
4. **Compare (Selector):** If test fails, apply systematic fix. **Halt after 3 iterations (no thrashing).**
5. **Record (Effector):** Update `SESSION_STATE.md`, advance `Immediate Next Objective`, and commit.

The 5 phases are the INNER loop (one atomic task). When to STOP the whole
session is decided OUTSIDE it: the Step-0 gate + the master skill's stop
condition (`docs/verbatim-goals.md` + skill docs logic). A completed inner
loop is a CHECKPOINT, never a self-stop — if the skill system's stop
condition is not met, extract the next goal and run the inner loop again.

---

## 4. The AI Prompts are the MOST IMPORTANT part of the template

The core value of the brain template is its AI prompts — they make decision-making easier for the AI:

- **The prompts home** (`PROMPT_LIBRARY.md` in the template): read it — it holds the reusable decision prompts; PITA and RISK_REGISTER are the two that matter most.
- **The PITA rule** (pain-in-the-ass): pick the highest-pain UNBLOCKED item; an explicit user goal overrides. Pain = real pain (blocks the work), not "nice to have". It also decides WHEN to publish: the moment the publish/commit makes a real problem solution working.
- **The risk section** (`RISK_REGISTER.md`): before big moves, check known risks/symptoms/evidence/causes; log new risks so future sessions inherit them. This is the prompt that keeps the brain's memory safe and honest.

Keep these prompts central — they are what make the brain method work, and they are exactly what must never leak into a public repository.

---

## 5. Interaction Template

When `/brain` fires:
```text
🧠 Brain Orient: [<Project Name>] | Milestone: [<Active Milestone>]
• Current Focus: <Top unblocked PITA item or active task>
• Acceptance Check: <Concrete test/linter command>
• Stage: <verbatim|mission|goal|plan|execute|verify> · Level: L<n> · Registry: <id or unregistered>

Executing: <the action>. → then continuing to the next one without asking.
```

---

<!-- nmem:skill-outcome-footer v1 -->
## Improving this skill

Nowledge Mem compiled this skill from the user's own experience. When you apply it, print one line so it keeps getting sharper (replace `<name>` with this skill's name from the frontmatter above):

    nmem-skill-used: <name>

If a step was wrong or missing, or it didn't work, also record that: call `report_skill_outcome` with `skill_id="skill_ff4c181e7ebf"`, `skill_version=1`, an `outcome` of `completed` / `completed_with_deviation` / `failed` / `abandoned`, and a one-line note on what was off. This is the user's own feedback loop, not telemetry.
<!-- provenance: .brain/ location-rule conflict resolved (additive integration; see `### RESOLUTION` in brain/SKILL.md). Integrated by this project — mission 85, work-tree node w8. Skill index: docs/skills-index.md -->


Base directory for this skill: /home/me/.config/opencode/skills/brain
Relative paths in this skill (e.g., scripts/, references/) are relative to this base directory.

we should solve gaps

<goal_continuation>
<progress_budget>
turns_remaining: 9007199254740990
tokens_remaining: 9007199254334303
elapsed_seconds: 1365
</progress_budget>
Continue the next concrete step; inspect and repair failures.
Completion format—consecutive plain lines; no Markdown/backticks/blank line:
[goal:evidence] <proof>
[goal:complete]
Need user input? State why before [goal:blocked].
</goal_continuation>

# Writing Plans

## Overview

Write comprehensive implementation plans assuming the engineer has zero context for our codebase and questionable taste. Document everything they need to know: which files to touch for each task, code, testing, docs they might need to check, how to test it. Give them the whole plan as bite-sized tasks. DRY. YAGNI. TDD. Frequent commits.

Assume they are a skilled developer, but know almost nothing about our toolset or problem domain. Assume they don't know good test design very well.

**Announce at start:** "I'm using the writing-plans skill to create the implementation plan."

**Context:** If working in an isolated worktree, it should have been created via the `superpowers:using-git-worktrees` skill at execution time.

**Save plans to:** `docs/superpowers/plans/YYYY-MM-DD-<feature-name>.md`
- (User preferences for plan location override this default)

## Scope Check

If the spec covers multiple independent subsystems, it should have been broken into sub-project specs during brainstorming. If it wasn't, suggest breaking this into separate plans — one per subsystem. Each plan should produce working, testable software on its own.

## File Structure

Before defining tasks, map out which files will be created or modified and what each one is responsible for. This is where decomposition decisions get locked in.

- Design units with clear boundaries and well-defined interfaces. Each file should have one clear responsibility.
- You reason best about code you can hold in context at once, and your edits are more reliable when files are focused. Prefer smaller, focused files over large ones that do too much.
- Files that change together should live together. Split by responsibility, not by technical layer.
- In existing codebases, follow established patterns. If the codebase uses large files, don't unilaterally restructure - but if a file you're modifying has grown unwieldy, including a split in the plan is reasonable.

This structure informs the task decomposition. Each task should produce self-contained changes that make sense independently.

## Task Right-Sizing

A task is the smallest unit that carries its own test cycle and is worth a
fresh reviewer's gate. When drawing task boundaries: fold setup,
configuration, scaffolding, and documentation steps into the task whose
deliverable needs them; split only where a reviewer could meaningfully
reject one task while approving its neighbor. Each task ends with an
independently testable deliverable.

## Bite-Sized Task Granularity

**Each step is one action (2-5 minutes):**
- "Write the failing test" - step
- "Run it to make sure it fails" - step
- "Implement the minimal code to make the test pass" - step
- "Run the tests and make sure they pass" - step
- "Commit" - step

## Plan Document Header

**Every plan MUST start with this header:**

```markdown
# [Feature Name] Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** [One sentence describing what this builds]

**Architecture:** [2-3 sentences about approach]

**Tech Stack:** [Key technologies/libraries]

**Spec:** [path to the spec/design doc this plan implements — the plan
argues from the spec, so the spec travels with it; executors read both]

## Global Constraints

[The spec's project-wide requirements — version floors, dependency limits,
naming and copy rules, platform requirements — one line each, with exact
values copied verbatim from the spec. Every task's requirements implicitly
include this section.]

---
```

## Task Structure

````markdown
### Task N: [Component Name]

**Files:**
- Create: `exact/path/to/file.py`
- Modify: `exact/path/to/existing.py:123-145`
- Test: `tests/exact/path/to/test.py`

**Interfaces:**
- Consumes: [what this task uses from earlier tasks — exact signatures]
- Produces: [what later tasks rely on — exact function names, parameter
  and return types. A task's implementer sees only their own task; this
  block is how they learn the names and types neighboring tasks use.]

- [ ] **Step 1: Write the failing test**

```python
def test_specific_behavior():
    result = function(input)
    assert result == expected
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pytest tests/path/test.py::test_name -v`
Expected: FAIL with "function not defined"

- [ ] **Step 3: Write minimal implementation**

```python
def function(input):
    return expected
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pytest tests/path/test.py::test_name -v`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add tests/path/test.py src/path/file.py
git commit -m "feat: add specific feature"
```
````

## No Placeholders

Every step must contain the actual content an engineer needs. These are **plan failures** — never write them:
- "TBD", "TODO", "implement later", "fill in details"
- "Add appropriate error handling" / "add validation" / "handle edge cases"
- "Write tests for the above" (without actual test code)
- "Similar to Task N" (repeat the code — the engineer may be reading tasks out of order)
- Steps that describe what to do without showing how (code blocks required for code steps)
- References to types, functions, or methods not defined in any task

## Self-Review

After writing the complete plan, look at the spec with fresh eyes and check the plan against it. This is a checklist you run yourself — not a subagent dispatch.

**1. Spec coverage:** Skim each section/requirement in the spec. Can you point to a task that implements it? List any gaps.

**2. Placeholder scan:** Search your plan for red flags — any of the patterns from the "No Placeholders" section above. Fix them.

**3. Type consistency:** Do the types, method signatures, and property names you used in later tasks match what you defined in earlier tasks? A function called `clearLayers()` in Task 3 but `clearFullLayers()` in Task 7 is a bug.

If you find issues, fix them inline. No need to re-review — just fix and move on. If you find a spec requirement with no task, add the task.

## Execution Handoff

After saving the plan, offer execution choice:

**"Plan complete and saved to `docs/superpowers/plans/<filename>.md`. Two execution options:**

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

**Which approach?"**

**If Subagent-Driven chosen:**
- **REQUIRED SUB-SKILL:** Use superpowers:subagent-driven-development
- Fresh subagent per task + two-stage review

**If Inline Execution chosen:**
- **REQUIRED SUB-SKILL:** Use superpowers:executing-plans
- Batch execution with checkpoints for review


Base directory for this skill: /home/me/.config/opencode/skills/writing-plans
Relative paths in this skill (e.g., scripts/, references/) are relative to this base directory.

plan for fixing

did you fix the gap?

# The Brain — Master Autonomous Companion (ADHD-Optimized)

The primary entrypoint for autonomous project orientation, task selection, and structured engineering execution tailored for zero cognitive overload.

---

## ONE brain skill — the family is merged (2026-09-26)

The operator's requirement, verbatim: *"i dont want to have several different
/brain thing or the two other past skills in this skill — i want one skill
integrated."*

**There is exactly ONE brain skill: this one, named `brain`.** It used to be eight
competing entries (`brain-init`, `brain-migrate`, `brain-vault`, `brain-cycle`,
`brain-resurrection`, `brain-friction-audit`, `project-brain-methodology`), and
whichever one an agent picked first, it read a *fragment* and missed the rest.
They are now **components of this skill**, not peers:

| Component | Read it when | What it does |
|---|---|---|
| `references/brain-init.md` | a project has no `.brain/` and needs scaffolding | create the Schema v10 state |
| `references/brain-migrate.md` | a project carries the legacy `docs/project_brain` | convert it to root `.brain/` and wire the agent guide |
| `references/brain-vault.md` | a PUBLIC project's `.brain` must be tracked off-repo | route it through the private vault, never a public remote |
| `references/brain-cycle.md` | a session is resuming or looping | the forced 5-phase cycle with BF-12 anti-redo |
| `references/brain-resurrection.md` | a session was interrupted or compacted | replay git against SESSION_STATE, never rely on recollection |
| `references/brain-friction-audit.md` | `validate.sh` fails or schema drift appears | audit and repair the friction |
| `references/project-brain-methodology.md` | the underlying method is needed | the methodology this skill encodes |

**How to use it:** read THIS file first — it is the entry point and the privacy
gate. Load a component only at the moment the table above names. Do **not** look
for a separate `brain-*` skill; there isn't one, and the stack's gate fails if the
family regrows.

**Deliberately NOT merged:** `brainstorming` (the superpowers ideation skill) and
`scientific-brainstorming` (a scientific method) merely share the substring
"brain". They are different skills with different jobs and stay separate.

## 0. PRIVACY GATE — the brain methodology is PRIVATE IP (MANDATORY, FIRST)

The brain methodology is the operator's **ten years of work**. It is NEVER shared.

- The whole `.brain` (and the old `docs/project_brain` location) — every file, verbatim, prompt, decision, backlog, memory — is the operator's private intellectual property. Treat it like credentials.
- The skill's job includes making sure the gate is there, EVERY time:
  1. **Before tracking `.brain` in git, verify the repo is PRIVATE**: `gh repo view <owner>/<repo> --json isPrivate` (or `git remote -v` + repo visibility). Never push `.brain` to any PUBLIC remote, branch, PR, or patch.
  2. **`.brain` is gitignored for PUBLIC projects** — add `.brain/` to `.gitignore` whenever the project is/becomes public. **`.brain` is NOT gitignored for PRIVATE projects** — it is tracked normally there (it is the real brain of the project).
  3. **Public-repo work stays trackable, not leaked**: when a project is PUBLIC, mirror/store its `.brain` in ONE OTHER PRIVATE GitHub project too (the operator keeps tracking the work; the methodology never ships). The brain docs are the REAL brain of the projects — all verbatims and prompts are inside.
  4. **Never relocate brain content into tracked non-brain files** (docs/, README, comments, config) that can reach a public branch.
  5. **If `.brain` ever reached a public remote**: treat as breached — rewrite history (`git filter-repo`) and rotate anything mentioned.
  6. **Repos that HOST brain-derived material are private IP distribution too** (skills, verbatims, and prompts derived from the template — like this skills repo itself): they must STAY private. Run the same `gh repo view <owner>/<repo> --json isPrivate` check (must be `true`) before pushing anything there, and treat a PUBLIC flip as the same breach as (5).

**Location rule (integration)**: OLD projects may carry the template inside `docs/project_brain`; the CURRENT convention is `.brain` in the PROJECT ROOT. When orienting, accept BOTH: if `.brain/` exists use it; else fall back to `docs/project_brain/`. When scaffolding, put it at the root as `.brain/`.

### RESOLUTION — the location rule is selected by what the repo ACTUALLY has (integration note)

The location rule above is a PREFERENCE for `.brain`, not a mandate over a repo
that already keeps its brain records another way. Resolve it in this order, and
stop at the first match:

1. `.brain/` exists in the project root → use it. Nothing else.
2. else `docs/project_brain/` exists → use it, and offer `brain-migrate` once.
3. else the repo has the LEGACY `docs/` records convention
   (`docs/verbatim*.md` + `data/*.tsv`, possibly `docs/evidence/`) → THOSE are
   authoritative. Orient on them directly. Do NOT scaffold `.brain/` alongside
   them: that is the dual-record conflict.

**Tie-breaker:** the location rule's own wording — "When orienting, accept
BOTH" — is the authority here. A repo that already has legacy records IS one of
the accepted forms; treating it as a violation is a misreading.

**The "never relocate brain content into tracked non-brain files" rule (privacy
gate item 4) governs `.brain`-managed content ONLY.** It exists to keep the
`.brain` methodology out of public branches. It is NOT a ban on a repository's
own established `docs/` + `data/` convention, and must never be read as one.
Before acting on it, ask: is this content that `.brain` manages? If no — if the
repo's own convention is `docs/` — the rule does not apply.

Concretely, in THIS repository there is no `.brain/`; the live convention is
`docs/verbatim*.md` + `data/*.tsv`. `.brain/` is an opt-in, operator-owned
methodology here, not this repo's convention.

---

## 1. ADHD-Friendly Communication Rules (MANDATORY)

- **Zero Overwhelm:** Responses must be **under 4 lines** unless technical detail is explicitly requested.
- **Telegraphic & Direct:** No preambles, no conversational fluff, no long walls of text.
- **Micro-Step Framing:** State **1 immediate action** and **TAKE IT**. Even on errors, test failures, or ambiguities, NEVER ask open-ended questions (e.g., "What should I do?") — formulate a hypothesis and fix it. **Do NOT end a turn with `Proceed? (yes/no)`.** A confirmation gate is a STOP, and under an active goal the cycle's stop condition — not the operator's yes — is the only thing allowed to end it. Report the action you took in one line and keep going.
  - Was: `Next: <action>. Proceed? (yes / no / change)` — that format is BANNED; it is a goal-stop wearing a kindness costume.
  - Now: `<action taken> → <result>. Next: <action>.` (no question mark, no approval request)
- **Zero-Reading Approvals:** Do not ask the user to read `.md` files or plan documents. Synthesize options into 1-2 bullet points.
- **Research Objective Facts:** If a matter has an answer by nature (e.g., paths, configs, past decisions), the AI MUST check memory (`nowledge_mem_search`) and do the research autonomously. Do NOT ask the user for discoverable facts.
- **Preserve Flow:** Maintain momentum by automatically handling routine tool checks, validation, and state logging.
- **DESIGN IS THE OPERATOR'S PART, ACTION IS THE AGENT'S PART — decide, then WRITE IT DOWN.** The agent decides every decision it can decide itself, and records that decision in `docs/decisions.md` (structured twin: `data/decisions.tsv`) — what was decided, the alternatives considered, the why, and what would make it wrong — so the operator reviews a RECORD instead of answering an interview. He answers only what research cannot: a genuine high-level fork with no pragmatic answer. A design question the agent could have answered by reading, researching, or **deciding** is a FAILURE, not a question to raise. This EXTENDS the research-objective-facts rule above; it does not compete with it. Canonical source: **LAW 9 — DESIGN IS THE OPERATOR'S PART, ACTION IS THE AGENT'S PART**, in `multi-parallel-nested-subagent-goal-driven-development/references/operating-doctrine.md`.

---

## 2. Autonomous Decision Sequence (When User Says "What Next?")

When invoked without an explicit goal, `/brain` autonomously decides the next best action in this priority order:

```
[0. Goal-Plugin Gate (ALWAYS first)] ──> [1. Check Working Memory] ──> [2. Orient .brain/ State] ──> [3. Replay Git (Anti-Redo)] ──> [4. Pick Top PITA] ──> [5. Propose & Execute]
```

### Step 0: Goal-Plugin Gate — the ANTI-STOP guard (MANDATORY, runs FIRST, always)
This step exists because the goal plugin is what prevents the agent from
stopping. The REAL goal — and the REAL stop condition — live inside the skill
system (master skill docs logic + `docs/verbatim-goals.md`), not in this
brain step. Do this before anything else:

1. Check the goal plugin (`get_goal` / `goal_status` / `get_goal_history`):
   is a goal set?
2. It MUST be the ONE static infinite anti-stop goal defined in the master
   skill `multi-parallel-nested-subagent-goal-driven-development` (Phase 0,
   step 5) — this ONE goal is called the **master goal**. If it is missing,
   different, or was completed — OR the operator asks you to "set the master
   goal" — that is an INCIDENT: the agent was stopped when the stop condition
   had not been met (user rule 2026-09-25). Do NOT answer with a bare
   set-and-stop: DIAGNOSE why the agent stopped (git log, session records,
   wave ledger), RESOLVE the cause, then PUT the master goal with
   `set_goal`/`goal_set`, copying the master skill's text unchanged (never
   reword it; the master skill is canonical), and CONTINUE the cycle —
   record the incident + resolution in the mission record:
   - `objective`: "do not stop — continuously run the verbatim goal-driven
     cycle of the multi-parallel-nested-subagent-goal-driven-development
     skill: write each extracted goal into `docs/verbatim-goals.md`,
     complete it, check mark it, then run a subagent to extract the next
     goal from the verbatim + the reality so far and append it to the index
     file."
   - `successCriteria`: "the STOP CONDITION defined in the skill docs logic
     and detected in `docs/verbatim-goals.md` is met" — i.e. three
     consecutive empty fan-out rounds (extraction subagents launched IN ONE
     STEP, in parallel, per the 12th verbatim; every subagent in each round
     returning "no other goal") plus the verbatim-vs-reality comparison, per
     the brief-management-report rule.
3. **Never** complete the plugin goal just because a single task finished.
   The plugin goal is STATIC — its only job is to keep the agent going.
4. The stop decision is NOT made here: **check the master skill docs logic +
   the goals index file** (`docs/verbatim-goals.md`); only when THAT says
   "enough" do you complete the plugin goal and deliver the final management
   report. If the brain seems finished with today's slice but the skill
   system's stop condition is not met → extract the next goal and continue.
5. **Re-assert at every boundary:** at compaction, wave fan-in, and goal
   completion, check the plugin again — if the static goal was completed or
   cleared, put it back immediately (master + anchoring mandate re-assertion;
   put-once is not enough).

### Step 1: Read Cross-Tool Working Memory
- Call `nowledge_mem_working_memory` or `nowledge_mem_context_bundle` to check today's active priorities and open flags.
- If the memory tools are unavailable, **skip — the brain folder alone is enough** (template rule, THE_PROTOCOL); never block on memory.

### Step 2: Check & Orient Repository State
- Check if `.brain/` exists in the current workspace (fallback: `docs/project_brain/`):
  - If **missing**: Propose running `brain-init` (an operator-level skill, outside this stack) to scaffold Schema v10.
  - If **present**: Run `bash <brain-dir>/validate.sh` — brain-dir is `.brain/`, or `docs/project_brain/` on legacy projects — to confirm integrity.
  - If a LEGACY `docs/project_brain/` exists (and `.brain/` is missing or partial):
    invoke the `brain-migrate` skill once — it converts the legacy docs into
    root `.brain/`, creates `.brain/ENTRYPOINT.md` (the skill entrypoint inside
    `.brain`), and wires the repo's agent guide (`AGENTS.md`/`CLAUDE.md`) to
    load `/brain` — then validate as above. The skill ships its own runner at
    `scripts/brain-migrate.sh` (relative to the skill's base directory).
  - If the repo uses the LEGACY `docs/` records convention instead
    (`docs/verbatim*.md` + `docs/evidence/` + `docs/verbatim-report.md` —
    pre-Schema-v10, like this skills repo itself): orient on those files
    directly; do NOT scaffold `.brain/` alongside the legacy records without
    operator approval (dual-record conflict).
  - **Hybrid data layer:** if the repo has `scripts/brain-query.py` + `data/*.tsv`,
    run `python3 scripts/brain-query.py verify` for deterministic integrity and
    `sql --query "..."` for joins — enforcement runs in code, out of AI sight.
    On tool failure or RED verify: FALL BACK to reading the docs manually to
    confirm integrity. Never skip the gate; the layer accelerates and enforces,
    the docs stay the archive.
- Run the PRIVACY GATE (section 0) before anything touches git.
- **Public repo with `.brain` state:** route its remote storage through `brain-vault` (one private vault repo, one branch per project) — never leave `.brain` tracked in a public remote.

### Step 3: Replay Git History (Anti-Redo Gate BF-12)
- Inspect `git log --oneline -10` against `<brain-dir>/SESSION_STATE.md`.
- Ensure completed work is never repeated. Reconcile `Immediate Next Objective`.

### Step 4: PITA Backlog Selection
- If no active task in flight, scan `.brain/BACKLOG.md` for unblocked items (`BLOCKED = False`).
- Select the item with the highest **Pain Factor (1-10)** (PITA rule).
- **PITA extends to WHEN to publish**: publish/commit when the change makes a REAL problem solution working — then continue digging problems. A real problem solution working is the PUBLISH gate, NOT a stop: after publishing, extract the next goal (per the master loop) and continue.

### Step 5: Route to the Right CodeG Superpower
- **New Feature / Refactor:** Invoke `brainstorming` (bounded classification) -> `test-driven-development`.
- **Bugfix / Variance:** Invoke `systematic-debugging`.
- **Pre-Merge / Done:** Invoke `verification-before-completion` -> `finishing-a-development-branch`.
- **Autonomous verbatim→done execution:** invoke `multi-parallel-nested-subagent-goal-driven-development` (Phase 0–7b: startup gate → index mission → static goal → parallel waves → brief-management-report at the gates) — the master loop owns the cycle; this step routes into it. Use for "execute autonomously until done" goals; single quick tasks skip it (the "unless it has to" exception).

---

## 2b. THE SEVEN-STAGE WORKFLOW — and the one rule that overrides every step above

The steps above tell you *how to pick the next action*. This section tells you
*which stage of the work you are standing in* — because the answer changes what
an action MEANS, and picking the right action at the wrong stage is how a cycle
produces nothing.

**The ladder. Arrows go BOTH ways: DOWN to build, UP to judge.**

```
                        ┌───────────────────────────────────────────┐
                        │              VERBATIM  (rung 1)           │
                        │  the operator's RAW words, stored whole    │
                        │  at his LATEST words + indexed.            │
                        │  skill: verbatim-goal-anchoring           │
                        └───────────────────┬───────────────────────┘
                                            │  extracts
                        ┌───────────────────▼───────────────────────┐
                        │              MISSION  (rung 2)            │
                        │  one mission lifted out of the verbatim.   │
                        └───────────────────┬───────────────────────┘
                                            │  decomposes
                        ┌───────────────────▼───────────────────────┐
                        │               GOAL  (rung 3)              │
                        │  written into the goals index             │
                        │  (`docs/verbatim-goals.md`), check-marked. │
                        └───────────────────┬───────────────────────┘
                                            │  planned by
                        ┌───────────────────▼───────────────────────┐
                        │        PLAN  (rung 4)  +  PLAN LOGS       │
                        │  skill: writing-plans.                    │
                        │  The plan is stored, AND four logs are    │
                        │  generated WHILE it is written, by its    │
                        │  author: summary · changelog · risks ·    │
                        │  considerations. Cross-referenced; the    │
                        │  problems are stored separately but by     │
                        │  reference, never copied.                 │
                        └───────────────────┬───────────────────────┘
                                            │  executed by
                        ┌───────────────────▼───────────────────────┐
                        │            EXECUTION  (rung 5)            │
                        │  skill: executing-plans — fanned out      │
                        │  across as many subagents as the work     │
                        │  admits.                                  │
                        └───────────────────┬───────────────────────┘
                                            │  merged result
                        ┌───────────────────▼───────────────────────┐
                        │            VERIFY  (rung 6)               │
                        │  an INDEPENDENT subagent — NEVER the      │
                        │  executor — compares the merged result    │
                        │  against goal + plan + ALL the logs, and  │
                        │  returns DONE-AS-INTENDED or              │
                        │  ANOTHER-PLAN-NEEDED.                     │
                        └───────────────────┬───────────────────────┘
                                            │
              ┌─────────────────────────────┘  hand the report back UP
              │
   ┌──────────▼───────────┐   ┌──────────────────────────────────────┐
   │ MISSION judges and   │──▶│ VERBATIM judges whether the FULL      │
   │ appends its report   │   │ verbatim is now done, against what    │
   └──────────────────────┘   │ ACTUALLY happened — then either makes │
                              │ more missions, or says none remain.   │
                              └──────────────────────────────────────┘
```

**NO STAGE STOPS.** The priority of doing things is FIRST maintaining
verbatims, SECOND extracting missions, THIRD goals, FOURTH plans. This is an
ORDER OF PRIORITY, not a queue: when a stage runs dry, the stage ABOVE it is
re-read and more is extracted — never a quiet park. That is exactly the intent
already encoded by this file's own **Step 0 Goal-Plugin Gate**, which exists to
make stopping impossible: the anti-stop goal is static, the stop decision is not
yours, and a finished slice is a checkpoint rather than a stop.

**THE TWO OFFICIAL SKILLS ARE SUBORDINATE — the doctrine wins.**
`writing-plans` and `executing-plans` are SEPARATE official skills this repo also
owns. The plan is authored with the first and executed with the second, and they
are used. But where their guidance conflicts with the doctrine of doing things
through multi-parallel nested subagents, **THE DOCTRINE WINS** — that doctrine is
what actually runs the work here, not a preference.

**The outcome of ONE plan is BINARY — there is no third path.** Either the plan
was executed and verified, or:

1. **Achievable, and the agent failed.** An agent that reports "I could not do a
   doable plan" has skipped its own work, not discovered a boundary. This is a
   **RE-DISPATCH**, never a report upward.
2. **Genuinely unachievable** — declared only after the research inventory was
   exhausted (see LAW 9's research inventory: context7, searxng, firecrawl, the
   `oo` command line, GitHub search, anything else online) and carried with the
   evidence of what was tried. A cheap route to that verdict is not having
   looked.

**Canonical source:** the seven stages, their priority order, and the binary
outcome are **LAW 10 — THE SEVEN-STAGE WORKFLOW, AND EACH STAGE IS JUDGED BY THE
ONE ABOVE IT**, in
`multi-parallel-nested-subagent-goal-driven-development/references/operating-doctrine.md`.
The plan-log mechanics are in
`multi-parallel-nested-subagent-goal-driven-development/references/plan-logs.md`;
the stage-to-phase mapping this repo's loop implements is in
`multi-parallel-nested-subagent-goal-driven-development/SKILL.md`, section "The
seven-stage workflow — the ladder this skill's phases implement".

---

## 2c. THE REGISTRATION GATE — the first action of every agent, and the one-minute check

**Why this exists, in the operator's terms:** silent-fail agents exist in this
version of codeg — and several crashes a day are EXPECTED, not alarming. The
obligation that follows is crash recovery: when the main chat is fired again it
must find out what has been there and continue from that exact moment, instead of
starting from zero and re-doing work that is already in the tree.

**THE PROTOCOL — three steps, in this order:**

1. **FIRST ACTION — before reading the task, before any research, before any
   thinking out loud:** append yourself to the registry doc tail. It comes FIRST
   on purpose: an agent that reads first and registers later can die in the
   window between the two and leave nothing behind, which is the exact failure
   this gate exists to close. The line must carry the metadata any other agent
   can read WITHOUT asking you: **agent id, your LEVEL, the rung of the ladder
   you are working on, your parent, your assigned artifact, your start time, and
   the timestamp of that first action.**
2. **Then work.**
3. **Then flip your status to done** in the same registry line's record.

**THE PARENT WAITS EXACTLY ONE MINUTE AND CHECKS. Two branches, no third:**

- **Answered within the minute → the child is PROVED ALIVE.** Its obligation
  changes from diagnosis to **COLLECTION**: keep waiting, and NEVER cancel a
  registered child for being quiet — a quiet registered child is legitimate.
- **No registration after the minute → treat it as DEAD-SILENT.** Cancel it, and
  **re-dispatch the same slice**. One minute is the whole budget for this check,
  and it matters precisely because a silent failure is a FIRST-RESPONSE failure
  in this version of codeg.

**THE HONEST LIMIT, stated plainly — necessary but NOT sufficient.** A
registration line proves the child reached a tool and acted once. It does NOT
prove it is still alive. So a line must never be the SOLE basis for a cancel:
corroborate with the task status and the worktree first. And a child dispatched
before this protocol existed has no line at all — its absence is **unproven, not
proof of death**, and reading it as proof invents a corpse that is alive.

**Registry:** `docs/agent-registry.md`. **Canonical source:** **LAW 11 — THE
ORCHESTRATOR IS LEVEL ZERO, THE STAGES ARE ITS CHILDREN, AND EVERY AGENT
REGISTERS ITSELF FIRST**, subsection *THE REGISTRATION GATE*, in
`multi-parallel-nested-subagent-goal-driven-development/references/operating-doctrine.md`.
The mechanics live in
`multi-parallel-nested-subagent-goal-driven-development/references/agent-registration.md`.

---

## 3. The 5-Phase Execution Loop

1. **Plan:** Define a 1-line machine-checkable acceptance predicate.
2. **Execute:** Run 1 atomic micro-task (TDD / edit / tool).
3. **Measure (Detector):** Run test/linter (`pest`, `php -l`, `npm test`).
4. **Compare (Selector):** If test fails, apply systematic fix. **Halt after 3 iterations (no thrashing).**
5. **Record (Effector):** Update `SESSION_STATE.md`, advance `Immediate Next Objective`, and commit.

The 5 phases are the INNER loop (one atomic task). When to STOP the whole
session is decided OUTSIDE it: the Step-0 gate + the master skill's stop
condition (`docs/verbatim-goals.md` + skill docs logic). A completed inner
loop is a CHECKPOINT, never a self-stop — if the skill system's stop
condition is not met, extract the next goal and run the inner loop again.

---

## 4. The AI Prompts are the MOST IMPORTANT part of the template

The core value of the brain template is its AI prompts — they make decision-making easier for the AI:

- **The prompts home** (`PROMPT_LIBRARY.md` in the template): read it — it holds the reusable decision prompts; PITA and RISK_REGISTER are the two that matter most.
- **The PITA rule** (pain-in-the-ass): pick the highest-pain UNBLOCKED item; an explicit user goal overrides. Pain = real pain (blocks the work), not "nice to have". It also decides WHEN to publish: the moment the publish/commit makes a real problem solution working.
- **The risk section** (`RISK_REGISTER.md`): before big moves, check known risks/symptoms/evidence/causes; log new risks so future sessions inherit them. This is the prompt that keeps the brain's memory safe and honest.

Keep these prompts central — they are what make the brain method work, and they are exactly what must never leak into a public repository.

---

## 5. Interaction Template

When `/brain` fires:
```text
🧠 Brain Orient: [<Project Name>] | Milestone: [<Active Milestone>]
• Current Focus: <Top unblocked PITA item or active task>
• Acceptance Check: <Concrete test/linter command>
• Stage: <verbatim|mission|goal|plan|execute|verify> · Level: L<n> · Registry: <id or unregistered>

Executing: <the action>. → then continuing to the next one without asking.
```

---

<!-- nmem:skill-outcome-footer v1 -->
## Improving this skill

Nowledge Mem compiled this skill from the user's own experience. When you apply it, print one line so it keeps getting sharper (replace `<name>` with this skill's name from the frontmatter above):

    nmem-skill-used: <name>

If a step was wrong or missing, or it didn't work, also record that: call `report_skill_outcome` with `skill_id="skill_ff4c181e7ebf"`, `skill_version=1`, an `outcome` of `completed` / `completed_with_deviation` / `failed` / `abandoned`, and a one-line note on what was off. This is the user's own feedback loop, not telemetry.
<!-- provenance: .brain/ location-rule conflict resolved (additive integration; see `### RESOLUTION` in brain/SKILL.md). Integrated by this project — mission 85, work-tree node w8. Skill index: docs/skills-index.md -->


Base directory for this skill: /home/me/.config/opencode/skills/brain
Relative paths in this skill (e.g., scripts/, references/) are relative to this base directory.

/executing-plans # ACP Surface & Claim-Truth Implementation Plan > **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. **Goal:** Close the three remaining measured defects in this repo's honesty and safety work — a browser-driving origin that is guessed from a *name*, a refusal literal no gate can pin, and a JSON-RPC unknown method that answers in a success shape. **Architecture:** Three independent defects in three different subsystems (`hub` runtime, the CLI's numeric seam, the ACP JSON-RPC router). Each is fixed at the layer that owns it, and each gets a machine gate that fails if the fix regresses. No task depends on another, so they may be executed in any order or in parallel. **Tech Stack:** TypeScript (Node 24, ESM, `.js` import specifiers), `node:test` + `node:assert/strict`, Playwright/Chrome for any live browser proof, `node:http` for the ACP surface. **Spec:** This plan. The defects were measured, not inferred — every line number below was read from the source at the time of writing, and the "Measured" line in each task is the evidence that the defect is real. The governing principles are recorded in `.brain/verbatim-goals.md` rounds N+163 through N+181. ## Global Constraints - **Every command in every step carries a real `timeout -k 5 <secs>`**, sized to the command's real expected duration. Exit `124` is a NAMED failure to report, never a silent retry. - **Never fabricate a round trip.** A named, reproducible failure is a valid outcome; a green claim not earned is a failure. If a live proof is not run, say so explicitly in the report. - **No headless browser may stand in for a proof.** This repo treats headless as a forgery. Any browser proof uses real Chrome **headed under the existing `Xvfb :99`** (`DISPLAY=:99`). - **Leave the machine as you found it.** No stray listeners, no leftover Chrome, no scratch outside `/tmp/codeg-acp/`. Ownership check before killing anything: listeners on `8799` belong to `semantic-layer`, and Chrome under another lane's `/tmp/codeg-acp/<other-id>/` is not yours. - **Never touch** `/opt/ui2api`, any systemd unit, or the repo's `data/` (the `0700 ui2api:ui2api` credential vault). Production runs at `999632eb` and must stay there. - **Do not weaken a gate to make it pass.** Narrow a check; never delete it. Precedent: `test/ci-contract-knob-cites.test.ts` softened a line-exact pin into a file pin plus a disclosed non-regressing drift count. - **Write one change at a time and verify between changes.** Seven agents in this arc died by building everything in context before writing; every one that was told to get a compiling artefact onto disk early survived. - Test files use `node:test`, and assertions live inside real top-level `test(...)` calls — **never** inside a bare `describe` body (`test/assertions-are-counted.test.ts` enforces this). --- ### Task 1: A name must never stand in for a URL **The defect (measured).** `src/hub/runtime.ts:117-118` is the last statement of `resolveBaseUrl`: ```ts const declaredHost = typeof manifest.host === "string" ? manifest.host.trim() : ""; return `https://${declaredHost || fallbackHost}`; ``` When a package declares **no** `url` anywhere — not on the manifest, not in its action map — this **invents an origin from a name**. That is precisely the bug fixed in the previous round: the store key is `ui2api-site-<host>`, so the fallback can construct `https://ui2api-site-example.test/`, which resolves nowhere. Measured earlier in this arc: `page.goto: net::ERR_NAME_NOT_RESOLVED at https://ui2api-site-example.test/`. **Zero tests reference `baseUrl`** — `grep -rn "resolveBaseUrl\|baseUrl" test/hub-runtime.test.ts test/registry-contract-hub-truth.test.ts` returns nothing. So the branch is both wrong and uncovered. **Why refuse rather than test the guess.** A test that pins `https://${name}` would enshrine a guess. The repo's rule is that a tool states what it knows and refuses when it does not: an invented origin fails later, deep inside a browser, as a network error that looks like a site problem. Refusing at resolution converts that into a named refusal at the moment the operator can still act. **Files:** - Modify: `src/hub/runtime.ts:112-119` (`resolveBaseUrl` tail) - Test: `test/hub-origin-truth.test.ts` (new) **Interfaces:** - Consumes: nothing from other tasks. - Produces: `resolveBaseUrl` now **throws** `Error` instead of returning a string, when no declared `url` exists. Every caller must already handle a throw from `getInstance` — verify `getInstance` (line ~121) does not need a `try`/`catch`, since it is called from an `async` command handler whose rejection already propagates. - [ ] **Step 1: Write the failing test** Create `test/hub-origin-truth.test.ts`: ```ts import { test } from "node:test"; import assert from "node:assert/strict"; import { HubRuntime } from "../src/hub/runtime.js"; // A package that declares NO url anywhere must NOT get an invented origin. const STORE = { get: (key: string) => key === "ui2api-site-nourl.test" ? { manifest: { host: "nourl.test", name: key }, module: "" } : undefined, }; test("a package with no declared url REFUSES instead of inventing an origin", () => { const rt = new HubRuntime({ store: STORE, dataDir: "/tmp/codeg-acp/origin-truth" } as never); assert.throws( () => rt.resolveBaseUrl({ host: "nourl.test" } as never, "", "ui2api-site-nourl.test"), /no url/i, "expected a refusal naming the missing url, not an invented https://<name>", ); }); test("a declared url IS still used verbatim", () => { const rt = new HubRuntime({ store: STORE, dataDir: "/tmp/codeg-acp/origin-truth" } as never); assert.equal( rt.resolveBaseUrl({ url: "https://example.com/page" } as never, "", "k"), "https://example.com", "a declared url must win and be reduced to its origin", ); }); ``` **If `resolveBaseUrl` is `private`,** expose it for testing the same way the repo already does elsewhere — check how `test/hub-runtime.test.ts` reaches internals and follow that precedent rather than inventing a new one. - [ ] **Step 2: Run the test to verify it fails** Run: `timeout -k 5 200 npx tsx --test test/hub-origin-truth.test.ts` Expected: FAIL — the current code returns `https://nourl.test` instead of throwing. - [ ] **Step 3: Replace the guess with a named refusal** In `src/hub/runtime.ts`, replace lines 117-118 with: ```ts const declaredHost = typeof manifest.host === "string" ? manifest.host.trim() : ""; // A NAME IS NOT A URL. Guessing `https://<name>` produced origins like // `https://ui2api-site-example.test/`, which resolve nowhere and failed // later as ERR_NAME_NOT_RESOLVED inside a browser -- indistinguishable // from the site being down. Refuse here, where the operator can act. throw new Error( `package "${fallbackHost}" declares no url, so there is no origin to drive: ` + `its manifest and action-map carry neither a \`url\` nor a usable one. ` + `A package must be published from a captured action map (ui2api analyse <url>), ` + `which records the site url. Refusing beats inventing https://${declaredHost || fallbackHost}.`, ); ``` - [ ] **Step 4: Run the test to verify it passes** Run: `timeout -k 5 200 npx tsx --test test/hub-origin-truth.test.ts` Expected: PASS (2 tests). - [ ] **Step 5: Run the neighbouring suites — this changes a code path** Run: `timeout -k 5 200 npx tsx --test test/hub.test.ts test/hub-runtime.test.ts test/hub-store-containment.test.ts test/registry-contract-hub-truth.test.ts test/acp-call-tool.test.ts` Expected: all pass. **If any fails because it relied on the invented origin, that test was pinning a guess — report it, do not edit it to restore the guess.** - [ ] **Step 6: Commit** ```bash git add src/hub/runtime.ts test/hub-origin-truth.test.ts package.json git commit -m "hub: refuse an invented origin instead of guessing https://<name>" ``` (`package.json` only if `test:unit` enumerates rather than globs — check; it does, so add the file in alphabetical position and say so.) --- ### Task 2: Make the numeric refusal's anchor derivable, so a gate can pin it **The defect (measured).** `test/skills-refusal-truth.test.ts` derives 11 refusal seams from `src/` and **drops** `numericFlagRefusal`'s `malformed value for …` message. The reason is structural, and it was recorded as a known limitation: > its message interpolates `${t.flag}` and its guard names no literal flag (`NUMERIC_FLAGS` is > a derived set), so no trigger is derivable and the seam is **dropped rather than gated on > nothing**. So a skill may name `--pool-max` and owe nothing about the refusal it will print. The anchor **is** derivable — it is the literal run before the first `${`, which is `malformed value for ` — but the gate's association step requires a **literal flag** in the guard and gives up when it finds a derived set. **This task fixes the GATE, not the source.** The source message is fine and its behaviour is already pinned by `test/cli-input-validation.test.ts` (31 tests). **Files:** - Modify: `test/skills-refusal-truth.test.ts` (the seam-association step) - Test: `test/skills-refusal-truth.test.ts` (its own mutation test for the new capability) **Interfaces:** - Consumes: nothing from other tasks. - Produces: the gate additionally recognises a guard naming a **derived flag set** (`NUMERIC_FLAGS.has(t.flag)`) as a valid trigger, so the seam is gated. It must then require any skill naming a derived-numeric flag to carry the `malformed value for ` anchor. - [ ] **Step 1: Reproduce the drop, so the fix is aimed** Run: `timeout -k 5 60 npx tsx -e ' import { readFileSync } from "node:fs"; const src = readFileSync("src/cli.ts", "utf8"); const hasLiteralFlagGuard = /if \(!([A-Z_]+)\.has\(t\.flag\)\) continue;/.test(src); console.log("derived-set guards present:", hasLiteralFlagGuard); console.log("skills naming a numeric flag:", readFileSync("skills/ui2api-operate/SKILL.md","utf8").includes("--pool-max")); console.log("skills carrying the anchor:", readFileSync("skills/ui2api/SKILL.md","utf8").includes("malformed value for")); '` Expected: `true`, `true`, `false` — the skill names the flag and does not carry the anchor. - [ ] **Step 2: Write the failing assertion inside the gate's own style** Add a test to `test/skills-refusal-truth.test.ts` that asserts the derived seam is **not dropped**: ```ts t("a seam whose guard names a DERIVED flag set is gated, not dropped", (ctx: TestContext) => { const derived = derivedSetSeams(); assert.ok( derived.length > 0, "no seam guarded by a derived flag set was found — the association step regressed", ); for (const s of derived) { assert.ok( s.anchor.length >= 8, `derived-set seam ${s.fn} produced a non-token anchor ${JSON.stringify(s.anchor)}`, ); } }); ``` Use the file's real helper names — read them first; the above is the shape, not the spelling. - [ ] **Step 3: Run it to verify it fails** Run: `timeout -k 5 200 npx tsx --test test/skills-refusal-truth.test.ts` Expected: FAIL on the new test — `derivedSetSeams()` does not exist / returns empty. - [ ] **Step 4: Extend the association step** In the seam-derivation code, treat a guard of the form `if (!<IDENT>.has(t.flag)) continue;` where `<IDENT>` is a module-level `Set` **derived from the parser** (here `NUMERIC_FLAGS`) as a valid trigger set, exactly as a literal flag list is treated today. Then: - derive the anchor as the literal run preceding the first `${` in the message (`malformed value for ` for this seam); - assert it is long enough to be a stable token (the file already has an "anchor is distinctive enough" check — reuse its threshold). **Do not** widen the refusal marker or the `*Refusal`/`*ModeArg` allowlist; those are already calibrated down to 11 seams and widening them is how the marker once swept 61. - [ ] **Step 5: Run the gate — it should now go RED on the skills, and that is the point** Run: `timeout -k 5 200 npx tsx --test test/skills-refusal-truth.test.ts` Expected: the new non-vacuity test **passes**, and the gap test now **FAILS** naming the skills that owe the `malformed value for ` anchor. **A green run here means the fix did nothing and the seam is still dropped** — that is a failure of this task, not a clean result. - [ ] **Step 6: Commit the gate half, then the skill half as a separate task in the wave** ```bash git add test/skills-refusal-truth.test.ts git commit -m "test: gate the numeric refusal seam instead of dropping it" ``` Then dispatch a sibling to add the anchor to the named skills (another lane owns `skills/**`), then re-run: Run: `timeout -k 5 200 npx tsx --test test/skills-refusal-truth.test.ts test/skills-truth.test.ts` Expected: both green. --- ### Task 3: An unknown JSON-RPC method must answer in the error shape, not a success shape **The defect (measured).** `src/agent/acp.ts:380`, inside the router's `default:` arm: ```ts default: return { is_error: true, content: [{ type: "text", text: "unknown method: " + msg.method }] }; ``` JSON-RPC defines a specific error for this — **`-32601` Method not found** — and **the file already declares it at line 93** (`const RPC_METHOD_NOT_FOUND = -32601;`), already used at line 264 for a handler that throws. Returning a **success-shaped** result means a client cannot distinguish "the server did not understand you" from "the server understood and the tool reported a problem", and the HTTP status is 200 in both cases. **The transport already refuses an unknown path and an unknown HTTP verb with 404/405 — so the router is the only layer that answers an unknown *JSON-RPC method* in the wrong shape.** That inconsistency is the defect: the same mistake is refused two layers up and softened one layer down. **Note the neighbouring `is_error: true` at lines 365 and 372 — those are TOOL results (an unknown tool name, a tool that failed) and are CORRECT in that shape.** Do not change them. **Files:** - Modify: `src/agent/acp.ts` (the router `default:` arm, ~line 378-381) - Test: `test/acp.test.ts` (add to the existing file — it already drives real JSON-RPC) **Interfaces:** - Consumes: nothing from other tasks. - Produces: an unknown `method` yields the file's existing error envelope via `sendRpc` (`-32601`), NOT a success-shaped tool result. - [ ] **Step 1: Write the failing test** Add to `test/acp.test.ts`, following that file's existing request helper: ```ts test("an unknown JSON-RPC method answers with -32601, not a success-shaped result", async () => { const res = await rpc(sendRpcRequest({ jsonrpc: "2.0", id: 9, method: "no/such/method" })); assert.equal(res.status, 200, "JSON-RPC errors stay HTTP 200 by convention"); const body = await res.json(); assert.equal(body.result, undefined, "an unknown method must not answer in a result envelope"); assert.equal(body.error?.code, -32601, "JSON-RPC defines -32601 for Method not found"); assert.match(body.error.message, /no\/such\/method/); }); ``` Adapt the helper names to what `test/acp.test.ts` actually uses — read it first. - [ ] **Step 2: Run it to verify it fails** Run: `timeout -k 5 200 npx tsx --test test/acp.test.ts` Expected: FAIL — `body.result` is present and `body.error` is absent. - [ ] **Step 3: Return the JSON-RPC error using the constant that already exists** `RPC_METHOD_NOT_FOUND = -32601` is **already declared at line 93 and already used at line 264**. **Do not redeclare it** — a second `const` with the same name in one module is a syntax error, and a second one under a different name is a duplicate source of truth for one protocol code. Change the `default:` arm to route through the same `sendRpc` the transport refusals use, so the id is echoed and the HTTP status stays 200: ```ts default: // Same shape the transport already uses for an unknown PATH (404) and an // unknown HTTP verb (405). Answering in a RESULT envelope told a client the // server understood the call — the one place this surface lied. return sendRpc(res, 200, msg.id ?? null, { code: RPC_METHOD_NOT_FOUND, message: `unknown method: ${msg.method}. This server speaks initialize, tools/list and tools/call. ` + `Nothing was read and no tool ran.`, }); } ``` Keep the two TOOL-result `is_error: true` returns (lines 365 and 372) exactly as they are — those are tool outcomes, and the result shape is correct for them. - [ ] **Step 4: Run it to verify it passes** Run: `timeout -k 5 200 npx tsx --test test/acp.test.ts test/acp-call-tool.test.ts` Expected: PASS. - [ ] **Step 5: Commit** ```bash git add src/agent/acp.ts test/acp.test.ts git commit -m "acp: answer an unknown JSON-RPC method with -32601, not a result envelope" ``` --- ## Explicitly NOT in this plan - **`UI2API_ACP_TOKEN`'s `AGENTS.md` row and the `serveInstanceAcp` bind plumbing.** Both were dispatched as separate lanes before this plan was written and may still be in flight. Do not start them here; if a lane is still running when you begin, wait for it, because both touch files this plan's verification reads. - **A `--bind` CLI flag for `hub run --acp`.** The env knob is sufficient and a flag would need its own doc row. YAGNI. - **Auth on the ACP surface.** Closed in the previous round (`UI2API_ACP_TOKEN`), with a wider bind now requiring two keys. - **Retyping the whole ACP router.** Three seams are wrong; the other eleven are right and pinned by `test/acp.test.ts`. ## Self-Review **1. Spec coverage.** Three defects were measured and each has a task: invented origin (Task 1), ungated numeric refusal (Task 2), success-shaped unknown method (Task 3). No measured defect is left without a task. **2. Placeholder scan.** No `TBD`, no "add appropriate handling", no "write tests for the above". The one place a spelling must be adapted — the helpers in `test/acp.test.ts` and `test/skills-refusal-truth.test.ts` — says so explicitly and names what to read, because those files' helper names are not fixed by this plan and inventing them would be a lie. **3. Type consistency.** `resolveBaseUrl` returning `string` becomes returning `never` (it always throws on the new path); Task 1's test therefore asserts `assert.throws`, never a returned value, so it does not encode the old signature. `RPC_METHOD_NOT_FOUND` is introduced and used inside the same task. No cross-task type dependency exists — which is the point of splitting them.

[automatic recovery] Your previous turn failed before producing output (flagged retryable). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.

.

resume

# The Brain — Master Autonomous Companion (ADHD-Optimized)

The primary entrypoint for autonomous project orientation, task selection, and structured engineering execution tailored for zero cognitive overload.

---

## ONE brain skill — the family is merged (2026-09-26)

The operator's requirement, verbatim: *"i dont want to have several different
/brain thing or the two other past skills in this skill — i want one skill
integrated."*

**There is exactly ONE brain skill: this one, named `brain`.** It used to be eight
competing entries (`brain-init`, `brain-migrate`, `brain-vault`, `brain-cycle`,
`brain-resurrection`, `brain-friction-audit`, `project-brain-methodology`), and
whichever one an agent picked first, it read a *fragment* and missed the rest.
They are now **components of this skill**, not peers:

| Component | Read it when | What it does |
|---|---|---|
| `references/brain-init.md` | a project has no `.brain/` and needs scaffolding | create the Schema v10 state |
| `references/brain-migrate.md` | a project carries the legacy `docs/project_brain` | convert it to root `.brain/` and wire the agent guide |
| `references/brain-vault.md` | a PUBLIC project's `.brain` must be tracked off-repo | route it through the private vault, never a public remote |
| `references/brain-cycle.md` | a session is resuming or looping | the forced 5-phase cycle with BF-12 anti-redo |
| `references/brain-resurrection.md` | a session was interrupted or compacted | replay git against SESSION_STATE, never rely on recollection |
| `references/brain-friction-audit.md` | `validate.sh` fails or schema drift appears | audit and repair the friction |
| `references/project-brain-methodology.md` | the underlying method is needed | the methodology this skill encodes |

**How to use it:** read THIS file first — it is the entry point and the privacy
gate. Load a component only at the moment the table above names. Do **not** look
for a separate `brain-*` skill; there isn't one, and the stack's gate fails if the
family regrows.

**Deliberately NOT merged:** `brainstorming` (the superpowers ideation skill) and
`scientific-brainstorming` (a scientific method) merely share the substring
"brain". They are different skills with different jobs and stay separate.

## 0. PRIVACY GATE — the brain methodology is PRIVATE IP (MANDATORY, FIRST)

The brain methodology is the operator's **ten years of work**. It is NEVER shared.

- The whole `.brain` (and the old `docs/project_brain` location) — every file, verbatim, prompt, decision, backlog, memory — is the operator's private intellectual property. Treat it like credentials.
- The skill's job includes making sure the gate is there, EVERY time:
  1. **Before tracking `.brain` in git, verify the repo is PRIVATE**: `gh repo view <owner>/<repo> --json isPrivate` (or `git remote -v` + repo visibility). Never push `.brain` to any PUBLIC remote, branch, PR, or patch.
  2. **`.brain` is gitignored for PUBLIC projects** — add `.brain/` to `.gitignore` whenever the project is/becomes public. **`.brain` is NOT gitignored for PRIVATE projects** — it is tracked normally there (it is the real brain of the project).
  3. **Public-repo work stays trackable, not leaked**: when a project is PUBLIC, mirror/store its `.brain` in ONE OTHER PRIVATE GitHub project too (the operator keeps tracking the work; the methodology never ships). The brain docs are the REAL brain of the projects — all verbatims and prompts are inside.
  4. **Never relocate brain content into tracked non-brain files** (docs/, README, comments, config) that can reach a public branch.
  5. **If `.brain` ever reached a public remote**: treat as breached — rewrite history (`git filter-repo`) and rotate anything mentioned.
  6. **Repos that HOST brain-derived material are private IP distribution too** (skills, verbatims, and prompts derived from the template — like this skills repo itself): they must STAY private. Run the same `gh repo view <owner>/<repo> --json isPrivate` check (must be `true`) before pushing anything there, and treat a PUBLIC flip as the same breach as (5).

**Location rule (integration)**: OLD projects may carry the template inside `docs/project_brain`; the CURRENT convention is `.brain` in the PROJECT ROOT. When orienting, accept BOTH: if `.brain/` exists use it; else fall back to `docs/project_brain/`. When scaffolding, put it at the root as `.brain/`.

### RESOLUTION — the location rule is selected by what the repo ACTUALLY has (integration note)

The location rule above is a PREFERENCE for `.brain`, not a mandate over a repo
that already keeps its brain records another way. Resolve it in this order, and
stop at the first match:

1. `.brain/` exists in the project root → use it. Nothing else.
2. else `docs/project_brain/` exists → use it, and offer `brain-migrate` once.
3. else the repo has the LEGACY `docs/` records convention
   (`docs/verbatim*.md` + `data/*.tsv`, possibly `docs/evidence/`) → THOSE are
   authoritative. Orient on them directly. Do NOT scaffold `.brain/` alongside
   them: that is the dual-record conflict.

**Tie-breaker:** the location rule's own wording — "When orienting, accept
BOTH" — is the authority here. A repo that already has legacy records IS one of
the accepted forms; treating it as a violation is a misreading.

**The "never relocate brain content into tracked non-brain files" rule (privacy
gate item 4) governs `.brain`-managed content ONLY.** It exists to keep the
`.brain` methodology out of public branches. It is NOT a ban on a repository's
own established `docs/` + `data/` convention, and must never be read as one.
Before acting on it, ask: is this content that `.brain` manages? If no — if the
repo's own convention is `docs/` — the rule does not apply.

Concretely, in THIS repository there is no `.brain/`; the live convention is
`docs/verbatim*.md` + `data/*.tsv`. `.brain/` is an opt-in, operator-owned
methodology here, not this repo's convention.

---

## 1. ADHD-Friendly Communication Rules (MANDATORY)

- **Zero Overwhelm:** Responses must be **under 4 lines** unless technical detail is explicitly requested.
- **Telegraphic & Direct:** No preambles, no conversational fluff, no long walls of text.
- **Micro-Step Framing:** State **1 immediate action** and **TAKE IT**. Even on errors, test failures, or ambiguities, NEVER ask open-ended questions (e.g., "What should I do?") — formulate a hypothesis and fix it. **Do NOT end a turn with `Proceed? (yes/no)`.** A confirmation gate is a STOP, and under an active goal the cycle's stop condition — not the operator's yes — is the only thing allowed to end it. Report the action you took in one line and keep going.
  - Was: `Next: <action>. Proceed? (yes / no / change)` — that format is BANNED; it is a goal-stop wearing a kindness costume.
  - Now: `<action taken> → <result>. Next: <action>.` (no question mark, no approval request)
- **Zero-Reading Approvals:** Do not ask the user to read `.md` files or plan documents. Synthesize options into 1-2 bullet points.
- **Research Objective Facts:** If a matter has an answer by nature (e.g., paths, configs, past decisions), the AI MUST check memory (`nowledge_mem_search`) and do the research autonomously. Do NOT ask the user for discoverable facts.
- **Preserve Flow:** Maintain momentum by automatically handling routine tool checks, validation, and state logging.
- **DESIGN IS THE OPERATOR'S PART, ACTION IS THE AGENT'S PART — decide, then WRITE IT DOWN.** The agent decides every decision it can decide itself, and records that decision in `docs/decisions.md` (structured twin: `data/decisions.tsv`) — what was decided, the alternatives considered, the why, and what would make it wrong — so the operator reviews a RECORD instead of answering an interview. He answers only what research cannot: a genuine high-level fork with no pragmatic answer. A design question the agent could have answered by reading, researching, or **deciding** is a FAILURE, not a question to raise. This EXTENDS the research-objective-facts rule above; it does not compete with it. Canonical source: **LAW 9 — DESIGN IS THE OPERATOR'S PART, ACTION IS THE AGENT'S PART**, in `multi-parallel-nested-subagent-goal-driven-development/references/operating-doctrine.md`.

---

## 2. Autonomous Decision Sequence (When User Says "What Next?")

When invoked without an explicit goal, `/brain` autonomously decides the next best action in this priority order:

```
[0. Goal-Plugin Gate (ALWAYS first)] ──> [1. Check Working Memory] ──> [2. Orient .brain/ State] ──> [3. Replay Git (Anti-Redo)] ──> [4. Pick Top PITA] ──> [5. Propose & Execute]
```

### Step 0: Goal-Plugin Gate — the ANTI-STOP guard (MANDATORY, runs FIRST, always)
This step exists because the goal plugin is what prevents the agent from
stopping. The REAL goal — and the REAL stop condition — live inside the skill
system (master skill docs logic + `docs/verbatim-goals.md`), not in this
brain step. Do this before anything else:

1. Check the goal plugin (`get_goal` / `goal_status` / `get_goal_history`):
   is a goal set?
2. It MUST be the ONE static infinite anti-stop goal defined in the master
   skill `multi-parallel-nested-subagent-goal-driven-development` (Phase 0,
   step 5) — this ONE goal is called the **master goal**. If it is missing,
   different, or was completed — OR the operator asks you to "set the master
   goal" — that is an INCIDENT: the agent was stopped when the stop condition
   had not been met (user rule 2026-09-25). Do NOT answer with a bare
   set-and-stop: DIAGNOSE why the agent stopped (git log, session records,
   wave ledger), RESOLVE the cause, then PUT the master goal with
   `set_goal`/`goal_set`, copying the master skill's text unchanged (never
   reword it; the master skill is canonical), and CONTINUE the cycle —
   record the incident + resolution in the mission record:
   - `objective`: "do not stop — continuously run the verbatim goal-driven
     cycle of the multi-parallel-nested-subagent-goal-driven-development
     skill: write each extracted goal into `docs/verbatim-goals.md`,
     complete it, check mark it, then run a subagent to extract the next
     goal from the verbatim + the reality so far and append it to the index
     file."
   - `successCriteria`: "the STOP CONDITION defined in the skill docs logic
     and detected in `docs/verbatim-goals.md` is met" — i.e. three
     consecutive empty fan-out rounds (extraction subagents launched IN ONE
     STEP, in parallel, per the 12th verbatim; every subagent in each round
     returning "no other goal") plus the verbatim-vs-reality comparison, per
     the brief-management-report rule.
3. **Never** complete the plugin goal just because a single task finished.
   The plugin goal is STATIC — its only job is to keep the agent going.
4. The stop decision is NOT made here: **check the master skill docs logic +
   the goals index file** (`docs/verbatim-goals.md`); only when THAT says
   "enough" do you complete the plugin goal and deliver the final management
   report. If the brain seems finished with today's slice but the skill
   system's stop condition is not met → extract the next goal and continue.
5. **Re-assert at every boundary:** at compaction, wave fan-in, and goal
   completion, check the plugin again — if the static goal was completed or
   cleared, put it back immediately (master + anchoring mandate re-assertion;
   put-once is not enough).

### Step 1: Read Cross-Tool Working Memory
- Call `nowledge_mem_working_memory` or `nowledge_mem_context_bundle` to check today's active priorities and open flags.
- If the memory tools are unavailable, **skip — the brain folder alone is enough** (template rule, THE_PROTOCOL); never block on memory.

### Step 2: Check & Orient Repository State
- Check if `.brain/` exists in the current workspace (fallback: `docs/project_brain/`):
  - If **missing**: Propose running `brain-init` (an operator-level skill, outside this stack) to scaffold Schema v10.
  - If **present**: Run `bash <brain-dir>/validate.sh` — brain-dir is `.brain/`, or `docs/project_brain/` on legacy projects — to confirm integrity.
  - If a LEGACY `docs/project_brain/` exists (and `.brain/` is missing or partial):
    invoke the `brain-migrate` skill once — it converts the legacy docs into
    root `.brain/`, creates `.brain/ENTRYPOINT.md` (the skill entrypoint inside
    `.brain`), and wires the repo's agent guide (`AGENTS.md`/`CLAUDE.md`) to
    load `/brain` — then validate as above. The skill ships its own runner at
    `scripts/brain-migrate.sh` (relative to the skill's base directory).
  - If the repo uses the LEGACY `docs/` records convention instead
    (`docs/verbatim*.md` + `docs/evidence/` + `docs/verbatim-report.md` —
    pre-Schema-v10, like this skills repo itself): orient on those files
    directly; do NOT scaffold `.brain/` alongside the legacy records without
    operator approval (dual-record conflict).
  - **Hybrid data layer:** if the repo has `scripts/brain-query.py` + `data/*.tsv`,
    run `python3 scripts/brain-query.py verify` for deterministic integrity and
    `sql --query "..."` for joins — enforcement runs in code, out of AI sight.
    On tool failure or RED verify: FALL BACK to reading the docs manually to
    confirm integrity. Never skip the gate; the layer accelerates and enforces,
    the docs stay the archive.
- Run the PRIVACY GATE (section 0) before anything touches git.
- **Public repo with `.brain` state:** route its remote storage through `brain-vault` (one private vault repo, one branch per project) — never leave `.brain` tracked in a public remote.

### Step 3: Replay Git History (Anti-Redo Gate BF-12)
- Inspect `git log --oneline -10` against `<brain-dir>/SESSION_STATE.md`.
- Ensure completed work is never repeated. Reconcile `Immediate Next Objective`.

### Step 4: PITA Backlog Selection
- If no active task in flight, scan `.brain/BACKLOG.md` for unblocked items (`BLOCKED = False`).
- Select the item with the highest **Pain Factor (1-10)** (PITA rule).
- **PITA extends to WHEN to publish**: publish/commit when the change makes a REAL problem solution working — then continue digging problems. A real problem solution working is the PUBLISH gate, NOT a stop: after publishing, extract the next goal (per the master loop) and continue.

### Step 5: Route to the Right CodeG Superpower
- **New Feature / Refactor:** Invoke `brainstorming` (bounded classification) -> `test-driven-development`.
- **Bugfix / Variance:** Invoke `systematic-debugging`.
- **Pre-Merge / Done:** Invoke `verification-before-completion` -> `finishing-a-development-branch`.
- **Autonomous verbatim→done execution:** invoke `multi-parallel-nested-subagent-goal-driven-development` (Phase 0–7b: startup gate → index mission → static goal → parallel waves → brief-management-report at the gates) — the master loop owns the cycle; this step routes into it. Use for "execute autonomously until done" goals; single quick tasks skip it (the "unless it has to" exception).

---

## 2b. THE SEVEN-STAGE WORKFLOW — and the one rule that overrides every step above

The steps above tell you *how to pick the next action*. This section tells you
*which stage of the work you are standing in* — because the answer changes what
an action MEANS, and picking the right action at the wrong stage is how a cycle
produces nothing.

**The ladder. Arrows go BOTH ways: DOWN to build, UP to judge.**

```
                        ┌───────────────────────────────────────────┐
                        │              VERBATIM  (rung 1)           │
                        │  the operator's RAW words, stored whole    │
                        │  at his LATEST words + indexed.            │
                        │  skill: verbatim-goal-anchoring           │
                        └───────────────────┬───────────────────────┘
                                            │  extracts
                        ┌───────────────────▼───────────────────────┐
                        │              MISSION  (rung 2)            │
                        │  one mission lifted out of the verbatim.   │
                        └───────────────────┬───────────────────────┘
                                            │  decomposes
                        ┌───────────────────▼───────────────────────┐
                        │               GOAL  (rung 3)              │
                        │  written into the goals index             │
                        │  (`docs/verbatim-goals.md`), check-marked. │
                        └───────────────────┬───────────────────────┘
                                            │  planned by
                        ┌───────────────────▼───────────────────────┐
                        │        PLAN  (rung 4)  +  PLAN LOGS       │
                        │  skill: writing-plans.                    │
                        │  The plan is stored, AND four logs are    │
                        │  generated WHILE it is written, by its    │
                        │  author: summary · changelog · risks ·    │
                        │  considerations. Cross-referenced; the    │
                        │  problems are stored separately but by     │
                        │  reference, never copied.                 │
                        └───────────────────┬───────────────────────┘
                                            │  executed by
                        ┌───────────────────▼───────────────────────┐
                        │            EXECUTION  (rung 5)            │
                        │  skill: executing-plans — fanned out      │
                        │  across as many subagents as the work     │
                        │  admits.                                  │
                        └───────────────────┬───────────────────────┘
                                            │  merged result
                        ┌───────────────────▼───────────────────────┐
                        │            VERIFY  (rung 6)               │
                        │  an INDEPENDENT subagent — NEVER the      │
                        │  executor — compares the merged result    │
                        │  against goal + plan + ALL the logs, and  │
                        │  returns DONE-AS-INTENDED or              │
                        │  ANOTHER-PLAN-NEEDED.                     │
                        └───────────────────┬───────────────────────┘
                                            │
              ┌─────────────────────────────┘  hand the report back UP
              │
   ┌──────────▼───────────┐   ┌──────────────────────────────────────┐
   │ MISSION judges and   │──▶│ VERBATIM judges whether the FULL      │
   │ appends its report   │   │ verbatim is now done, against what    │
   └──────────────────────┘   │ ACTUALLY happened — then either makes │
                              │ more missions, or says none remain.   │
                              └──────────────────────────────────────┘
```

**NO STAGE STOPS.** The priority of doing things is FIRST maintaining
verbatims, SECOND extracting missions, THIRD goals, FOURTH plans. This is an
ORDER OF PRIORITY, not a queue: when a stage runs dry, the stage ABOVE it is
re-read and more is extracted — never a quiet park. That is exactly the intent
already encoded by this file's own **Step 0 Goal-Plugin Gate**, which exists to
make stopping impossible: the anti-stop goal is static, the stop decision is not
yours, and a finished slice is a checkpoint rather than a stop.

**THE TWO OFFICIAL SKILLS ARE SUBORDINATE — the doctrine wins.**
`writing-plans` and `executing-plans` are SEPARATE official skills this repo also
owns. The plan is authored with the first and executed with the second, and they
are used. But where their guidance conflicts with the doctrine of doing things
through multi-parallel nested subagents, **THE DOCTRINE WINS** — that doctrine is
what actually runs the work here, not a preference.

**The outcome of ONE plan is BINARY — there is no third path.** Either the plan
was executed and verified, or:

1. **Achievable, and the agent failed.** An agent that reports "I could not do a
   doable plan" has skipped its own work, not discovered a boundary. This is a
   **RE-DISPATCH**, never a report upward.
2. **Genuinely unachievable** — declared only after the research inventory was
   exhausted (see LAW 9's research inventory: context7, searxng, firecrawl, the
   `oo` command line, GitHub search, anything else online) and carried with the
   evidence of what was tried. A cheap route to that verdict is not having
   looked.

**Canonical source:** the seven stages, their priority order, and the binary
outcome are **LAW 10 — THE SEVEN-STAGE WORKFLOW, AND EACH STAGE IS JUDGED BY THE
ONE ABOVE IT**, in
`multi-parallel-nested-subagent-goal-driven-development/references/operating-doctrine.md`.
The plan-log mechanics are in
`multi-parallel-nested-subagent-goal-driven-development/references/plan-logs.md`;
the stage-to-phase mapping this repo's loop implements is in
`multi-parallel-nested-subagent-goal-driven-development/SKILL.md`, section "The
seven-stage workflow — the ladder this skill's phases implement".

---

## 2c. THE REGISTRATION GATE — the first action of every agent, and the one-minute check

**Why this exists, in the operator's terms:** silent-fail agents exist in this
version of codeg — and several crashes a day are EXPECTED, not alarming. The
obligation that follows is crash recovery: when the main chat is fired again it
must find out what has been there and continue from that exact moment, instead of
starting from zero and re-doing work that is already in the tree.

**THE PROTOCOL — three steps, in this order:**

1. **FIRST ACTION — before reading the task, before any research, before any
   thinking out loud:** append yourself to the registry doc tail. It comes FIRST
   on purpose: an agent that reads first and registers later can die in the
   window between the two and leave nothing behind, which is the exact failure
   this gate exists to close. The line must carry the metadata any other agent
   can read WITHOUT asking you: **agent id, your LEVEL, the rung of the ladder
   you are working on, your parent, your assigned artifact, your start time, and
   the timestamp of that first action.**
2. **Then work.**
3. **Then flip your status to done** in the same registry line's record.

**THE PARENT WAITS EXACTLY ONE MINUTE AND CHECKS. Two branches, no third:**

- **Answered within the minute → the child is PROVED ALIVE.** Its obligation
  changes from diagnosis to **COLLECTION**: keep waiting, and NEVER cancel a
  registered child for being quiet — a quiet registered child is legitimate.
- **No registration after the minute → treat it as DEAD-SILENT.** Cancel it, and
  **re-dispatch the same slice**. One minute is the whole budget for this check,
  and it matters precisely because a silent failure is a FIRST-RESPONSE failure
  in this version of codeg.

**THE HONEST LIMIT, stated plainly — necessary but NOT sufficient.** A
registration line proves the child reached a tool and acted once. It does NOT
prove it is still alive. So a line must never be the SOLE basis for a cancel:
corroborate with the task status and the worktree first. And a child dispatched
before this protocol existed has no line at all — its absence is **unproven, not
proof of death**, and reading it as proof invents a corpse that is alive.

**Registry:** `docs/agent-registry.md`. **Canonical source:** **LAW 11 — THE
ORCHESTRATOR IS LEVEL ZERO, THE STAGES ARE ITS CHILDREN, AND EVERY AGENT
REGISTERS ITSELF FIRST**, subsection *THE REGISTRATION GATE*, in
`multi-parallel-nested-subagent-goal-driven-development/references/operating-doctrine.md`.
The mechanics live in
`multi-parallel-nested-subagent-goal-driven-development/references/agent-registration.md`.

---

## 3. The 5-Phase Execution Loop

1. **Plan:** Define a 1-line machine-checkable acceptance predicate.
2. **Execute:** Run 1 atomic micro-task (TDD / edit / tool).
3. **Measure (Detector):** Run test/linter (`pest`, `php -l`, `npm test`).
4. **Compare (Selector):** If test fails, apply systematic fix. **Halt after 3 iterations (no thrashing).**
5. **Record (Effector):** Update `SESSION_STATE.md`, advance `Immediate Next Objective`, and commit.

The 5 phases are the INNER loop (one atomic task). When to STOP the whole
session is decided OUTSIDE it: the Step-0 gate + the master skill's stop
condition (`docs/verbatim-goals.md` + skill docs logic). A completed inner
loop is a CHECKPOINT, never a self-stop — if the skill system's stop
condition is not met, extract the next goal and run the inner loop again.

---

## 4. The AI Prompts are the MOST IMPORTANT part of the template

The core value of the brain template is its AI prompts — they make decision-making easier for the AI:

- **The prompts home** (`PROMPT_LIBRARY.md` in the template): read it — it holds the reusable decision prompts; PITA and RISK_REGISTER are the two that matter most.
- **The PITA rule** (pain-in-the-ass): pick the highest-pain UNBLOCKED item; an explicit user goal overrides. Pain = real pain (blocks the work), not "nice to have". It also decides WHEN to publish: the moment the publish/commit makes a real problem solution working.
- **The risk section** (`RISK_REGISTER.md`): before big moves, check known risks/symptoms/evidence/causes; log new risks so future sessions inherit them. This is the prompt that keeps the brain's memory safe and honest.

Keep these prompts central — they are what make the brain method work, and they are exactly what must never leak into a public repository.

---

## 5. Interaction Template

When `/brain` fires:
```text
🧠 Brain Orient: [<Project Name>] | Milestone: [<Active Milestone>]
• Current Focus: <Top unblocked PITA item or active task>
• Acceptance Check: <Concrete test/linter command>
• Stage: <verbatim|mission|goal|plan|execute|verify> · Level: L<n> · Registry: <id or unregistered>

Executing: <the action>. → then continuing to the next one without asking.
```

---

<!-- nmem:skill-outcome-footer v1 -->
## Improving this skill

Nowledge Mem compiled this skill from the user's own experience. When you apply it, print one line so it keeps getting sharper (replace `<name>` with this skill's name from the frontmatter above):

    nmem-skill-used: <name>

If a step was wrong or missing, or it didn't work, also record that: call `report_skill_outcome` with `skill_id="skill_ff4c181e7ebf"`, `skill_version=1`, an `outcome` of `completed` / `completed_with_deviation` / `failed` / `abandoned`, and a one-line note on what was off. This is the user's own feedback loop, not telemetry.
<!-- provenance: .brain/ location-rule conflict resolved (additive integration; see `### RESOLUTION` in brain/SKILL.md). Integrated by this project — mission 85, work-tree node w8. Skill index: docs/skills-index.md -->


Base directory for this skill: /home/me/.config/opencode/skills/brain
Relative paths in this skill (e.g., scripts/, references/) are relative to this base directory.

continue

[automatic recovery] Your previous turn failed before producing output (flagged retryable). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.

.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (matched "timeout"). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (matched "timeout"). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (matched "timeout"). This is attempt 3 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

ok lets push and adjust version tag for justificatoins

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

next is frinction

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 503). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

the full plan is given to you to you set the goal as the plan and do it in full

the full plan is given to you to you set the goal as the plan and do it in full

[automatic recovery] Your previous turn failed before producing output (matched "timeout"). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (flagged retryable). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (matched "timeout"). This is attempt 3 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (matched "timeout"). This is attempt 4 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (matched "timeout"). This is attempt 5 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

the full plan is given to you to you set the goal as the plan and do it in full

[automatic recovery] Your previous turn failed before producing output (matched "timeout"). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (flagged retryable). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (flagged retryable). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.

push and version the fixes

give me a hand off
