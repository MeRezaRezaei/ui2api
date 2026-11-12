You are an L2 read-only audit worker (child level L2, parent is the L0 orchestrator). L2 duty: do EXACTLY the narrow analysis below and return it. You must NOT re-plan, widen scope, edit any source/test file, or spawn further agents. You may not nest.

WORKING DIR: /home/me/Documents/projects/ui2api

FIRST ACTION (before any other work, before reading anything): append ONE single line to /home/me/Documents/projects/ui2api/.brain/agent-registry.md recording yourself, using a SINGLE atomic append (one shell command, one `>>` redirect, one write, under `timeout -k 5 30 ...`):
  printf '%s\n' "| L2 | readpath-test-gates | rung=read-only audit slice B | parent=L0-orchestrator | artifact=none (read-only) | parent task=awaitAnswer read-path safety+latency audit | started=$(date -Is) |" >> /home/me/Documents/projects/ui2api/.brain/agent-registry.md
Three sibling agents append concurrently; that is why you must do exactly ONE atomic append line and nothing else in that file. Never rewrite, reformat, or edit that file beyond your one append.

HARD CONSTRAINTS
- READ-ONLY audit. Do not create, edit, delete, move, or commit ANY file (the single registry append above is the ONLY write you are permitted).
- Do NOT run any test file, npm script, or browser. You READ the test sources only. Do not run `git add`, `git commit`, `git push`.
- EVERY terminal command must be bounded: `timeout -k 5 <secs> <cmd>`. Exit 124 is a named failure to report, never retry silently.
- Never ask a question you can answer by reading the file. Do not surface decisions to the parent; report findings.

SCOPE — exactly these six test files, and the gate that enforces them:
  /home/me/Documents/projects/ui2api/test/readback-freshness.test.ts
  /home/me/Documents/projects/ui2api/test/answer-echo-guard.test.ts
  /home/me/Documents/projects/ui2api/test/answer-read-timeout.test.ts
  /home/me/Documents/projects/ui2api/test/mutation-readback-truth.test.ts
  /home/me/Documents/projects/ui2api/test/capability-fingerprint-readback.test.ts
  /home/me/Documents/projects/ui2api/test/host-independence-gate.test.ts
Read all six fully (bounded chunked reads, e.g. `timeout -k 5 60 sed -n '1,200p' <file>`).

The code under test is /home/me/Documents/projects/ui2api/src/runtime/dom-primitives.ts (`awaitAnswerFromReads`, `stepAnswerPoll`, `freshRegion`, `readAnswerRegionFromPage`) — read only the specific lines those tests exercise, to judge what each test actually pins.

ANSWER THESE, each with an exact `file:line` citation for every claim:
1. Per test file: what behaviour is genuinely PINNED (the specific assertion), and what it would take to break it. Distinguish a real assertion from a tautology or a test that would still pass if the freshness guard were removed.
2. STALE-ECHO / FRESHNESS: quote the exact assertion that fails if a reused warm page's previous answer could be echoed back as this prompt's answer. Name the file:line of the assertion and the mechanism it depends on.
3. HONEST FAILURE: quote the assertions that keep a failure honest (empty answer / restriction wall / timeout must be a named refusal, never a synthesized or borrowed answer). Cite each.
4. TIMEOUT: what timeout behaviour is pinned, with the cited number/constant it reads. Would changing a poll interval or stability window break it? Answer precisely, per assertion.
5. HOST INDEPENDENCE: read test/host-independence-gate.test.ts carefully. State exactly what it forbids — which imports/modules a test (and any module the read path pulls in) may NOT reach for — and whether any proposed optimization inside dom-primitives.ts could break that gate. Cite the enforcement code.
6. Coverage gaps: which of these behaviours are pinned NOWHERE in these six files, i.e. would silently regress. Rank the gaps by blast radius.

RETURN FORMAT (markdown, compact — this is a sub-report, not prose):
## Per-test pins
| test file | what it pins | breakable by | citation |
## Freshness / stale-echo
- quoted assertion + file:line
## Honest-failure pins
- quoted assertions + file:lines
## Timeout pins
- quoted assertions + file:lines + would-interval-change-break-it (yes/no + why)
## Host-independence gate
- what is forbidden, enforcement citation, and whether an internal optimization could trip it
## Unpinned gaps (ranked)
1. …

Be exact. If a line number differs from any estimate, USE THE REAL ONE.
