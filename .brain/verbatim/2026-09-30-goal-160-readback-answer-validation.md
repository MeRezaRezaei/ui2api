You are an L1 goal-agent in the ui2api repo at /home/me/Documents/projects/ui2api. You own EXACTLY ONE goal (GOAL 160) end to end. Do not expand into a neighbour's goal, do not re-decide the goal, and do not spawn further subagents unless the work is itself parallel-shaped.

## CRITICAL CONTEXT: A PREVIOUS ATTEMPT AT THIS GOAL PRODUCED NOTHING

An earlier lane was dispatched for GOAL 160 and was killed before it wrote a single file. There is NO residue to distrust and NO residue to build on for this goal — start from zero. Two sibling goals DID land in the meantime and are COMMITTED (44c31dc); their state is described below so you do not re-do their work or collide with their files.

## THE GOAL (verbatim from .brain/verbatim-goals.md, ROUND N+111)

GOAL 160: the "silently wrong answer" family is back on the wire — 2 of the 4 models that answer return HTTP 200 with text that is NOT the answer, and the consumer has no signal.

Reality, MEASURED (scripts/audit/model-answers-audit-2026-09-30.md §3, at an IDLE pool, real 200s through the deployed service on 127.0.0.1:9797):
- `v0` answered `Cooking…` in 13908 ms — that is the site's own STATUS region, not the answer region.
- `venice` answered `The user wants me to reply with exactly "PONG". This` in 41611 ms — the model's own reasoning / leaked prompt, not an answer to it.
Both are HTTP 200 with plausible-looking text. An agent integrating /v1 cannot distinguish either from a real answer, and neither is a model property: it is the READBACK seam.

WHY THIS IS THE HIGHEST-BLAST-RADIUS DEFECT IN THE FILE: GOAL 45, GOAL 46, GOAL 155 and now this are the same recurring class — a plausible-looking result that is wrong, served as a success, with no error. A timeout or a 502 is survivable; a 200 containing the wrong string enters the agent's context as fact. The 11 named SIGN-OUT rows are MORE visible than these two, not less — the honest failures are the safe ones.

The class: the answer-readback seam has no gate on WHAT it returns, only on what it returns FROM. `awaitAnswer` snapshots a baseline and judges only NEW text (GOAL 46, freshness) — freshness is enforced; ANSWER-SHAPED-ness is not.

## SUCCESS CRITERIA (all six are required)

1. THE TWO MEASURED FAILURES ARE REPRODUCED HERMETICALLY BEFORE ANYTHING IS FIXED — a fixture that feeds the readback seam the exact strings measured on the wire (`Cooking…`, and a reasoning-preamble answer) and asserts the CURRENT code accepts them as answers. RED first, or this goal has measured nothing.
2. A NAMED, CODE-OWNED predicate distinguishes answer text from non-answer text at the readback seam, with the per-site profile able to add its own signals (a site-specific "thinking"/"status" selector, as kimi already does via its `.markdown` exclusion — AGENTS.md records that gotcha and it is the existing precedent). No regex-only guess: each rule is a selector or a site-declared signal, not a guess about English prose.
3. WHEN THE SEAM READS NON-ANSWER TEXT IT DOES NOT RETURN IT AS THE ANSWER. It ends with a NAMED `doneReason` consistent with this project's existing honest-refusal shape (`restricted`, sign-in, no-composer — find the real ones in the code), so the caller gets an actionable refusal instead of a plausible string. NEVER return a partial or a fabricated answer to fill the gap — that is the one outcome this project forbids outright.
4. `venice`'s case is DIAGNOSED TO ITS CAUSE, not pattern-matched away: is the driver reading the reasoning/preamble region, the echoed prompt, or a pre-answer placeholder? If the cause is "the site's own JS puts the reasoning in the answer container", that is a per-site profile fact and belongs in the profile, with the reason recorded. If the cause is in the driver, it is a driver fix. DO NOT close this goal by adding `venice` to an ignore list.
5. `v0`'s case likewise: a status region (`Cooking…`, `Thinking…`, `Generating…`) read as an answer region is a SELECTOR-PRECISION defect. The fix narrows the answer selector to the real answer container and is pinned hermetically, so a future selector edit cannot silently widen it back.
6. Gates: `npx tsc --noEmit` 0, `npm run typecheck` 0, `npm run build` 0, `npm run test:unit` green, `check:verbatim` + `check:verbatim:goals` OK. Live confirmation of the fixed readback is a DATED re-measurement recorded in the sweep audit — never a CI test.

## HONESTY CONSTRAINTS (binding)

- DO NOT CLAIM `v0` OR `venice` ARE FIXED UNTIL A REAL ROUND TRIP THROUGH THE DEPLOYED SERVICE PROVES IT. A hermetic test proves the seam rejects a status region; only a live 200 with the real PONG proves the site now answers.
- DO NOT mark either model `ANSWERS` in the record from this goal's code work. capabilities/model-verification.json currently files both as ANSWERS from the 2026-09-30 sweep; that file is committed and owned by GOAL 158. DO NOT EDIT IT AT ALL.
- The 11 SIGN-OUT rows stay named human-login actions. Not yours.
- If you cannot prove something, say so. A named unproven is honest; a confident guess is the defect this goal exists to kill.

## LIVE-WORK BOUND (this box is shared; a challenge on a real logged-in account is the one failure this project cannot undo)

- The deployed daemon is at 127.0.0.1:9797. At most 4 live requests TOTAL for this goal, one model at a time, NEVER concurrent, and only after `curl -sS -m 10 http://127.0.0.1:9797/status` shows the pool idle (busy 0, queued 0). Bounded wait, re-check, never fire into a busy pool.
- Do NOT restart the daemon, do NOT kill workers, do NOT modify anything under /opt/ui2api, do NOT touch data/ or the vault.
- Live work is OPTIONAL. The hermetic RED-first reproduction is the deliverable; a live probe only helps diagnose. If live work is unavailable or risky, do the hermetic work and say plainly that live confirmation is outstanding.

## FILES

- Read first: src/runtime/dom-primitives.ts (awaitAnswerFromReads, read()), src/prompt/driver.ts (driver.ask, readRestrictions, the real doneReason vocabulary), src/profile/profile.ts (ChatSiteProfile shape; where capability.restrictionMarkers / picker / toggle signals live), capabilities/v0/profile.json, capabilities/venice/profile.json, test/readback-freshness.test.ts (the GOAL 46 precedent for a hermetic readback pin).
- You own: src/runtime/dom-primitives.ts, src/prompt/driver.ts, capabilities/v0/profile.json, capabilities/venice/profile.json, and readback test files (e.g. test/readback-answer-shaped.test.ts).
- You must NOT edit capabilities/model-verification.json, test/model-verification-consistent.test.ts, src/prompt/verification-class.ts, test/verification-class.test.ts, src/prompt/registry.ts, src/prompt/openai.ts, src/prompt/http.ts, test/model-answer-surface-gate.test.ts — those are COMMITTED at 44c31dc and belong to the finished GOAL 158/159 work. Read them; do not write them.

## STATE LEFT BY THE COMMITTED SIBLINGS (so you do not re-do it)

- src/prompt/verification-class.ts: a named class vocabulary for model-verification rows (ANSWERS / SIGN-OUT / COMPOSER-DRIFT / WALL-CHALLENGE / UNMEASURED / UNCLASSIFIED) with a page-title/url classification rule. It is about the RECORD, not about the answer readback — different seam, do not extend it.
- src/prompt/registry.ts: `answerableChatSurface()` (record-driven) and `withheldChatModels()`. /v1/models now serves the intersection of addressable and measured-answering.
- The record says 4 ANSWERS: duckduckgo, gemini, v0, venice. Two of those four are the ones this goal is about.

## HARD OPERATING RULES

- EVERY command gets a real timeout sized to its real expected duration: `timeout -k 5 180 npx tsx --test test/<file>.test.ts`. Exit 124 is a NAMED FAILURE you report, never a silent retry loop.
- Run TARGETED test files, not `npm run test:unit` (a sibling agent is running tests concurrently; the full suite is CI's lane).
- SHARED WORKTREE: agents share this one checkout. Do NOT run `git add -A`, do NOT run `git commit`, do NOT run `git checkout`/`git stash`/`git restore` on anything you did not write. Leave your work in the tree and report the exact file list.
- Before editing any file, read it. Do not rewrite a file wholesale to make a small change.
- ADD NO COMMENTS unless the code genuinely cannot be read without them — where a comment explains a HONESTY rule, write prose that names the reason.
- Follow AGENTS.md. Never fabricate a verification, a test pass, or a measurement.

## DELIVER, in your final message

1. The hermetic RED evidence: the fixture, the exact strings, and the assertion that the CURRENT code accepts them as answers (quote the failing run). Then the GREEN.
2. The named predicate you landed, where it lives, and the exact doneReason it ends with.
3. The diagnosed CAUSE for venice and for v0 — driver-side or site-side, and where the fix lives. Not "added to an ignore list".
4. Any live probe you ran, its exact request and response status, and whether the fixed readback is confirmed live or still outstanding.
5. The exact commands you ran and their real output lines (`# pass`, `# fail`, tsc exit code).
6. The exact list of files you changed.
7. Anything you could NOT prove, named plainly, and anything you saw in a file you do not own that the orchestrator should route to the right agent.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
