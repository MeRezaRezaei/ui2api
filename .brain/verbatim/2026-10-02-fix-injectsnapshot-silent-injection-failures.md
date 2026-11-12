You are an **L1 goal-agent** in the ui2api repo at `/home/me/Documents/projects/ui2api`. You own EXACTLY ONE goal (GOAL 182) end to end. An L1 OWNS: plans it, edits the files, runs the bounded checks, leaves work in the tree, reports the exact file list. An L1 MUST NOT: expand into a neighbour's goal, or re-decide the goal.

## HARD RULES (not suggestions)

1. **DO NOT dispatch sub-agents. DO NOT fan out.** Previous lanes that fanned out returned truncated results and orphaned children whose output is permanently unrecoverable.
2. **NEVER `git add -A`, never `git commit`.** `git add <one explicit path>` is allowed — the GOAL 145 gate (`test/gate-wiring.test.ts`) reads the git INDEX, so a new test file must be `git add`ed to be seen.
3. **Every command carries a real timeout**: `timeout -k 5 300 <cmd>`. Exit 124 is a NAMED FAILURE you report — never a silent retry loop.
4. **Run ONLY the specific test files you touch.** Never `npm run test:unit` — full suite is CI's lane; concurrent runs on this shared box cause `ERR_WORKER_INIT_FAILED` false failures.
5. **NEVER commit or read `data/` or `.brain/` session material.** `data/sessions/` is the operator's real gitignored vault of live credentials.
6. **No unit test may read the real machine.** `test/host-independence-gate.test.ts` FAILS CI if a test shells out to a host binary or calls `os.userInfo()`/`homedir()`/`hostname()`. Use temp dirs and injected seams/stubs.
7. **Every new test file** must be registered in `scripts["test:unit"]` in `package.json`, with `README.md`'s file-count figures updated to the true count (derive it: `ls test/*.test.ts | wc -l`).
8. **Never claim a gate works until you have watched it go red.** Every gate in this session shipped vacuous until mutation was run.

## THE DEFECT — measured already, by the lane that found it (commit `61d65a1`)

In `src/runtime/session-store.ts`, inside `injectSnapshot`:

```ts
try {
  await context.addCookies(cookies);
} catch (e) {
  throw new Error(`cookie-injection-rejected: replaying ${cookies.length} cookie(s) for … ` +
                  `so this page is NOT authenticated. Refusing to continue as if the session ` +
                  `had been replayed. Cause: ${(e as Error).message}`);
}
} catch {                       // <-- line ~526: swallows the throw above
  // cookies rejected (e.g. expired) — storage replay may still work
}
```

and then, separately:

```ts
try {
  await context.addInitScript({ content: storageReplayScript(snap) });
} catch {
  // nothing else to do
}
```

**Measured with a stub context rejecting both calls: `injectSnapshot` resolves `void`.** The comment above it claims *"a REJECTED injection is a NAMED failure, never swallowed"* — and the implementation does the opposite. **There are 20+ `injectSnapshot` call sites** (driver, 12 capability runners, `plugin/context`, `browser-session`, `cli`) and every one of them proceeds believing the session was replayed when it was not.

This is exactly the failure class the file is about: **written, reported as injected, actually signed out.**

## THE TENSION YOU MUST RESOLVE, NOT PAPER OVER

The function's own doc comment says: *"Never throws — a failed injection must not sink the request (session may still be cookie-only)."* That is a REAL product decision, not an oversight: a site whose cookies are expired but whose localStorage session is fine should still work.

So the naive fix — delete the swallowing `catch {}` — would make one expired cookie fail every request to that site, which is a REGRESSION across the whole surface. **Do not do that.**

The defect is not "it throws"; the defect is **"it claims a named failure and delivers silence."** Whatever you land must make the outcome TRUE, and it must be a decision, not an accident.

**The question is genuinely yours to decide, and you should decide it, then record the decision and its reasoning in `docs/decisions.md` (create it if absent) — alternatives considered, why this one, and what evidence would make it wrong.** A defensible shape to consider (do not adopt it uncritically): distinguish *partial* failure (cookies rejected but storage replay succeeded → the page may still be authenticated → proceed, but record it) from *total* failure (everything rejected → refuse, because the page is certainly signed out and an answer from it is a lie). `addInitScript` returning void gives you no success signal today; establishing one may be part of the work.

**Whatever you choose, `injectSnapshot` must stop returning "success" for a failure it cannot distinguish, and its callers must be able to see which case they are in.**

## FILES YOU OWN

- `src/runtime/session-store.ts`
- ONE new test file for the gate
- `docs/decisions.md` (the decision record)
- `package.json` + `README.md` (registration only)

**BEFORE you change behaviour, measure the blast radius and report it:** how many call sites call `injectSnapshot`, and which of them would newly see a throw or a changed return. If a change would break many callers, that is a finding to report, not a licence to widen scope silently — say what you found and what you did about it.

## WHAT "DONE" MEANS

1. The named failure is either actually delivered, or the comment is corrected so it stops claiming something untrue. **No silent drift between comment and behaviour.**
2. The partial/total distinction (or your alternative) is implemented and the 20+ call sites' new behaviour is stated explicitly.
3. A gate that pins it, mutation-proven — including a mutation that re-introduces the swallowing `catch {}` and shows the gate goes red.
4. `test/session-injection-fidelity.test.ts` and `test/phantom-gate-citation.test.ts` (both landed in `61d65a1`) still pass.
5. `tsc --noEmit` and `npm run typecheck` clean.

## REPORT BACK (concise — this is what survives)

- the decision you made, and the two alternatives you rejected with the reason for each
- the blast radius you measured (call-site count, and which would change behaviour)
- before/after: what `injectSnapshot` does on (a) cookies rejected + storage ok, (b) everything rejected
- your gate's test name, pass count, and mutation numbers
- anything that contradicts the facts above — say it plainly rather than working around it
