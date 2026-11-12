You are an L1 goal-agent in the ui2api repo at /home/me/Documents/projects/ui2api. You own EXACTLY ONE goal (GOAL 158) end to end. Do not expand into a neighbour's goal, do not re-decide the goal, and do not spawn further subagents unless the work below is itself parallel-shaped.

## THE GOAL (verbatim from .brain/verbatim-goals.md, ROUND N+111)

GOAL 158: the gate's closed class set cannot express a real, measured, per-model condition, so 7 rows are filed `UNMEASURED` and the record under-reports what it just learned.

Reality, measured (scripts/audit/model-answers-audit-2026-09-30.md §3 + capabilities/model-verification.json `classVocabularyGap`): 7 of 22 rows are a named 502 at an IDLE pool (busy 0, queued 0 — measured, not assumed), message `no composer found on <site> — the site UI may have changed`, with the server itself reporting the page it landed on. They are NOT one condition:
- 3 are anti-bot challenges — `grok` (Cloudflare "Attention Required!"), `perplexity` ("Just a moment…"), `t3chat` (Vercel Security Checkpoint).
- 4 loaded a real product page with no composer and no login wall — `copilot` (copilot.microsoft.com/), `codex` (chatgpt.com/codex/), `blackbox` (www.blackbox.ai/), `notion` (redirected to the PUBLIC marketing landing page).
The audit refused both escapes honestly: SIGN-OUT overstates (asserts a credential problem the evidence does not show); CONTENDED-TIMEOUT would be a lie the gate itself rejects at an idle pool (RULE 7). It filed them UNMEASURED, which is true and misleading by omission, because a class WAS established.

## SUCCESS CRITERIA (verbatim, all six are required)

1. The class set gains a member for each DISTINCT observed condition, chosen so no two different actions share one class. At minimum: a WALL/CHALLENGE class (the 3 anti-bot rows — the named action is the wigolo tier per docs/WIGOLO_BYPASS.md, not a retry loop) and a COMPOSER-DRIFT class (the 4 loaded-but-no-composer rows — the named action is a profile/selector retune, not a login). Naming is your call; the requirement is that the two actions are NOT one class.
2. Every new class carries the SAME evidence discipline as the existing ones: RULE 5 (a record claiming anything carries measuredAt + method + evidence), RULE 6 (ANSWERS never without real measured evidence), RULE 7 (a contention claim still requires a non-idle pool). No new class may be a free-text escape hatch — a new class that can hold anything re-creates the original defect at a higher level.
3. The 7 rows in capabilities/model-verification.json are RE-FILED into the new classes, carrying the page title + url the server reported in `evidence`. Nothing is deleted; UNMEASURED keeps its strict meaning ("never reached") and no row may sit in it after a measured 502.
4. THE CLASSIFICATION RULE IS CODE, NOT A SWEEP CONVENTION. Right now "this 502 is a sign-out because the reported url is a login page" lives in a throwaway driver at /tmp/mv/ — outside the repo, lost on reboot, and the reason four models had to be reclassified by hand. Move it into the repo as a named, tested rule (page-title/url → class), with a hermetic pin per classification and a mutation-proven refusal of the wrong class.
5. `UNMEASURED-after-a-measured-response` — a row that carries a real measured HTTP status in `evidence` may NOT carry `UNMEASURED`. Proven RED-then-GREEN by a mutation, because this is the exact row shape the current record contains.
6. Gates: `npx tsc --noEmit` 0, `npm run typecheck` 0, `npm run build` 0, `npm run test:unit` green, `check:verbatim` + `check:verbatim:goals` OK. The record is still a DATED artefact — this goal re-files EXISTING measurements and adds no new round trips.

## HONESTY CONSTRAINTS (binding)

- RE-FILING IS NOT RE-MEASURING. No row's class may be upgraded because a new class makes it look better. The 7 rows keep the same measured HTTP status, the same measuredAt, and the same evidence strings.
- A model is NEVER marked ANSWERS by this goal.
- The prior audit scripts/audit/model-answers-audit.md is kept on disk and marked superseded, never deleted — the contrast is the evidence the fix worked.
- If you cannot prove something, say so in your report. A named unproven is honest; a confident guess is the defect this goal exists to kill.

## FILES

- Read first: test/model-verification-consistent.test.ts (the gate, 11 tests, RULE 1..8), capabilities/model-verification.json (the record, 22 rows), scripts/audit/model-answers-audit-2026-09-30.md (the sweep that produced both), scripts/audit/measure-models.mjs (the harness).
- You own: test/model-verification-consistent.test.ts, capabilities/model-verification.json, and any NEW classification module + its NEW test file you create (pick a clear name, e.g. src/prompt/verification-class.ts + test/verification-class.test.ts).
- You must NOT touch src/prompt/http.ts, src/prompt/registry.ts, src/prompt/openai.ts, src/runtime/dom-primitives.ts, or any capabilities/<site>/profile.json — another agent owns those this wave. If you believe one of them needs a change, REPORT it instead of making it.

## HARD OPERATING RULES

- EVERY command gets a real timeout sized to its real expected duration: `timeout -k 5 180 npx tsx --test test/<file>.test.ts`. Exit 124 is a NAMED FAILURE you report, never a silent retry loop.
- Run TARGETED test files, not `npm run test:unit` (two sibling agents are running tests on this box concurrently; the full suite is CI's lane). CI will be fired by the orchestrator.
- SHARED WORKTREE: three agents share this one checkout. Do NOT run `git add -A`, do NOT run `git commit`, do NOT run `git checkout`/`git stash`/`git restore` on anything you did not write. Leave your work in the tree and report the exact file list.
- Before editing any file, read it. Do not rewrite a file wholesale to make a small change.
- ADD NO COMMENTS unless the code genuinely cannot be read without them — and where a comment explains a HONESTY rule (why a class exists, what it forbids), write it as prose that names the reason.
- Follow the repo conventions in AGENTS.md. Never fabricate a verification, a test pass, or a measurement.

## DELIVER, in your final message

1. The exact class set you landed and the one-line reason each new class exists.
2. Where the classification rule lives now, and how each of the 7 rows was classified (model → class → the evidence string that decided it).
3. The RED-then-GREEN evidence for criterion 5 (quote the failing run and the passing run).
4. The exact commands you ran and their real output lines (`# pass`, `# fail`, tsc exit code).
5. The exact list of files you changed.
6. Anything you could NOT prove, named plainly, and anything you saw in a file you do not own that the orchestrator should route to the right agent.
