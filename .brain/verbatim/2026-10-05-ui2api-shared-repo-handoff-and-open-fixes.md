# The Brain — Master Autonomous Companion (ADHD-Optimized)

The primary entrypoint for autonomous project orientation, task selection, and structured engineering execution tailored for zero cognitive overload.

---

## ONE brain skill — the family is merged (2026-09-26)

The operator's requirement, verbatim: _"i dont want to have several different
/brain thing or the two other past skills in this skill — i want one skill
integrated."_

**There is exactly ONE brain skill: this one, named `brain`.** It used to be eight
competing entries (`brain-init`, `brain-migrate`, `brain-vault`, `brain-cycle`,
`brain-resurrection`, `brain-friction-audit`, `project-brain-methodology`), and
whichever one an agent picked first, it read a _fragment_ and missed the rest.
They are now **components of this skill**, not peers:

| Component                                 | Read it when                                         | What it does                                                 |
| ----------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------ |
| `references/brain-init.md`                | a project has no `.brain/` and needs scaffolding     | create the Schema v10 state                                  |
| `references/brain-migrate.md`             | a project carries the legacy `docs/project_brain`    | convert it to root `.brain/` and wire the agent guide        |
| `references/brain-vault.md`               | a PUBLIC project's `.brain` must be tracked off-repo | route it through the private vault, never a public remote    |
| `references/brain-cycle.md`               | a session is resuming or looping                     | the forced 5-phase cycle with BF-12 anti-redo                |
| `references/brain-resurrection.md`        | a session was interrupted or compacted               | replay git against SESSION_STATE, never rely on recollection |
| `references/brain-friction-audit.md`      | `validate.sh` fails or schema drift appears          | audit and repair the friction                                |
| `references/project-brain-methodology.md` | the underlying method is needed                      | the methodology this skill encodes                           |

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

The steps above tell you _how to pick the next action_. This section tells you
_which stage of the work you are standing in_ — because the answer changes what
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
   doable plan" has skipped its own work, not discovered a boundary — and an agent
   that stopped mid-plan has usually been cut off rather than finished, which is a
   **RESUME, not a verdict**. **Resume the same `task_id` FIRST**
   (`codeg-mcp_resume_delegation` — same id, same session, full context, the lane
   picks its ORIGINAL task back up where it stopped, and `reason` carries
   interruption context ONLY, never new instructions). Only if that resume is
   refused as `not_resumable` does a fresh `delegate_to_agent` follow — and it
   comes at the **FULL wave width** (LAW 1), with the residue in the tree and the
   registry row quoted into its dispatch so the new lane does not start over and
   does not blindly trust what it finds. A dead lane never buys a narrower wave,
   and neither outcome is ever a report upward. See **LAW 12** below.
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
- **No registration after the minute → treat it as DEAD-SILENT.** The verdict and
  the one-minute budget stand exactly as written — the operator has explicitly
  reaffirmed this gate, and it is not weakened here. What changed is only the
  ACTION that follows it, per **LAW 12**: **resume the same `task_id` first**
  (`codeg-mcp_resume_delegation` — same id, same session, full context, the lane
  picks its original task back up where it stopped; `reason` is interruption
  context only). Cancel-and-fresh-dispatch is the LAST resort, and it is reached
  only when that resume is refused as `not_resumable` — and then it comes at the
  **same width** as the lane it replaces, never narrower. One minute is the whole
  budget for this check, and it matters precisely because a silent failure is a
  FIRST-RESPONSE failure in this version of codeg.

**THE HONEST LIMIT, stated plainly — necessary but NOT sufficient.** A
registration line proves the child reached a tool and acted once. It does NOT
prove it is still alive. So a line must never be the SOLE basis for a cancel:
corroborate with the task status and the worktree first. And a child dispatched
before this protocol existed has no line at all — its absence is **unproven, not
proof of death**, and reading it as proof invents a corpse that is alive.

**Registry:** `docs/agent-registry.md`. **Canonical source:** **LAW 11 — THE
ORCHESTRATOR IS LEVEL ZERO, THE STAGES ARE ITS CHILDREN, AND EVERY AGENT
REGISTERS ITSELF FIRST**, subsection _THE REGISTRATION GATE_, in
`multi-parallel-nested-subagent-goal-driven-development/references/operating-doctrine.md`.
The mechanics live in
`multi-parallel-nested-subagent-goal-driven-development/references/agent-registration.md`.

---

## 2d. THE RECOVERY RULE — LAW 12, and the one sentence that wins every recovery question

**Read this before you act on any interrupted, crashed, cancelled, quiet, or
half-finished lane.** If you land on an older sentence anywhere in this skill or
in any sibling that says "cancel it and re-dispatch", **LAW 12 wins.** The rule
is one sentence long:

> **An external failure is not a stop — it is a pause. Resume the SAME agent, on
> the SAME `task_id`; never start it over.**

- **RESUME FIRST, ALWAYS.** `codeg-mcp_resume_delegation(task_id)` — same id,
  same session, every fact it learned intact, and the agent **picks its ORIGINAL
  task back up where it stopped**. `reason` is **interruption context ONLY**
  ("the server restarted mid-run"); new instructions in `reason` are a misuse of
  the tool, not a resume.
- **CANCEL-AND-RE-DISPATCH IS THE LAST RESORT.** It throws away the session, the
  plan, the file map and the dead ends, and forces the lane to rebuild facts the
  tree already holds. It is reached only when the resume is refused as
  `not_resumable` — and then it goes out at the **FULL wave width** (LAW 1),
  quoting the residue and the registry row into the new dispatch.
- **AN AGENT'S OWN ERROR IS NOT A STOP.** A 429, a quota error, a dropped stream,
  a provider outage, a server crash, a tool timeout — the agent **does not care,
  does not exit, does not report it as failure**. It retries the same call with
  the same arguments about every ten seconds. A LAW 3 `timeout` bounds **one
  attempt**, never the retry loop.
- **ONLY TWO THINGS MAY STOP AN AGENT:** the operator, and its parent with real
  evidence (registry row + status + worktree, never one quiet reading). An
  external error is neither.
- **A RESTART IS A RESUME POINT, NOT A FAILURE STATE.** Read the registry row,
  read `git status --short`, resume the same `task_id`. Never re-plan from
  recollection; never redo work the residue shows as finished.

**Canonical source:** **LAW 12 — AN EXTERNAL FAILURE IS NOT A STOP. RESUME THE
SAME AGENT IN PLACE; NEVER START IT OVER**, in
`multi-parallel-nested-subagent-goal-driven-development/references/operating-doctrine.md`
(read that section before improvising a recovery).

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

# HANDOFF — ui2api, 2026-10-04 Written to a non-tracked path on purpose: **another agent shares this working tree**, and committing a handoff doc could sweep their in-flight work. Repo: `/home/me/Documents/projects/ui2api`. ## ⚠️ READ FIRST — TWO AGENTS SHARE THIS REPO A second workstream is committing and editing alongside this one. Evidence at time of writing: - `git log` above `7cd9866` (my last brain commit) holds commits that are **not mine**: `279d512` (registry: register ui2api-poolA-bench), `2e62cf7` (latency: DECLINE with evidence), `7a3f002` (registry: close ui2api-poolA-bench). Also `d389dc2` / `9d4e972` (consent-wall-poll). - `docs/agent-registry.md` names their lanes: `codeg-parent-poolA-profile`, `L1-latency-launch`, `L0-orchestrator`, `readback-audit-L2`, `readback-measure-L2`, `L2-C-style-audit`. - **Uncommitted dirty files are theirs, not mine** (do not commit or revert them): `src/cli.ts`, `src/runtime/dom-primitives.ts`, `src/prompt/pool.ts`, `package.json`, `test/credential-leak-gate.test.ts`, and untracked `test/hub-publish-host-gate.test.ts`, `test/pool-sweep-probe-concurrency.test.ts`, `test/readback-overhead-gate.test.ts`. **They are mid-flight. `src/prompt/pool.ts` is currently being edited by their latency lane — do not edit it until they land.** ## STATE - HEAD `f659db5` (mine) — `plugin: the wigolo tier may not INVENT a success`. - **8 commits unpushed** (5 mine + 3 theirs). Nothing of mine from this final round is pushed. - Last **pushed** commit of mine: `7cd9866`. - Last known fully-green measurement: `2361 tests | 2350 pass | 0 fail | EXIT=0` (round N+192 close). - Current **working tree is RED: 2370 tests, 2347 pass, 12 fail** — from the other workstream's half-finished `src/cli.ts` edit (they removed `opts.skill` from the generator API while `generateTargetRefusal` gates still expect it) plus their line-shifts re-breaking knob cites. **This is not mine to fix and not mine to commit.** ## COMPLETED AND COMMITTED (all mutation-proven, verified by me not by the writing lane) | commit | what | | --- | --- | | `247c1b9` | brain: round N+192 closed — plan executed in full | | `ba0af59` | ACTIVE-WAVE #1 — `guardBrowser` in session-store/prompt; proven by negative control | | `4feeb2f` | ACTIVE-WAVE #2 — no-answer matcher derived from its owner, not mirrored | | `14bb4ad` | ACTIVE-WAVE #3 — araprat folded onto `gated.ts` `loginGatedResult` | | `92f129f`, `5e6985b` | ACTIVE-WAVE #5 — commit-map consumer + wired as `scripts.check:commit-map` | | `f25c5d0` | GOAL 238 — `cmdHubPublish` host gated before any path (closes a traversal that wrote beside the live session vault) | | `850cf55` | re-pointed 6 knob cites the wave shifted; removed 2 bare counts from the ledger | | `7cd9866`, `1524308` | brain: round N+193 hunt results — 14 new findings | | `f659db5` | wigolo fabricated success — wired the call sites to the `requireActionOutput` owner already in the file | `docs/ACTIVE-WAVE.md` now ends on **`## OPEN — NONE`**. Version is `1.1.0-dev.1`, tagged `v1.1.0-dev.1`. **Production is still `v1.0.0` → `999632eb`; nothing here is deployed** — which is why the `-dev` suffix exists (ADR-004: the suffix is removed by the deploy, not by a decision). ## KNOWN OPEN — 3 FIXES FROM ROUND N+193 WHOSE LANES DIED (task-ids evicted, nothing landed) All three were verified real by mutation. None is fixed. Re-dispatch or do them directly. 1. **`src/prompt/pool.ts:1008` — `worker.busy = false` set BEFORE the usability probe** (`:1015`) and before `drainWorker` (`:1036`). Window is up to `WORKER_PROBE_TIMEOUT_MS` = 5s, inside which a concurrent same-site `acquire()` takes the worker and `release()` then `discardPage()`s it under that request while also draining it to a waiter. **Two requests on one tab.** Note: `:1003` also sets `busy = false` inside `if (worker.reclaimed)` — that is a *different branch*, not a half-edit. **BLOCKED until the other workstream finishes pool.ts.** 2. **`src/runtime/profile-ingest.ts:241` — optional chaining guards absence, not wrong type.** `prefs?.account_info?.find(...)` throws `account_info.find is not a function` on a scalar `account_info` (**reproduced live**). Callers `profile-scan.ts:534` / `xhost-capture.ts:230` sit after the temp copy but **before the vault write**, so `profile add-all` aborts mid-loop with earlier accounts already written — a partial write. Fix with `Array.isArray`, not try/catch. 3. **`test/test-timeout-discipline.test.ts:203` — the gate is BLIND.** `code.slice(c.end, c.end + 1200)` + unanchored `/\.kill\(/`, so a never-killed spawn is vouched for by a *different* child's kill 40 chars away (`scanSource` returned `[]`), and a kill 1400 chars out is invisible. That is the one class the gate exists for. ## ALSO FOUND, NOT YET FIXED (lower rank) - `src/prompt/pool.ts:945` — `restartBrowser()` does `this.workers = []` with no `driver.close()`; in attach mode contexts leak forever, untracked by `/status`, and `drainWorker` hands an untracked page to a waiter so live pages exceed `max`. - `src/prompt/openai.ts:1390` — `/v1` body reader lacks the object gate `http.ts:738` has; body `null` → unhandled `TypeError` → 500 instead of a named 400. - `src/plugin/wigolo-context.ts:193` — bare `catch {}` on the vault snapshot read, so an unreadable session silently runs **logged-out** while the caller believes it drove the stored session. Every real runner refuses loudly there. - `src/prompt/registry.ts:983` — any string passes through as package `status`, so `status:"verified"` with **no record** is published as an earned classification. - `src/cli.ts:614` — `JSON.parse(--cookies)` with no `Array.isArray`; `browser-session.ts:112` then swallows the non-array, so cookies are **silently ignored**. - `src/prompt/pool.ts:566` — the only `Number(process.env…)` without an `isFinite` check. - `src/runtime/browser.ts:537` — throws with the detached Chrome **un-killed** (`killGroup` is registered at `:546`, after); the orphan holds the ProcessSingleton lock and refuses every later `chrome start` until a manual pkill. - `src/runtime/chrome-daemon.ts:258/335` — status-then-spawn TOCTOU + non-atomic `writeFileSync`; two starts can record the **dead** child's pid as `origin:"spawned"`, making the live Chrome unstoppable. - `test/capability-untested-critical-path.test.ts` — **two gates certify a private copy**: `isGuarded` at `:412` re-implements the real predicate at `:353`, so weakening the real one left the "mutation proof: the wall guard is load-bearing" test **green**; and `CHAT` at `:339-342` is ten hand-typed names, so a new chat runner with the defect passes (**measured exit 0**). The sibling pin at `:434` already derives from `runnerFiles()` — the fix is one line away, in the same file. ## OPERATING RULES LEARNED THE HARD WAY HERE - **`package.json` had one owner (me) after a lane clobbered it.** Registering new test files is a central act: `test/gate-wiring.test.ts` R4 requires every `test/*.test.ts` to be named by an npm script AND the reverse (a script naming a non-existent file fails). **Committing a `test:unit` registration without the file it names breaks the suite.** Keep the `node --import tsx … --test ` prefix byte-for-byte; sort only the file-token tail. - Nine lanes died (`child_rejected`, external) in one wave. Every one had a **broad** prompt and died in the long tail writing prose. Re-dispatch with a hard reading list, "work briskly, commit EARLY". - **Prose must be stripped before text probes.** Three independent instances now. A doc comment that *quotes* `resolve(pkgRoot, "packages", host)` matches a gate searching for `resolve(` — this actually reproduced and was fixed in `install-host-containment.test.ts`. - `DRIFT_BUDGET = 0` on the knob table has now caught the read-after-write hazard **three** times: whenever a lane edits a file another lane cited by line number. **A cite repair is a read of a file another lane may be writing.** Re-point cites by reading the file, never by shifting a number. - Env quirks on this box: `/tmp/codeg-acp` returns ENOSPC on tsx IPC pipes despite 26 G free — set `TMPDIR=/home/me/.cache/orch/tmp`. The wigolo daemon's cold start races its own guard, so `wigolo-engine` fails cold and passes warm; not a code defect. - `docs/ACTIVE-WAVE.md` is the single ledger. Do not leave a stale list beside a fresh one — that is the exact rot the file was reconciled to remove. Keep every closure's trace: *an item deleted without a trace is an item that gets re-opened.*

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

they are all seems dead invetigate then continnue

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on. all sub agents will die in this case and might need to wither rescue and resume or cancel and recreation

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on. all sub agents will die in this case and might need to wither rescue and resume or cancel and recreation

are we done?

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on. all sub agents will die in this case and might need to wither rescue and resume or cancel and recreation

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on. all sub agents will die in this case and might need to wither rescue and resume or cancel and recreation

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on. all sub agents will die in this case and might need to wither rescue and resume or cancel and recreation

[automatic recovery] Your previous turn failed before producing output (status 503). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on. all sub agents will die in this case and might need to wither rescue and resume or cancel and recreation

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on. all sub agents will die in this case and might need to wither rescue and resume or cancel and recreation

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on. all sub agents will die in this case and might need to wither rescue and resume or cancel and recreation. also the same thing can happen to the sub agents meaning they might think thier sub agents are working but its a false positive.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on. all sub agents will die in this case and might need to wither rescue and resume or cancel and recreation. also the same thing can happen to the sub agents meaning they might think thier sub agents are working but its a false positive.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on. all sub agents will die in this case and might need to wither rescue and resume or cancel and recreation. also the same thing can happen to the sub agents meaning they might think thier sub agents are working but its a false positive.

[automatic recovery] Your previous turn failed before producing output (status 503). This is attempt 1 of 5. Continue on the same model. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on. all sub agents will die in this case and might need to wither rescue and resume or cancel and recreation. also the same thing can happen to the sub agents meaning they might think thier sub agents are working but its a false positive.

[automatic recovery] Your previous turn failed before producing output (status 503). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on. all sub agents will die in this case and might need to wither rescue and resume or cancel and recreation. also the same thing can happen to the sub agents meaning they might think thier sub agents are working but its a false positive.

[automatic recovery] Your previous turn failed before producing output (status 400). This is attempt 2 of 5. You are now running on fallback model auto/coding:reliable. Do not apologise and do not restart the task. Re-read your last state and carry on. all sub agents will die in this case and might need to wither rescue and resume or cancel and recreation. also the same thing can happen to the sub agents meaning they might think thier sub agents are working but its a false positive.

there is a project in my set of projects called pubg-sell.ir in sibling dir of your project and i am going to use this project there for doing automated upload of advertisments vidoes in aparat and youtube i need you to be prepared for it set tihs goal and continue

<goal_continuation>
<progress_budget>
turns_remaining: 9007199254740990
tokens_remaining: 9007199254325878
elapsed_seconds: 148
</progress_budget>
Continue the next concrete step; inspect and repair failures.
Completion format—consecutive plain lines; no Markdown/backticks/blank line:
[goal:evidence] <proof>
[goal:complete]
Need user input? State why before [goal:blocked].
</goal_continuation>

# Executing Plans

## Overview

Load plan, review critically, execute all tasks, report when complete.

**Announce at start:** "I'm using the executing-plans skill to implement this plan."

**Note:** Tell your human partner that Superpowers works much better with access to subagents (Claude Code, Codex CLI, Codex App, Copilot CLI, and Gemini CLI all qualify; see the per-platform tool refs in `../using-superpowers/references/`). If subagents are available, use superpowers:subagent-driven-development instead of this skill.

## The Process

### Step 1: Load and Review Plan
1. Ensure an isolated workspace: use superpowers:using-git-worktrees to create one or verify the existing one
2. Read plan file
3. Review critically - identify any questions or concerns about the plan
4. If concerns: Raise them with your human partner before starting
5. If no concerns: Create todos for the plan items and proceed

### Step 2: Execute Tasks

For each task:
1. Mark as in_progress
2. Follow each step exactly (plan has bite-sized steps)
3. Run verifications as specified
4. Mark as completed

### Step 3: Complete Development

After all tasks complete and verified:
- Announce: "I'm using the finishing-a-development-branch skill to complete this work."
- **REQUIRED SUB-SKILL:** Use superpowers:finishing-a-development-branch
- Follow that skill to verify tests, present options, execute choice

## When to Halt the Step (and what you must never hand back)

**STOP means STOP THE STEP, not stop the cycle.** A blocker pauses the atomic task
and hands the investigation to parallel subagents — it never parks the loop waiting
for a human. Trigger the figure-it-out path when (a task-level blocker, not a
session stop):
- Hit a blocker (missing dependency, test fails, instruction unclear)
- Plan has critical gaps preventing starting
- You don't understand an instruction
- Verification fails repeatedly

**Then: dispatch subagents to resolve it in parallel and continue.** Do not guess,
and do not bounce it to the operator. Bring it back ONLY for a genuine high-level
fork — see "Don't force through blockers" below for the binding gate.

## When to Revisit Earlier Steps

**Return to Review (Step 1) when:**
- Partner updates the plan based on your feedback
- Fundamental approach needs rethinking

**Don't force through blockers — FIGURE IT OUT, don't hand it back.** A blocker is
almost always resolvable by research, not by the operator. The verbatim
FIGURE-IT-OUT GATE is binding: *"dont ask what… do not ask questions that are
obvious — go figure out the answers… inside mcp proxy we have searxng and
firecrawl"*. So on a blocker: read the error, search the code, check MCP/docs,
spawn a subagent to investigate in parallel — then act. Surface it to the operator
ONLY when it is a **genuine high-level fork** (a decision only their context can
make: product intent, risk appetite, a destructive or irreversible action, a
security-sensitive one, or a side effect outside this worktree). Anything with an
answer by nature is YOURS to find, not theirs to supply.

## Remember
- Review plan critically first
- Follow plan steps exactly
- Don't skip verifications
- Reference skills when plan says to
- Stop when blocked, don't guess
- Never start implementation on main/master branch without explicit user consent


Base directory for this skill: /home/me/.config/opencode/skills/executing-plans
Relative paths in this skill (e.g., scripts/, references/) are relative to this base directory.

do not write codes in this repo unless related but we have a line for making php packge for this repo that line should be your goal and reset the goal metrics and set the goal and ocntinue

<goal_continuation>
<progress_budget>
turns_remaining: 399
tokens_remaining: 8548576
elapsed_seconds: 1091
</progress_budget>
Continue the next concrete step; inspect and repair failures.
Completion format—consecutive plain lines; no Markdown/backticks/blank line:
[goal:evidence] <proof>
[goal:complete]
Need user input? State why before [goal:blocked].
</goal_continuation>

<goal_continuation>
<progress_budget>
turns_remaining: 398
tokens_remaining: 8533665
elapsed_seconds: 1724
</progress_budget>
Continue the next concrete step; inspect and repair failures.
Completion format—consecutive plain lines; no Markdown/backticks/blank line:
[goal:evidence] <proof>
[goal:complete]
Need user input? State why before [goal:blocked].
</goal_continuation>

<goal_continuation>
<progress_budget>
turns_remaining: 397
tokens_remaining: 8515948
elapsed_seconds: 2358
</progress_budget>
Continue the next concrete step; inspect and repair failures.
Completion format—consecutive plain lines; no Markdown/backticks/blank line:
[goal:evidence] <proof>
[goal:complete]
Need user input? State why before [goal:blocked].
</goal_continuation>
