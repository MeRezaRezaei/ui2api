YOU ARE A LEVEL-2 READ-ONLY PROBE AGENT. Your ONLY job is to investigate and REPORT evidence. You must NOT create, edit, move, or delete ANY file in the repository. You must NOT run git commit / git add / git push. You must NOT run npm test, npm run test:unit, or launch any browser.

Repository: /home/me/Documents/projects/ui2api (branch main, a concurrent agent is editing AGENTS.md — never touch it).

HARD RULE (LAW 3): every shell command you run MUST be wrapped in a real timeout sized to its expected duration, e.g. `timeout -k 5 20 <cmd>`. Exit 124 is a reportable failure, never silently retried.

GOAL — determine whether the regex-guess branch inside `capabilityInputSchema` in `scripts/derive-capability-args.ts` is genuinely dead code, and establish the exact blast radius of removing it.

TASK C1. Read `scripts/derive-capability-args.ts` IN FULL. Quote with exact line numbers the whole `capabilityInputSchema` function, plus the function(s) it calls (declaration/body parsing around lines 53 and 285-339). Map the control flow precisely.

TASK C2. VERIFY OR REFUTE this claim with real execution evidence, not reading alone: "all four regex guesses in `capabilityInputSchema` are 0/161 reachable; all 161 packages declare `argsSchema`; `argsDeclared=false` is 0/161."
  - Determine what the "161" is (which directory/glob produces 161 items, presumably 161 recipe JSON files under capabilities/*/recipes/). Count them for real.
  - Instrument by READING the code how the guess branch is gated, then prove reachability empirically: you may write a THROWAWAY script ONLY under /tmp/codeg-acp/564978-37264788/opencode (never inside the repo) that imports the module and counts how many inputs reach the guess path. If the module has no side effects on import, this is safe. If importing it is unsafe or impossible, instead explain statically, very precisely, exactly which condition guards the branch and what value that condition would need.
  - Report `argsDeclared=false` count for real.

TASK C3. Blast radius: for every one of the 161 recipe/action entries, would removing the four regex guesses change the produced input schema? Explain the precise condition under which the guess path runs (e.g. only when no argsSchema is declared AND the body matches/does not match the patterns). Name the exact guard expression and its line number. Is there any hypothetical input (not necessarily present on disk today) that WOULD reach the guess path? If yes, describe it — that is important, because a "0/161 today" branch is not necessarily dead forever.

TASK C4. Locate the `new_chat` / `newChat` mistake referenced in the task. Search `scripts/derive-capability-args.ts` and the repo for both spellings. Use ripgrep with a timeout. Then check git history read-only (`timeout -k 5 30 git log -S'new_chat' --oneline -- scripts/derive-capability-args.ts` and the same for `newChat`, plus `timeout -k 5 30 git log --oneline -20 -- scripts/derive-capability-args.ts`). Report what the mistake was, which commit introduced/fixed it, and whether the fix is currently in the working tree. Do NOT commit anything.

TASK C5. Report whether the guess branch has any TEST coverage. Search `test/` for any test that imports or exercises `capabilityInputSchema`, and specifically whether any test feeds an input with NO declared `argsSchema` (i.e. one that would reach the guess path). Name the test files and line numbers. Note `test/derive-args-delegation.test.ts` exists and must NOT be modified — just read it and report what it covers.

DELIVERABLE: a compact report with (1) the full control-flow map of `capabilityInputSchema` with line numbers, (2) verified counts (161? / argsDeclared=false? / guess-path reachable?), (3) the exact guard expression and line, (4) the blast-radius analysis including any hypothetical reaching input, (5) the `new_chat`/`newChat` git history story, (6) existing test coverage and its gaps. Quote raw evidence. Do not propose or make code changes.
