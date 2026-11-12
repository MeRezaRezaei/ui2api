You are an L1 goal-agent in the ui2api repo at /home/me/Documents/projects/ui2api. You own EXACTLY ONE goal (GOAL 161) end to end. Do not expand into a neighbour's goal, do not re-decide the goal, and do not spawn further subagents unless the work is itself parallel-shaped.

## CRITICAL: A PREVIOUS LANE'S REAL RESIDUE EXISTS AND IS MOSTLY GOOD

A previous lane worked GOAL 161 and was KILLED MID-FIX. Its uncommitted work has been PRESERVED OUTSIDE the repo. Restore it, verify it, and finish it. Do NOT start from zero and do NOT trust it.

The residue is at:
- `/tmp/codeg-acp/1813582-6fb17be1/opencode/cs.bak` → belongs at `src/prompt/consumer-surface.ts` (NEW file, 62 lines; exports `consumerAccountFields()`, `consumerAccount(row)`, `consumerAccounts(rows)`, `interface ConsumerAccount`)
- `/tmp/codeg-acp/1813582-6fb17be1/opencode/pl.bak` → belongs at `test/probe-leak.test.ts` (NEW file, 326 lines; the closed leak-set gate)
- `/tmp/codeg-acp/1813582-6fb17be1/opencode/cag.bak` → belongs at `test/consumer-abstraction-gate.test.ts` (a MODIFICATION of an existing, committed, passing gate)

It was removed from the tree because `test/probe-leak.test.ts` was RED: the lane had finished the MEASUREMENT (it reported "RED confirmed — 7 internal fields published, including the host path") and had started the fix at the seam when it died. So expect: measurement + gate land, fix incomplete.

WHAT THE LANE ESTABLISHED (verify it yourself, do not take it on trust):
- `GET /capabilities?site=&account=` publishes 7 internal fields, including an absolute host path.
- A 200 on the consumer surface carries a vault row VERBATIM.
- Several `/v1` error bodies echo raw driver text containing browser-internal tokens: `no composer found on copilot (https://copilot.microsoft.co…`, `no composer found on huggingchat (…`, `page died reading the composer — Target page, context or b…`, `no stored session for gemini account "x" on gemini.google.…`, `copilot: newChat reset not verified on copilot: after clic…`.

FIRST ACTION: `cp` the three files into place, run the two gates, and read the failures. They tell you exactly where the fix stopped. One known mechanical failure is NOT the goal's substance: `test/probe-leak.test.ts` "every forbidden token still resolves at its cited site" is an ANTI-ROT pin that cites line numbers in `src/prompt/driver.ts` and `src/prompt/http.ts`. Those cites ROTTED because a concurrent sibling lane (now committed at 20d4154) edited those files and shifted the lines. Fix the cites to point at the current lines — and consider making them content-anchored rather than line-anchored, since a line cite is what rots.

## THE GOAL — the operator's OWN decisive test, which has no gate at all

The operator's test, quoted in the goals index: *"can a consumer be added with zero knowledge of ui2api?"* The mission is that other AI agents connect to these sites through this service; a consumer that must know ui2api's internals is not a consumer, it is a co-implementor.

GOAL 161: the consumer-facing surface leaks ui2api's internals, and nothing measures the leak. The two worst measured leaks, named in the goals index:
- `GET /capabilities?site=&account=` REFUSES without a vault identity — a consumer asking a legitimate question about a capability is answered with a vault/account error, an implementation concept leaking into a capability question.
- `POST /capability/<site>` leaks the DOM layer through a free-text `capability` name — a consumer must name an internal capability string, and a wrong one falls through to an internal branch instead of a named "no such capability" refusal.

## READ THIS FIRST

`.brain/parked-gates/abstraction-leak-truth.test.ts` — a PARKED gate. Read it before writing anything. It exists because this leak was found once and the gate was parked rather than shipped. Establish WHY it was parked: if it fails because the leak is real, that is this goal's work; if it fails for a mechanical reason (a stale fixture, a moved import, a renamed symbol), say which, plainly. Do not simply un-park it and declare victory.

Also read: `src/prompt/consumer-surface.ts` (the residue — understand its shape before using it), `docs/ONBOARDING.md`, `docs/AGENT_INTEGRATION.md`, and the routes in `src/prompt/http.ts` for `/capabilities`, `/capability/`, `/registry`, `/v1/models`, `/v1/chat/completions`.

## SUCCESS CRITERIA (all five are required)

1. THE LEAK IS NAMED AS A CLOSED SET, and the two named leaks above are IN it, each with the exact current behaviour quoted from a command that ran. If you find a leak worse than either, rank it first and say why.
2. A HERMETIC GATE asserts the closed set holds, so a future edit that reintroduces any known leak fails the suite. It must be RED on at least one current leak BEFORE the fix — the residue's RED run IS that evidence; preserve it by quoting it in your report and by keeping the mutation assertions. A gate that has never been red is a pin nobody reads.
3. THE FIX IS AT THE SEAM, not at the caller. For `/capabilities?site=&account=`: a consumer asking about a capability must get a capability answer; an unknown/withheld account must produce a NAMED refusal that names the ACCOUNT, not the vault internals. For `POST /capability/<site>`: an unknown capability name must produce a named `unknown capability "<name>" for "<site>"; available: [...]` refusal, not an internal fallthrough. Choose the exact wording and name your reasoning.
4. THE CONSUMER SURFACE IS DOCUMENTED AS A CONTRACT, with the leak list in the doc. A consumer should read ONE document and know what the surface promises, what it refuses and why, and what it never exposes (vault paths, DOM selectors, internal class names, cookie/token material). The doc must not contradict the code, and any claim in README/ONBOARDING that becomes false is corrected.
5. Gates: `npx tsc --noEmit` 0, `npm run typecheck` 0, `npm run build` 0, targeted tests green, `check:verbatim` + `check:verbatim:goals` OK.

## HONESTY CONSTRAINTS (binding)

- **NEVER WIDEN THE AUTH SURFACE TO FIX A LEAK.** If the tempting fix is "let anyone query any account", that is exactly the wrong fix: it trades a leak for a credential boundary failure. An unauthenticated consumer asking about another user's account must still be refused. Fix the WORDING and the SHAPE of the refusal, not the permission.
- No secrets, ever: no cookie, token, snapshot path, prompt or answer text in a refusal message, a doc, or a test fixture. Match the posture of the existing no-secrets pin (test/status-honesty.test.ts).
- A refusal that names MORE than it should is still a leak. A refusal that names LESS than it should is the silent-failure defect this project fights. The middle is: name the thing the caller can act on, leak nothing else.
- **A REDUCED ERROR MESSAGE MUST NOT BECOME A USELESS ONE.** The residue's evidence includes driver errors that say real, actionable things (`requires sign-in`, `no composer found`). Stripping a browser-internal token is right; stripping the whole diagnosis is over-correction, and it is the same mistake CI just caught in the PHP generator (see the previous commit). Keep the diagnosis, drop the internals.
- If you cannot prove a leak is real, SAY SO and do not "fix" it. A named unproven is honest; a confident guess is the defect this goal exists to kill.

## LIVE-WORK BOUND

- The deployed daemon is at 127.0.0.1:9797. NOTE: it is running the PRE-FIX binary (build bdee4ac), so it cannot show you this repo's current code. Prefer the HERMETIC harness. If you want the current wire, `npm run build` output is at `dist/` — do NOT deploy or restart anything on the box.
- Do NOT restart the daemon, do NOT kill workers, do NOT modify anything under /opt/ui2api, do NOT touch data/ or the vault.
- Do NOT drive a real browser against a logged-in account; a challenge there is the one failure this project cannot undo.

## FILES

- You own: `src/prompt/consumer-surface.ts`, `test/probe-leak.test.ts`, `test/consumer-abstraction-gate.test.ts`, `.brain/parked-gates/abstraction-leak-truth.test.ts` (moving it into the live gate set is expected IF it becomes green — explain the move), `src/prompt/http.ts` ONLY in the specific route handlers you must change (name them), the consumer-facing contract doc, and `scripts["test:unit"]` + README's file count if you add a test file.
- You must NOT edit: `src/runtime/dom-primitives.ts`, `src/prompt/driver.ts`, `src/profile/profile.ts`, `src/plugin/types.ts`, `capabilities/v0/profile.json`, `capabilities/venice/profile.json`, `test/readback-freshness.test.ts`, `src/prompt/registry.ts`, `src/prompt/openai.ts`, `capabilities/model-verification.json` — all COMMITTED at 20d4154 / d339e40 / 44c31dc. `src/generator/lang-php.ts`, `test/generated-doc-truth.test.ts`, `test/native-tool-call-wire.test.ts`, `test/error-contract.test.ts`, `README.md`, `docs/AGENT_INTEGRATION.md` are also committed at 20d4154 — read them; only edit if this goal makes a claim in them false, and say so explicitly if you do.
- ONE RULE THAT HAS BITTEN THIS REPO TWICE: any NEW test file must be added to `scripts["test:unit"]` in package.json AND README's unit-test file count updated, or the GOAL 145 pin reports it unrun. `test/probe-leak.test.ts` is a NEW file — wire it or the gate nobody runs is exactly the failure the previous commit just fixed.

## COMMITTED SIBLING WORK (do not redo)

- `src/prompt/verification-class.ts`: a named closed vocabulary with a hermetic pin per case — the repo's precedent for how a closed set is pinned. Follow that shape.
- `src/prompt/registry.ts`: `answerableChatSurface()` / `withheldChatModels()` / `modelAdvertisementSummary()`. A withheld model keeps NO `chat` key on /registry and gains `chatWithheld` with a class and a reason in words; `GET /v1/models/<id>` answers `model_withheld` naming /registry as the route where it is still reachable. **This is the repo's existing precedent for "withdraw a promise in words rather than silently" — your refusals should read like it.**
- The record says 4 ANSWERS of 22 addressable: duckduckgo, gemini, v0, venice; 11 SIGN-OUT; 3 WALL-CHALLENGE; 4 COMPOSER-DRIFT.
- GOAL 160 (20d4154) added a `judgeAnswerShape()` gate and `doneReason: "non-answer"`; its driver errors are shaped like the ones you are about to redact, so read how it words a refusal before you write yours.

## HARD OPERATING RULES

- EVERY command gets a real timeout sized to its real expected duration. Exit 124 is a NAMED FAILURE you report, never a silent retry loop.
- Run TARGETED test files, not `npm run test:unit`. CI is the full-suite lane.
- SHARED WORKTREE. Do NOT run `git add -A`, do NOT run `git commit`, do NOT run `git checkout`/`git stash`/`git restore` on anything you did not write. Leave work in the tree and report the exact file list.
- Before editing any file, read it. Do not rewrite a file wholesale to make a small change.
- ADD NO COMMENTS unless the code genuinely cannot be read without them — where a comment explains a HONESTY or a SECURITY rule, write prose that names the reason.
- Follow AGENTS.md. Never fabricate a verification, a test pass, or a measurement.

## DELIVER, in your final message

1. Why the parked gate was parked — the mechanical truth, not a guess.
2. The closed leak set, ranked, each with the exact current behaviour quoted from a command that ran.
3. The preserved RED-then-GREEN evidence: quote the residue lane's RED, then your GREEN.
4. The exact refusal wording you landed for each fixed leak, and your reasoning for choosing it. Show, for each redacted driver error, that the diagnosis SURVIVED the redaction.
5. The consumer-facing contract doc you landed, and any README/AGENT_INTEGRATION claim you corrected.
6. The exact commands you ran and their real output lines (`# pass`, `# fail`, tsc exit code).
7. The exact list of files you changed, and confirmation that `test/probe-leak.test.ts` is wired into `test:unit` with README's count matching.
8. Anything you could NOT prove, named plainly.
