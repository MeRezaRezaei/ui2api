You are a CHILD AGENT at LEVEL L2. You do EXACTLY the narrow, READ-ONLY analysis below. You must NOT re-plan, widen scope, edit any file, or spawn subagents.

REPO: /home/me/Documents/projects/ui2api
BOUNDED COMMANDS ARE MANDATORY: wrap every command in `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED FAILURE you report. Never run the full test suite. Never use `git add`/`commit`/`push`/`stash`/`checkout`. You may READ anything and you may run ONE test file alone, bounded.

GOAL: produce a precise, evidence-backed answer to ONE question about `test/prod-live-chat-surface-probe.test.ts`:

  "What is the TRUE WORST-CASE wall-clock time this single test file can occupy, and does its declared budget actually bind, or can the file silently run far longer than its own hard cap claims?"

MEASURED CONTEXT I observed on this box (verify, do not trust): running the full `test:unit` suite, this file emitted only 3 `[prod-chat-probe]` lines over ~12 minutes — one line roughly every 240 SECONDS — with the rest of the suite's output continuing around it. Each line was of the form:
  `[prod-chat-probe] gemini -> http 503 code=pool_queue_timeout msg=pool queue timeout after 240000ms waiting for a "gemini" page (1 waiting, limit 16)`
A live production daemon was listening on 127.0.0.1:9797 and answering `/v1/models` (so the reach probe SUCCEEDED) but every chat request parked until the daemon's own 240s pool queue timeout.

WHAT I NEED YOU TO DETERMINE, with file:line evidence for every claim:
  1. The exact budget constants in the file and their defaults: `REACH_TIMEOUT_MS`, `MAX_IDS`, `PER_ID_BUDGET_MS`, `SWEEP_HARD_CAP_MS`, `SWEEP_BUDGET_MS`, `SWEEP_TEST_TIMEOUT_MS`, `PLAIN_TEST_TIMEOUT_MS`. Compute the derived `SWEEP_BUDGET_MS` arithmetic by hand and state it.
  2. The number of ids `/v1/models` actually advertises on THIS box right now, and therefore how many ids the sweep would attempt. Read it with a bounded curl, e.g. `timeout -k 5 15 curl -s http://127.0.0.1:9797/v1/models`. If the daemon is not reachable, say so plainly.
  3. CRITICAL: trace the sweep loop and the `clampToBudget` logic and answer PRECISELY — given ~22-24 ids and a per-id budget of 300s against a daemon that burns its own 240s pool timeout per id, what is the real wall time? Does `clampToBudget` correctly shrink each per-id request to the REMAINING sweep budget (so the total is bounded by `SWEEP_BUDGET_MS`), or does something let a request overrun the remaining budget? Show the code path.
  4. Is the ~240s-per-id behaviour an artefact of THIS box having a live, reachable-but-wedged production daemon on 9797? In a CI runner with NO daemon on 9797, does the reach probe fail and the live half get SKIPPED quickly? Trace the skip path in the code and say what happens when reach fails.
  5. The file's own comments claim it previously hung CI for 23+ min and that a derived budget was "the fix for the 2-hour hang". Judge, with evidence, whether that claim holds against the numbers you measured, or whether the budget still permits a very long, mostly-silent run.
  6. Report whether the file emits ANY output during the long waits (i.e. is it silent, or does it print a heartbeat?). This matters because a silent 15-minute stretch is indistinguishable from a deadlock to anyone watching a CI log.

DELIVERABLE: a terse report with the constants table, the arithmetic, the loop-trace answer to question 3, the CI-vs-this-box answer to question 4, and a one-line VERDICT: is this file capable of explaining a CI job that goes silent for 10+ minutes with falling load average, YES or NO, and why.

BOUNDS: READ-ONLY. Do NOT edit any file. Do NOT restart, stop, or otherwise touch the production daemon on 9797 or any wedged worker. Do NOT kill any process you did not start.

Do not claim anything you did not run or read.
