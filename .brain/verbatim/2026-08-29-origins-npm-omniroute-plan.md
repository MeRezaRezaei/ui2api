# Verbatim — 2026-08-29 — origins npm omniroute plan

Raw user words, unedited (only spelling fixes if any). Source codeg/opencode sessions.
Every `<!-- timestamp -->` block is one original user message, in order.

---

<!-- 2026-08-29T07:58:57.527Z -->
<SUBAGENT-STOP>
If you were dispatched as a subagent to execute a specific task, ignore this skill.
</SUBAGENT-STOP>

<EXTREMELY-IMPORTANT>
If you think there is even a 1% chance a skill might apply to what you are doing, you ABSOLUTELY MUST invoke the skill.

IF A SKILL APPLIES TO YOUR TASK, YOU DO NOT HAVE A CHOICE. YOU MUST USE IT.

This is not negotiable. You cannot rationalize your way out of this.
</EXTREMELY-IMPORTANT>

## The Rule

**Invoke relevant or requested skills BEFORE any response or action** — including clarifying questions, exploring the codebase, or checking files. If it turns out wrong for the situation, you don't have to use it.

**Before entering plan mode:** if you haven't already brainstormed, invoke the brainstorming skill first.

Then announce "Using [skill] to [purpose]" and follow the skill exactly. If it has a checklist, create a todo per item.

## Skill Priority

When multiple skills apply, process skills come first — they set the approach, then implementation skills (frontend-design, etc.) carry it out. Brainstorming and systematic-debugging are Superpowers' most common process skills, but the rule holds for any of them.

- "Let's build X" → superpowers:brainstorming first, then implementation skills.
- "Fix this bug" → superpowers:systematic-debugging first, then domain skills.

## Red Flags

These thoughts mean STOP—you're rationalizing:

| Thought | Reality |
|---------|---------|
| "This is just a simple question" | Questions are tasks. Check for skills. |
| "I need more context first" | Skill check comes BEFORE clarifying questions. |
| "Let me explore the codebase first" | Skills tell you HOW to explore. Check first. |
| "I can check git/files quickly" | Files lack conversation context. Check for skills. |
| "Let me gather information first" | Skills tell you HOW to gather information. |
| "This doesn't need a formal skill" | If a skill exists, use it. |
| "I remember this skill" | Skills evolve. Read current version. |
| "This doesn't count as a task" | Action = task. Check for skills. |
| "The skill is overkill" | Simple things become complex. Use it. |
| "I'll just do this one thing first" | Check BEFORE doing anything. |
| "This feels productive" | Undisciplined action wastes time. Skills prevent this. |
| "I know what that means" | Knowing the concept ≠ using the skill. Invoke it. |

## Platform Adaptation

If your harness appears here, read its reference file for special instructions:

- Codex: `references/codex-tools.md`
- Pi: `references/pi-tools.md`
- Antigravity: `references/antigravity-tools.md`
- Hermes Agent: `references/hermes-tools.md`

## User Instructions

User instructions (CLAUDE.md, AGENTS.md, GEMINI.md, etc, direct requests) take precedence over skills, which in turn override default behavior. Only skip skill workflows or instructions when your human partner has explicitly told you to.


Base directory for this skill: /home/me/.config/opencode/skills/using-superpowers
Relative paths in this skill (e.g., scripts/, references/) are relative to this base directory.

i just made this idea and created the repo using ai and i dont know how to proceed

---

<!-- 2026-08-29T08:04:19.397Z -->
continue

---

<!-- 2026-08-29T08:11:16.058Z -->
is that all? i thought this project would be big needs a lot of research and coding and workflow making skills making etc

---

<!-- 2026-08-29T08:18:04.764Z -->
i gave you a brand new idea that is not out there in internet and i want to be the first persion making it and the way i planded to use and intrduce it is using it inside omni route for granting sites and ai web cookie sites as mcp or even acp and expose it as model or acp so this lets me get the cridit as the package owner that is added as base work to omni route and people defanatly ask who made this we want to use it in other places and it lets me advanced my git hub and unlock opportunities so the full planaing and making it is needed end to end and the idea is simple and the way one should get along and make it is just a matter of time and doing codes but no one did not make something like this and its my advantage i want to use so just proccedd everything is obvoius on how you shold do that just use your skills to let you plan what you need to do and make it

---

<!-- 2026-08-29T08:33:02.181Z -->
# Dispatching Parallel Agents

## Overview

You delegate tasks to specialized agents with isolated context. By precisely crafting their instructions and context, you ensure they stay focused and succeed at their task. They should never inherit your session's context or history — you construct exactly what they need. This also preserves your own context for coordination work.

When you have multiple unrelated failures (different test files, different subsystems, different bugs), investigating them sequentially wastes time. Each investigation is independent and can happen in parallel.

**Core principle:** Dispatch one agent per independent problem domain. Let them work concurrently.

## When to Use

```dot
digraph when_to_use {
    "Multiple failures?" [shape=diamond];
    "Are they independent?" [shape=diamond];
    "Single agent investigates all" [shape=box];
    "One agent per problem domain" [shape=box];
    "Can they work in parallel?" [shape=diamond];
    "Sequential agents" [shape=box];
    "Parallel dispatch" [shape=box];

    "Multiple failures?" -> "Are they independent?" [label="yes"];
    "Are they independent?" -> "Single agent investigates all" [label="no - related"];
    "Are they independent?" -> "Can they work in parallel?" [label="yes"];
    "Can they work in parallel?" -> "Parallel dispatch" [label="yes"];
    "Can they work in parallel?" -> "Sequential agents" [label="no - shared state"];
}
```

**Use when:**
- 3+ test files failing with different root causes
- Multiple subsystems broken independently
- Each problem can be understood without context from others
- No shared state between investigations

**Don't use when:**
- Failures are related (fix one might fix others)
- Need to understand full system state
- Agents would interfere with each other

## The Pattern

### 1. Identify Independent Domains

Group failures by what's broken:
- File A tests: Tool approval flow
- File B tests: Batch completion behavior
- File C tests: Abort functionality

Each domain is independent - fixing tool approval doesn't affect abort tests.

### 2. Create Focused Agent Tasks

Each agent gets:
- **Specific scope:** One test file or subsystem
- **Clear goal:** Make these tests pass
- **Constraints:** Don't change other code
- **Expected output:** Summary of what you found and fixed

### 3. Dispatch in Parallel

Issue all three subagent dispatches in the same response — they run in parallel:

```text
Subagent (general-purpose): "Fix agent-tool-abort.test.ts failures"
Subagent (general-purpose): "Fix batch-completion-behavior.test.ts failures"
Subagent (general-purpose): "Fix tool-approval-race-conditions.test.ts failures"
# All three run concurrently.
```

Multiple dispatch calls in one response = parallel execution. One per response = sequential.

### 4. Review and Integrate

When agents return:
- Read each summary
- Verify fixes don't conflict
- Run full test suite
- Integrate all changes

## Agent Prompt Structure

Good agent prompts are:
1. **Focused** - One clear problem domain
2. **Self-contained** - All context needed to understand the problem
3. **Specific about output** - What should the agent return?

```markdown
Fix the 3 failing tests in src/agents/agent-tool-abort.test.ts:

1. "should abort tool with partial output capture" - expects 'interrupted at' in message
2. "should handle mixed completed and aborted tools" - fast tool aborted instead of completed
3. "should properly track pendingToolCount" - expects 3 results but gets 0

These are timing/race condition issues. Your task:

1. Read the test file and understand what each test verifies
2. Identify root cause - timing issues or actual bugs?
3. Fix by:
   - Replacing arbitrary timeouts with event-based waiting
   - Fixing bugs in abort implementation if found
   - Adjusting test expectations if testing changed behavior

Do NOT just increase timeouts - find the real issue.

Return: Summary of what you found and what you fixed.
```

## Common Mistakes

**❌ Too broad:** "Fix all the tests" - agent gets lost
**✅ Specific:** "Fix agent-tool-abort.test.ts" - focused scope

**❌ No context:** "Fix the race condition" - agent doesn't know where
**✅ Context:** Paste the error messages and test names

**❌ No constraints:** Agent might refactor everything
**✅ Constraints:** "Do NOT change production code" or "Fix tests only"

**❌ Vague output:** "Fix it" - you don't know what changed
**✅ Specific:** "Return summary of root cause and changes"

## When NOT to Use

**Related failures:** Fixing one might fix others - investigate together first
**Need full context:** Understanding requires seeing entire system
**Exploratory debugging:** You don't know what's broken yet
**Shared state:** Agents would interfere (editing same files, using same resources)

## Real Example from Session

**Scenario:** 6 test failures across 3 files after major refactoring

**Failures:**
- agent-tool-abort.test.ts: 3 failures (timing issues)
- batch-completion-behavior.test.ts: 2 failures (tools not executing)
- tool-approval-race-conditions.test.ts: 1 failure (execution count = 0)

**Decision:** Independent domains - abort logic separate from batch completion separate from race conditions

**Dispatch:**
```
Agent 1 → Fix agent-tool-abort.test.ts
Agent 2 → Fix batch-completion-behavior.test.ts
Agent 3 → Fix tool-approval-race-conditions.test.ts
```

**Results:**
- Agent 1: Replaced timeouts with event-based waiting
- Agent 2: Fixed event structure bug (threadId in wrong place)
- Agent 3: Added wait for async tool execution to complete

**Integration:** All fixes independent, no conflicts, full suite green

## Verification

After agents return:
1. **Review each summary** - Understand what changed
2. **Check for conflicts** - Did agents edit same code?
3. **Run full suite** - Verify all fixes work together
4. **Spot check** - Agents can make systematic errors


Base directory for this skill: /home/me/.config/opencode/skills/dispatching-parallel-agents
Relative paths in this skill (e.g., scripts/, references/) are relative to this base directory.

/subagent-driven-development /executing-plans /writing-plans /using-git-worktrees /using-superpowers use these skills to lets you procced

---

<!-- 2026-08-29T08:47:41.184Z -->
hey did you made my whole idea?

---

<!-- 2026-08-29T08:50:13.264Z -->
hey do not return to me until you done the whole app end to end and audoited

---

<!-- 2026-08-29T08:59:40.064Z -->
Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

---

<!-- 2026-08-29T09:35:55.070Z -->
i cant belive you are done its simple idea and direction but hard to code so make sure you made my whole idea alive

---

<!-- 2026-08-29T09:44:31.685Z -->
the gh command is instaled and working

---

<!-- 2026-08-29T09:45:13.270Z -->
one important thing one one should not know about my trick in omni route so before making things public we should make sure about that

---

<!-- 2026-08-29T09:52:09.042Z -->
the idea is i will make it as a package of my ownne with mit lisance since the idea is powerfull and the web cookie section in omni route only can use ai with web cookie or local storage of site and this bring models to run as an mcp or ai direct call and exposes the real capabilbites that the model has like for gemini and goodle you can do ai search insted of gemini api call or it manages the api call well and makes sure target site wont notice its not a humman work i can get the people attention to my package so they want to use it forexample as working with gmail agent without paying for google ai plan they come and install it for themselfes so i can make a place in opensource globally without spending a cent but this should not be noticable in this repo unless it becomes harder for me to do this plan

---

<!-- 2026-08-29T09:54:40.971Z -->
ok use your skills and lets get along make sure to use subagents

---

<!-- 2026-08-29T10:05:03.435Z -->
you idiot son of a bitch what is this shit inside the repo then??


https://github.com/MeRezaRezaei/ui2api/blob/main/docs/omniroute-integration.md

---

<!-- 2026-08-29T10:09:47.151Z -->
i scare the same thing would be there and you would be unable to eliminate them

---

<!-- 2026-08-29T10:29:19.170Z -->
ok now listen this works creates a lot of opprotinities for people actaully we should use the work of comminity for making publishing apps that are ones who made it it can have its owne pacakge for each site or set of sites that the tool provide actions of them as api call so the design should let people make these thigns for it and install the thing i dont know is it good to make plugins or make it officilal or make a repository where people can send preview to let me add the app they make using this the inner ablbities the structure extraction of a site the way parts should get recorded and skills for it but i know for sure it can solve big problems only by letting people connecting their chrome profile to it they can use it just clear fragmented layerd and it can expose a lot of tools to ai for a lot of reasons since web apps are some kind of apps that made to work in any machine and the abilbity to passing absolute control over it to ai lets ordinary people asks their ai to hack a lot of things the fact that the cookie and local storage is attachable to  the work makes apps wont ask for bot detection cahptcha and the ai takes not only advantage but disadvantage from the app so we should make something that lets this happen in structure so my vision of leading this app becomes real just like site as api with full api for controlling chrome and palyright and the proccess to hack into things

---

<!-- 2026-08-29T10:35:28.205Z -->
ok but we should make the product the fact that we cant take responsibiblity for the way that people usees this is obvious since we make knife people can do crimes with it or do surgery its not our part but we should make it clear that user must use this automation tool at its owne risk and the proper leveling that says this act is agiants tos use at your owne risk but the thing is this tool as an automation can solve big problems without hitting the reason behind the act of makking capta is big since they made them mostly becuase denail of service attaks not using their site as api or ai using it even currnelty ai can do the same thing but with frictions

---

<!-- 2026-08-29T10:40:16.322Z -->
yes make plans using skills for doing it also one thing i dont know how to present or manage or do the external people giving my work site specific feutures like what should they do? should i make external commiunity for it should i make a new repo that only lands the results of ai mapings ? or is there another way i am not aware of?

---

<!-- 2026-08-29T10:44:00.781Z -->
Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

---

<!-- 2026-08-29T10:51:59.068Z -->
do it

---

<!-- 2026-08-29T10:55:25.483Z -->
we should make deeper design than this we must make sturucutre for it and softwre design to match the need not only one strucuture but we are about the expose the tool that should be hostable and managable we should make special fucntion calls from the core in the registery and a lot of things taht if you use your develpoing softaware skils and if you dont have install and useing them into sub agent they will tell you the exact path we should make it

---

<!-- 2026-08-29T11:03:19.286Z -->
psotgress is a lot for this how many site one person want to install? a json config file is enough for most majority of use

---

<!-- 2026-08-29T11:04:57.586Z -->
ok good continue

---

<!-- 2026-08-29T11:30:36.500Z -->
continue

---

<!-- 2026-08-29T11:32:25.603Z -->
ccontinue

---

<!-- 2026-08-29T11:44:35.029Z -->
Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

---

<!-- 2026-08-29T15:08:24.682Z -->
do it

---

<!-- 2026-08-29T15:20:54.886Z -->
ok i dont know what is should expect and i cant validate anything here and also ::






Windows PowerShell
Copyright (C) Microsoft Corporation. All rights reserved.
Try the new cross-platform PowerShell https://aka.ms/pscore6
PS C:\Users\ME> ssh merezarezaei@185.204.197.242
merezarezaei@185.204.197.242's password:
Welcome to Ubuntu 24.04.4 LTS (GNU/Linux 6.8.0-137-generic x86_64)
 * Documentation:  https://help.ubuntu.com
 * Management:     https://landscape.canonical.com
 * Support:        https://ubuntu.com/pro
 System information as of Sat Aug 29 18:49:47 +0330 2026
  System load:  0.81               Processes:             139
  Usage of /:   55.8% of 48.27GB   Users logged in:       0
  Memory usage: 37%                IPv4 address for eth0: 185.204.197.242
  Swap usage:   13%                IPv4 address for eth0: 185.204.197.250
  => There is 1 zombie process.
 * Canonical Workshop gives developers fast, composable, reproducible, and
   secure developer environments that are perfect for agentic workflows.
   https://ubuntu.com/workshop
Expanded Security Maintenance for Applications is not enabled.
21 updates can be applied immediately.
To see these additional updates run: apt list --upgradable
5 additional security updates can be applied with ESM Apps.
Learn more about enabling ESM Apps service at https://ubuntu.com/esm
*** System restart required ***
Last login: Sat Aug 29 02:29:21 2026 from 91.99.27.189
Welcome to fish, the friendly interactive shell
Type help for instructions on how to use fish
merezarezaei@free [fish] ~$ ssh me@100.100.4.100
Welcome to Ubuntu 24.04.4 LTS (GNU/Linux 6.8.0-136-generic x86_64)
 * Documentation:  https://help.ubuntu.com
 * Management:     https://landscape.canonical.com
 * Support:        https://ubuntu.com/pro
Expanded Security Maintenance for Applications is not enabled.
155 updates can be applied immediately.
65 of these updates are standard security updates.
To see these additional updates run: apt list --upgradable
85 additional security updates can be applied with ESM Apps.
Learn more about enabling ESM Apps service at https://ubuntu.com/esm
Web console: https://pubgsell:9091/ or https://46.4.67.240:9091/
Welcome to fish, the friendly interactive shell
Type help for instructions on how to use fish
me@pubgsell [fish] ~$ npm i -g ui2api
npm error code E404
npm error 404 Not Found - GET https://registry.npmjs.org/ui2api - Not found
npm error 404
npm error 404  The requested resource 'ui2api@*' could not be found or you do not have permission to access it.
npm error 404
npm error 404 Note that you can also install from a
npm error 404 tarball, folder, http url, or git url.
npm error A complete log of this run can be found in: /home/me/.npm/_logs/2026-08-29T15_19_55_928Z-debug-0.log
me@pubgsell [fish] ~$ pnpm i -g ui2api
[ERROR] The configured global bin directory "/home/me/.local/share/pnpm/bin" is not in PATH
Run "pnpm setup" to update your shell configuration.
me@pubgsell [fish] ~$ sudo npm i -g ui2api
npm error code E404
npm error 404 Not Found - GET https://registry.npmjs.org/ui2api - Not found
npm error 404
npm error 404  The requested resource 'ui2api@*' could not be found or you do not have permission to access it.
npm error 404
npm error 404 Note that you can also install from a
npm error 404 tarball, folder, http url, or git url.
npm error A complete log of this run can be found in: /root/.npm/_logs/2026-08-29T15_20_13_813Z-debug-0.log
me@pubgsell [fish] ~$

---

<!-- 2026-08-29T15:25:56.741Z -->
why its not in npm ?

---

<!-- 2026-08-29T15:36:26.479Z -->
i did the login but before publishing make sure we are in version one we should have thing working end to end i have real chrome in this server with my profile at least make sure it will work for gemini

---

<!-- 2026-08-29T16:19:47.951Z -->
i did not mean that i wanted the api call to be able to first call gemini web maped as api and expose it it needs a layer that makes contracts and interfaces that lets the buttons and abiblities of gemini web be callable using api mcp or any thing like this and then its important that you can call i the api and ai can use the mcp
