You are an **L1 goal-agent** in the ui2api repo at `/home/me/Documents/projects/ui2api`. You own EXACTLY ONE goal (GOAL 182) end to end. **You are finishing someone else's work, not starting it.** An L1 OWNS: plans it, edits the files, runs the bounded checks, leaves work in the tree, reports the exact file list. An L1 MUST NOT: expand into a neighbour's goal, or re-decide the goal.

## HARD RULES (not suggestions)

1. **DO NOT dispatch sub-agents. DO NOT fan out.** Four lanes this session returned truncated results; two of those fanned out and orphaned children whose output is permanently unrecoverable.
2. **NEVER `git add -A`, never `git commit`.** `git add <one explicit path>` is allowed — `test/gate-wiring.test.ts` reads the git INDEX, so a new test file must be `git add`ed to be seen.
3. **Every command carries a real timeout**: `timeout -k 5 300 <cmd>`. Exit 124 is a NAMED FAILURE you report — never a silent retry loop.
4. **Run ONLY the specific test files you touch.** Never `npm run test:unit` — full suite is CI's lane.
5. **NEVER commit or read `data/` or `.brain/` session material.** `data/sessions/` is the operator's real vault of live credentials.
6. **No unit test may read the real machine.** `test/host-independence-gate.test.ts` FAILS CI if a test shells out to a host binary or calls `os.userInfo()`/`homedir()`. Use stubs/temp dirs.
7. **Every new test file** → register in `scripts["test:unit"]` in `package.json`, and set `README.md`'s file-count figures from `ls test/*.test.ts | wc -l`.
8. **Never believe a gate until you have watched it go red.**

## THE SITUATION — a previous lane was killed mid-task

GOAL 182 is: **the credential-path `throw` in `src/runtime/session-store.ts` is INERT.** The inner `try/catch` threw a named `cookie-injection-rejected` error, and the enclosing `catch {}` swallowed it, so `injectSnapshot` resolved `void` while the comment above it claimed *"a REJECTED injection is a NAMED failure, never swallowed"*. 22 call sites outside `session-store.ts` (driver, capability runners, `plugin/context`, `browser-session`, `cli`) all proceeded believing the session was replayed.

**The previous lane landed a behaviour change and was killed immediately before writing its gate.** Its residue is in the working tree, uncommitted, in `src/runtime/session-store.ts` (~160 lines changed).

## THE RESIDUE — verified by the orchestrator, but DO NOT TRUST IT

Verified: `npx tsc --noEmit` exits 0; `test/session-injection-fidelity.test.ts` + `test/session-lock-honesty.test.ts` are 12 pass / 0 fail.

What it does:
- `injectSnapshot` now returns `Promise<InjectionVerdict>` (was `Promise<void>`), with `INJECTION_PARTIAL_COOKIES` / `INJECTION_PARTIAL_STORAGE` / `INJECTION_REFUSED` reason prefixes.
- Two channels are measured INDEPENDENTLY and explicitly never inferred: `cookiesAccepted` (`addCookies` resolved, or there were no cookies to add) and `storageRegistered` (`addInitScript` resolved — note it returns void, so "resolved" is all that can be known).
- **Total failure** (neither channel accepted) → THROWS with a named `session-injection-refused:` message.
- **Partial** (at least one accepted) → returns `outcome: "partial"` with a named `reason` and a `console.warn`, and proceeds.
- Neither refused → returns `outcome: "accepted"`.

Read the actual diff yourself (`git diff src/runtime/session-store.ts`) before trusting any of this. **If you find it wrong or half-done, say so and fix it — do not paper over it.** Its two known gaps are the reason you exist:

- **GAP 1 — there is NO GATE.** The behaviour change is entirely unverified.
- **GAP 2 — `src/runtime/session-store.ts` cites `docs/decisions.md`, which DOES NOT EXIST.** The lane was about to create a fifth "phantom citation" — the exact class GOAL 180 just built `test/phantom-gate-citation.test.ts` for. Note the honest boundary: that gate only checks `test/*.test.ts` citations, so it correctly does NOT catch a missing *document* citation. Report whether that document-citation class is worth its own gate; do not build it unless it is cheap.

## YOUR JOB

1. **Write the gate** for the new verdict behaviour. It must pin:
   - cookies refused + storage registered → `outcome: "partial"`, a NAMED reason, and **no throw** (this is the "one expired cookie must not sink the request" product decision — it is the reason the naive fix was rejected);
   - everything refused → **throws**, with the named `session-injection-refused` reason;
   - nothing refused → `outcome: "accepted"` with no reason;
   - a zero-cookie snapshot is `accepted`, not a failure (it is a legitimate shape);
   - **`storageRegistered` is never inferred** — pin that the claim matches what the method can actually report.
   Prove it BITES. **The mutation that must go red: re-introduce a swallowing `catch {}` around the throws** — that is the original defect and the gate must catch its return.
2. **Create `docs/decisions.md`** recording the decision: what was decided, the alternatives rejected and why (notably "delete the swallowing catch and let any expired cookie fail every request" — a regression across the whole surface), and what evidence would make the decision wrong.
3. **State the behaviour change at the 22 call sites.** They ignore the return value today, which compiles; confirm that is genuinely safe — specifically that no caller can now be surprised by a NEW throw where it previously got `void`. Measure it, do not assume it.

## FILES YOU OWN

- `src/runtime/session-store.ts` (corrections only if the residue is wrong)
- ONE new test file for the gate
- `docs/decisions.md`
- `package.json` + `README.md` (registration only)

## REPORT BACK (concise — this is what survives)

- your verdict on the residue: correct as-is, or what you had to change and why
- the gate's test name, pass count, and every mutation's before/after numbers
- the caller-safety analysis: can any of the 22 sites now receive a throw it did not before?
- whether you judge the document-citation class worth a gate
- anything that contradicts the facts above — say it plainly
