You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: fix a launch failure that is silently swallowed, and the test comment that documents the swallow as if it were correct. You may nest subagents. Do not work on other goals.

## THE DEFECT, MEASURED AND HANDED OVER

A previous lane guarded the browser-dependent unit tests and left two items open. Verbatim:

> **`http.ts:893`'s double swallow** turns a real spawn failure into silence for `codefor-prose-table` / `pool-refusal-truth` / `chat-surface-merge`. `codefor-prose-table.test.ts:76-79` carries a comment asserting `startPromptd` never warms the pool — **factually wrong**, `warm()` is at `http.ts:893`. Fixing it means editing `src/prompt/http.ts`, which is product code outside this lane.

So: a warm-up path in the HTTP server swallows a spawn failure with `.catch(() => undefined)`, and three test suites depend on that pool **not** being warmed. Their shared comment states that as if it were a property of the code, and it is not — the pool IS warmed, and the only reason they see a stubbed pool is that the warm-up's failure is discarded.

**This is the same species as everything else this session has found: a failure converted into a silence, described in a comment as though it were a design.** A reader — the next engineer, or a gate that believes the comment — will reason from a fact that is false.

## YOUR JOB

1. **Establish the truth first, by reading the code, not the comment.** What does `src/prompt/http.ts` around `warm()` (near `:893`) actually do, what does it swallow, and what happens downstream when the spawn fails? Is the swallow deliberate (fire-and-forget warm-up, so a cold start never fails the server) or accidental? **Argue which**, with the evidence. A deliberate fire-and-forget warm-up is a legitimate design; what is NOT legitimate is a test suite documenting the OUTCOME as if it were the DESIGN.

2. **Decide the shape of the fix, and there are genuinely different answers.** Weigh them:
   - (a) keep the fire-and-forget swallow, and make it **observable** — record the failure somewhere a gate can see, so "the warm-up failed" is a fact rather than an absence;
   - (b) keep the swallow, and FIX the three test comments to describe what actually happens (the pool IS warmed; the stub is injected at a different seam);
   - (c) change the swallow so a failed warm-up is loud, if the design does not actually call for fire-and-forget.
   **Recommend one and justify it.** If (a) and (b) are both right, do both. Do not do (c) unless the design genuinely demands it — a server that cannot start its pool on a cold start should still answer `/health`, and breaking that to make a comment true would be a bad trade.

3. **Make the three suites honest.** Whatever the decision, `codefor-prose-table.test.ts:76-79` and its two siblings must not assert something false. If the pool is warmed, the tests must either inject their stub ABOVE the warm-up seam (so the comment becomes true by construction) or state accurately what they rely on. **Prefer making the comment true by construction over rewriting it** — a test that documents a fact it could instead guarantee is leaving a trap.

4. **Prove red-then-green, and prove the trap closes.** The decisive mutation: make the warm-up fail and show that whatever you built reports it. If you chose (a), a swallowed failure must now be visible to a gate — prove it. Name the mutation. If a mutation does not fire, establish whether the gate is broken or you mutated the wrong thing; that happened three times this session, and once because a mutation landed in a different function than the gate pinned.

5. **Check the other consumers.** A lane noted it could not confirm whether boot-warm reaches `chromium.launch()` on this box, and that `xhost-capture` / `smoke` / `js-exec` / `capability-probe` had no matching launch identifier — which is an absence of a match, not proof. Say what you could and could not establish, and do not claim coverage you did not trace.

## CONSTRAINTS (binding — each has bitten this session)

- **You MAY edit `src/prompt/http.ts`** — that is the point of this lane — but ONLY the warm-up path and its reporting. Do not change any request path, any response shape, or any status code. This is product code and a consumer contract.
- Do NOT run `git add`, `git commit`, or `git push`. Leave work in the tree; report the file list.
- **Do NOT `git checkout`, `git stash`, or `git reset` ANYTHING.** An earlier `git reset --hard` here destroyed a running lane's work. Every file you did not write is sacred.
- Do NOT edit `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `package.json`, or `README.md`. Report exact edits.
- **Prefer extending EXISTING test files.** If you truly need a new `test/*.test.ts`, do NOT edit `package.json` — report the exact line. (A previous lane regex-edited `package.json`, deleted the `node --import tsx --test-concurrency=4 --test-timeout=120000 --test ` prefix, and broke the whole suite with `sh: test/...: Permission denied`.)
- **TWO typescript projects**: `npx tsc --noEmit` AND `npx tsc --noEmit -p tsconfig.test.json` must both be clean. **Read their exit codes directly** — do NOT pipe them into `head` and read the pipe's status; I did that twice this session and reported a type error as clean.
- **Every subprocess/network call in a test MUST carry a timeout or kill** — `test/test-timeout-discipline.test.ts` enforces it.
- **Do not weaken an assertion to make a test pass.** A red gate that is correct beats a green gate that is a lie.
- **Make a control exercise the seam the code consumes, and prove it bites.** Three controls this session asserted facts about the MACHINE and failed in CI; one of them failed while looking hermetic because a cast hid a signature mismatch.
- Every command bounded `timeout -k 5 <secs>`; exit 124 is a NAMED FAILURE to report.
- Never print secret material.

## DELIVER
1. What `warm()` actually does and swallows, quoted, and whether the swallow is deliberate — with the evidence for that judgement.
2. Your recommended shape, with the trade-off of each option named.
3. The change, and how the three suites became honest — state plainly whether you made the comment true by construction or rewrote it.
4. Red-then-green with the mutation named, and proof the trap closes.
5. What you could and could not establish about boot-warm reaching `chromium.launch()`, and about the four untraced consumers.
6. Real command output: test counts and BOTH tsc runs, with exit codes read directly.
7. Files changed.
8. What you could NOT prove, named plainly.
