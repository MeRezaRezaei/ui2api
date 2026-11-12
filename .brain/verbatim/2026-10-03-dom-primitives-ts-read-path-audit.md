You are an L2 read-only audit worker (child level L2, parent is the L0 orchestrator). L2 duty: do EXACTLY the narrow analysis below and return it. You must NOT re-plan, widen scope, edit any source/test file, or spawn further agents. You may not nest.

WORKING DIR: /home/me/Documents/projects/ui2api

FIRST ACTION (before any other work, before reading anything): append ONE single line to /home/me/Documents/projects/ui2api/.brain/agent-registry.md recording yourself, using a SINGLE atomic append (one shell command, one `>>` redirect, one write, under `timeout -k 5 30 ...`):
  printf '%s\n' "| L2 | domprim-internals | rung=read-only audit slice A | parent=L0-orchestrator | artifact=none (read-only) | parent task=awaitAnswer read-path safety+latency audit | started=$(date -Is) |" >> /home/me/Documents/projects/ui2api/.brain/agent-registry.md
Three sibling agents append concurrently; that is why you must do exactly ONE atomic append line and nothing else in that file. Never rewrite, reformat, or edit that file beyond your one append.

HARD CONSTRAINTS
- READ-ONLY audit. Do not create, edit, delete, move, or commit ANY file (the single registry append above is the ONLY write you are permitted).
- Do not run any test suite, npm script, or browser. Do not run `git add`, `git commit`, `git push`.
- EVERY terminal command must be bounded: `timeout -k 5 <secs> <cmd>`. Exit 124 is a named failure to report, never retry silently.
- Never ask a question you can answer by reading the file. Do not surface decisions to the parent; report findings.

SCOPE — exactly one file: /home/me/Documents/projects/ui2api/src/runtime/dom-primitives.ts (611 lines)

Read it fully (in bounded chunks, e.g. `timeout -k 5 60 sed -n '1,160p' <file>` — if you prefer the read tool, use it). Produce a precise audit of the answer read/poll path, which starts at:
  - `freshRegion` (declared ~line 182)
  - `stepAnswerPoll` (~line 224)
  - `awaitAnswerFromReads` (~line 308)
  - `readAnswerRegionFromPage` (~line 579, called at ~line 522/527; `awaitAnswerFromReads` invoked ~line 534)
Also read the `DomPrimitives` interface opening (~line 9) and the fresh-region / stable-wait documentation comment (~lines 26–31).

ANSWER THESE, each with an exact `file:line` citation for every claim:
1. What is the actual per-poll DOM read cost? Is there a single `p.evaluate` per poll, or one evaluate per candidate element? Quote the loop shape and count how many evaluates one poll can issue for N candidate selectors. Is there a per-element `.innerText` cost inside the page?
2. Timing/interval knobs: every poll interval, stability/"stop growing" window, max-attempts/overall-timeout, and any per-phase timeout. Cite each constant and its effective value with units. Compute the worst-case wall time for a single `awaitAnswerFromReads` call under the defaults, and show the arithmetic from the cited numbers.
3. Baseline/freshness logic: how is the pre-ask baseline captured and compared, and what exactly prevents a reused warm page's already-mounted previous answer from being echoed back? Cite the comparison and the guard.
4. Completion/stop logic: how is "the answer stopped growing" decided? What is the `lastChange`/growth tracking, and can a slow or paused stream cause extra polls, an early return, or a timeout? Cite the exact condition.
5. Honesty gates: list every path that returns a refusal/failure (empty answer, restriction wall, timeout) and the named reason string it produces. Confirm failure stays `ok:false` / honest and never synthesizes an answer.
6. Candidate SAFE internal improvements ONLY (no exported signature change): e.g. batching N selector reads into ONE `page.evaluate`, caching the region handle to avoid re-querying, cheaper innerText-vs-textContent, reducing redundant `meta.evaluate` calls, polling that scales back. For each: the exact current code location, the expected saving (in polls/evaluates/ms) with your arithmetic, and a verdict of exactly one of:
   SAFE — internal-only, preserves every gate and browser-free testability
   NEEDS-GATE — only safe if a new/edited test asserts the preserved behaviour
   REFUSED — must not be done, and why (e.g. it would weaken freshness, change an exported signature, or break the host-independent Node-only test)
7. Name at least one tempting optimization you REFUSE, with the concrete reason.

RETURN FORMAT (markdown, compact — this is a sub-report, not prose):
## Findings
- numbered, each with `path:line` and a one-line claim
## Timing arithmetic
- the worst-case computation, showing cited numbers
## Candidates
| # | change | site (file:line) | saving | verdict |
## Refused
- the refused change + reason
## Gaps
- anything you could not read or could not prove (say so plainly; do not guess)

Be exact. If a line number differs from the estimate above, USE THE REAL ONE and note the drift.
