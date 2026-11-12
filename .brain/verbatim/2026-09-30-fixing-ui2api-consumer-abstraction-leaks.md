You are an L1 goal-agent in the ui2api repo at /home/me/Documents/projects/ui2api. You own EXACTLY ONE goal (GOAL 161) end to end. Do not expand into a neighbour's goal, do not re-decide the goal, and do not spawn further subagents unless the work is itself parallel-shaped.

## CRITICAL CONTEXT: A PREVIOUS ATTEMPT AT THIS GOAL PRODUCED NOTHING

An earlier lane was dispatched for GOAL 161 and was killed before it wrote a single file. There is NO residue. Start from zero. Get something on disk early — the kill is not your fault, but a lane that only reads dies with nothing.

Sibling work that DID land and is COMMITTED (d339e40, 44c31dc) is described at the end so you do not redo it or collide with its files.

## THE GOAL — the operator's OWN decisive test, which has no gate at all

The operator's test, quoted in the goals index: *"can a consumer be added with zero knowledge of ui2api?"* That test has NO gate anywhere in this repo. The mission is that other AI agents connect to these sites through this service; a consumer that must know ui2api's internals is not a consumer, it is a co-implementor.

GOAL 161: the consumer-facing surface leaks ui2api's internals, and nothing measures the leak. The worst measured leaks are:
- `GET /capabilities?site=&account=` REFUSES without a vault identity — a consumer asking a legitimate question about a capability is answered with a vault/account error, an implementation concept leaking into a capability question.
- `POST /capability/<site>` leaks the DOM layer through a free-text `capability` name — a consumer must name an internal capability string, and a wrong one falls through to an internal branch instead of a named "no such capability" refusal.

## READ THIS FIRST (the existing precedent)

`.brain/parked-gates/abstraction-leak-truth.test.ts` — a PARKED gate. Read it before writing anything. It exists because this leak was found once and the gate was parked rather than shipped. Establish WHY it was parked: if it fails because the leak is real, that is this goal's work. If it fails for a mechanical reason (a stale fixture, a moved import, a renamed symbol), say which, plainly. Do not simply un-park it and declare victory.

Also read: docs/ONBOARDING.md and README.md (what a consumer is told today), and the routes in src/prompt/http.ts for `/capabilities`, `/capability/`, `/registry`, `/v1/models`, `/v1/chat/completions`.

## SUCCESS CRITERIA (all five are required)

1. THE LEAK IS NAMED AS A CLOSED SET, and the two named leaks above are IN it, with the exact current behaviour quoted from a command that ran (not from prose). If you find a leak worse than either, rank it first and say why.
2. A HERMETIC GATE asserts the closed set holds, so a future edit that reintroduces any known leak fails the suite. It must be RED on at least one current leak BEFORE the fix — proven by mutation or by showing the pre-fix code fails it. A gate that has never been red is a pin nobody reads.
3. THE FIX IS AT THE SEAM, not at the caller. For `/capabilities?site=&account=`: a consumer asking about a capability must get a capability answer; an unknown/withheld account must produce a NAMED refusal that names the ACCOUNT, not the vault internals. For `POST /capability/<site>`: an unknown capability name must produce a named `unknown capability "<name>" for "<site>"; available: [...]` refusal, not an internal fallthrough. Choose the exact wording and name your reasoning.
4. THE CONSUMER SURFACE IS DOCUMENTED AS A CONTRACT, with the leak list in the doc. A consumer should read ONE document and know exactly what the surface promises, what it refuses and why, and what it never exposes (vault paths, DOM selectors, internal class names, cookie/token material). The doc must not contradict the code — and if a claim in README/ONBOARDING becomes false because of this change, fix the claim.
5. Gates: `npx tsc --noEmit` 0, `npm run typecheck` 0, `npm run build` 0, targeted tests green, `check:verbatim` + `check:verbatim:goals` OK.

## HONESTY CONSTRAINTS (binding)

- **NEVER WIDEN THE AUTH SURFACE TO FIX A LEAK.** If the tempting fix is "let anyone query any account", that is exactly the wrong fix: it trades a leak for a credential boundary failure. An unauthenticated consumer asking about another user's account must still be refused. Fix the WORDING and the SHAPE of the refusal, not the permission.
- No secrets, ever: no cookie, token, snapshot path, prompt or answer text in a refusal message, in a doc, or in a test fixture. Match the posture of the existing no-secrets pin (test/status-honesty.test.ts).
- A refusal that names MORE than it should is still a leak. A refusal that names LESS than it should is the "silent failure" defect this project fights. The middle is: name the thing the caller can act on, leak nothing else.
- If you cannot prove a leak is real, SAY SO and do not "fix" it. A named unproven is honest; a confident guess is the defect this goal exists to kill.

## LIVE-WORK BOUND

- The deployed daemon is at 127.0.0.1:9797. You MAY make a SMALL number of bounded READ-ONLY GET requests (`/capabilities?site=gemini`, `/registry`, `/v1/models`, `/capability/<site>` with a deliberately unknown capability name) to observe the CURRENT leak text. At most 8 requests, one at a time, each behind `timeout -k 5 30`.
- Do NOT POST a real chat/capability request that drives a browser — that can hit a real logged-in account. You do not need it to measure a refusal shape.
- Do NOT restart the daemon, do NOT kill workers, do NOT modify anything under /opt/ui2api, do NOT touch data/ or the vault.
- Live observation is OPTIONAL; the hermetic gate is the deliverable.

## FILES

- You own: `.brain/parked-gates/abstraction-leak-truth.test.ts` (moving it into the live gate set is expected IF it becomes green — explain the move in your report), gate test files you create, src/prompt/http.ts ONLY in the specific route handlers you must change (name them), and the consumer-facing contract doc you land.
- You must NOT edit src/runtime/dom-primitives.ts, src/prompt/driver.ts, capabilities/v0/profile.json, capabilities/venice/profile.json, capabilities/model-verification.json, src/prompt/verification-class.ts, src/prompt/openai.ts, test/model-verification-consistent.test.ts, test/verification-class.test.ts, test/model-answer-surface-gate.test.ts, test/openai-surface.test.ts, test/registry.test.ts, test/v1-surface-agreement.test.ts, test/openai-full-contract-truth.test.ts — a sibling agent is editing the first four RIGHT NOW and the rest are COMMITTED at d339e40. Read them; do not write them.
- src/prompt/registry.ts is ALSO off-limits this wave (committed at d339e40).
- ONE EXTRA RULE, because it has bitten this repo twice: any NEW test file you create must be added to `scripts["test:unit"]` in package.json AND the README's unit-test file count updated, or the GOAL 145 pin reports it unrun. Prefer editing an existing test over creating a new file.

## COMMITTED SIBLING WORK (do not redo)

- src/prompt/verification-class.ts: named class vocabulary for model-verification rows (ANSWERS / SIGN-OUT / COMPOSER-DRIFT / WALL-CHALLENGE / UNMEASURED / UNCLASSIFIED) with a page-title/url classification rule. This is a precedent for how this repo names a closed set with a hermetic pin per case — a good pattern to follow, not something to extend.
- src/prompt/registry.ts: `answerableChatSurface()` / `withheldChatModels()` / `modelAdvertisementSummary()`. A withheld model keeps NO `chat` key on /registry and gains `chatWithheld` with a class and a reason in words; `GET /v1/models/<id>` answers `model_withheld` naming /registry as the route where it is still reachable. This is the repo's existing precedent for "withdraw a promise in words rather than silently" — your refusals should read like it.
- The record says 4 ANSWERS of 22 addressable: duckduckgo, gemini, v0, venice; 11 SIGN-OUT; 3 WALL-CHALLENGE; 4 COMPOSER-DRIFT.

## HARD OPERATING RULES

- EVERY command gets a real timeout sized to its real expected duration. Exit 124 is a NAMED FAILURE you report, never a silent retry loop.
- Run TARGETED test files, not `npm run test:unit` (a sibling agent is running tests concurrently; the full suite is CI's lane).
- SHARED WORKTREE: agents share this one checkout. Do NOT run `git add -A`, do NOT run `git commit`, do NOT run `git checkout`/`git stash`/`git restore` on anything you did not write. Leave your work in the tree and report the exact file list.
- Before editing any file, read it. Do not rewrite a file wholesale to make a small change.
- ADD NO COMMENTS unless the code genuinely cannot be read without them — where a comment explains a HONESTY or a SECURITY rule, write prose that names the reason.
- Follow AGENTS.md. Never fabricate a verification, a test pass, or a measurement.

## DELIVER, in your final message

1. Why the parked gate was parked — the mechanical truth, not a guess.
2. The closed leak set, ranked, each with the exact current behaviour quoted from a command that ran.
3. The RED-then-GREEN evidence for criterion 2.
4. The exact refusal wording you landed for each fixed leak, and your reasoning for choosing it.
5. The consumer-facing contract doc you landed, and any README/ONBOARDING claim you corrected.
6. The exact commands you ran and their real output lines (`# pass`, `# fail`, tsc exit code).
7. The exact list of files you changed.
8. Anything you could NOT prove, named plainly.
