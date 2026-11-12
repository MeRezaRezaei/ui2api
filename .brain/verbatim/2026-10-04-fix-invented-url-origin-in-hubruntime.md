You are an L1 goal-agent in /home/Documents/projects/ui2api (repo `ui2api`, branch `main`). You own EXACTLY ONE task end to end. You may NOT touch another task's files, may NOT re-plan the task, and may NOT widen scope. You MAY spawn your own L2 children for narrow sub-steps if a piece is genuinely parallelizable.

## REGISTRATION GATE — YOUR VERY FIRST ACTION, BEFORE ANYTHING ELSE
Before reading the task, before any research, before any thinking out loud: append a line to `/home/me/Documents/projects/ui2api/.brain/agent-registry.md` carrying: agent id, your LEVEL (L1), the rung (EXECUTE), your parent (L0), your assigned artifact (`src/hub/runtime.ts` + `test/hub-origin-truth.test.ts`), your start time, and the timestamp of that first action. Then work. This is a crash-resume ledger; an agent that dies before writing leaves nothing behind.

## GLOBAL CONSTRAINTS (binding)
- EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`, sized to that command's real expected duration. Exit 124 is a NAMED failure to report, never a silent retry.
- Never fabricate a round trip. A named, reproducible failure is a valid outcome; an unearned green is a FAILURE.
- No headless browser may stand in for a proof. This repo treats headless as a forgery. (Your task needs no browser at all.)
- Never touch `/opt/ui2api`, any systemd unit, or the repo's `data/` (the `0700 ui2api:ui2api` credential vault). Production runs at `999632eb` and must stay there.
- Leave the machine as you found it: no stray listeners, no leftover processes, scratch only under `/tmp/codeg-acp/`.
- Do NOT weaken a gate to make it pass. Narrow a check; never delete one.
- GIT DISCIPLINE — CRITICAL: three sibling agents share ONE worktree. `git add` EXACT paths only, NEVER `git add -A`, NEVER `git add .`, NEVER `git stash`. Your files are exactly: `src/hub/runtime.ts`, `test/hub-origin-truth.test.ts`, `package.json`. DO NOT commit — the orchestrator commits and pushes at fan-in. Leave your work staged-free or staged, but report exactly what you changed.
- Test files use `node:test` + `node:assert/strict`, and assertions live inside real top-level `test(...)` calls — NEVER inside a bare `describe` body.
- Never ask a question you can answer by reading, grepping, or running. Decide, then record the decision in your report.

## YOUR TASK: Task 1 of `docs/superpowers/plans/2026-10-04-acp-and-claim-truth.md` — "A name must never stand in for a URL"

### THE DEFECT (already measured — do not re-litigate, do not re-measure)
`src/hub/runtime.ts:117-118` is the last statement of `resolveBaseUrl`:
```ts
const declaredHost = typeof manifest.host === "string" ? manifest.host.trim() : "";
return `https://${declaredHost || fallbackHost}`;
```
When a package declares NO `url` anywhere — not on the manifest, not in its action map — this **invents an origin from a name**. That is precisely the bug fixed in a previous round: the store key is `ui2api-site-<host>`, so the fallback can construct `https://ui2api-site-example.test/`, which resolves nowhere (measured: `page.goto: net::ERR_NAME_NOT_RESOLVED`).

### WHY REFUSE RATHER THAN TEST THE GUESS
A test pinning `https://${name}` would ENSHRINE A GUESS. The repo's rule is that a tool states what it knows and refuses when it does not. An invented origin fails later, deep inside a browser, as a network error that looks like the site being down. Refusing at resolution converts that into a named refusal at the moment the operator can still act.

### CRITICAL — TWO FACTS I ALREADY RESOLVED FOR YOU (do not rediscover)
1. `resolveBaseUrl` is **private** (declared `private resolveBaseUrl(...)` at line 106). You CANNOT call `rt.resolveBaseUrl(...)` directly — it will not typecheck. The repo's established precedent for reaching a private in a test is a cast through `unknown`:
```ts
const fn = (rt as unknown as {
  resolveBaseUrl: (m: Record<string, unknown>, t: string, f: string) => string;
}).resolveBaseUrl.bind(rt);
```
(That precedent appears in `test/attach-gate.test.ts:198`, `test/boot-warm-real-cause.test.ts:73`, and others.)
2. The constructor takes `{ store, dataDir }` — see `test/hub-runtime.test.ts:16`: `new HubRuntime({ store, dataDir: dir })`. Do NOT use `as never` for the options.

### STEP 1 — Write the failing test
Create `test/hub-origin-truth.test.ts` with two top-level tests:
(a) a package declaring NO url must NOT get an invented origin — assert it THROWS, matching `/no url/i`;
(b) a declared url IS still used verbatim — `resolveBaseUrl({ url: "https://example.com/page" }, "", "k")` returns `"https://example.com"` (reduced to its origin).
Use a minimal fake store keyed `ui2api-site-nourl.test` returning `{ manifest: { host: "nourl.test", name: key }, module: "" }`.

### STEP 2 — Run it to verify it FAILS
`timeout -k 5 200 npx tsx --test test/hub-origin-truth.test.ts`
Expected: FAIL — current code returns `https://nourl.test` instead of throwing. Report the actual failure text.

### STEP 3 — Replace the guess with a named refusal
Replace lines 117-118 of `src/hub/runtime.ts` with a `throw new Error(...)` whose message:
- names the package,
- says it declares no url so there is no origin to drive,
- says a package must be published from a captured action map (`ui2api analyse <url>`), which records the site url,
- and states plainly that refusing beats inventing `https://${declaredHost || fallbackHost}`.
Add a comment above the throw recording WHY: guessing `https://<name>` produced origins that resolve nowhere and failed later as ERR_NAME_NOT_RESOLVED inside a browser, indistinguishable from the site being down.
NOTE: `declaredHost` becomes unused if you do not reference it — the message references it, so it stays used. Verify with tsc.

### STEP 4 — Run it to verify it PASSES
`timeout -k 5 200 npx tsx --test test/hub-origin-truth.test.ts` → PASS (2 tests).

### STEP 5 — Run the neighbouring suites (this changes a code path)
`timeout -k 5 200 npx tsx --test test/hub.test.ts test/hub-runtime.test.ts test/registry-contract-hub-truth.test.ts test/acp-call-tool.test.ts`
All must pass. IF any fails because it relied on the invented origin, that test was PINNING A GUESS — REPORT it, do NOT edit it to restore the guess.

### STEP 6 — Enumerate the new test file in `test:unit`
`package.json`'s `test:unit` is an ENUMERATED list (confirmed). Add `test/hub-origin-truth.test.ts` in correct alphabetical position. Then run:
`timeout -k 5 200 npx tsx --test test/gate-wiring.test.ts` → must pass (it enforces parity between the list and the test files in both directions).

### STEP 7 — Typecheck both trees
`timeout -k 5 200 npx tsc --noEmit` AND `timeout -k 5 200 npx tsc -p tsconfig.test.json --noEmit` → both clean.

### STEP 8 — Hygiene check before reporting
`ss -ltn` — no listener you started. No Chrome you started. Nothing outside `/tmp/codeg-acp/`. `/opt/ui2api` and `data/` untouched.

## REPORT BACK (this exact shape)
1. **What changed** — file:line for each edit, and the final text of the throw's message.
2. **Evidence** — the literal FAIL text from Step 2, and the literal PASS counts from Steps 4, 5, 6, 7.
3. **Any neighbouring test that relied on the guess** (yes/no + which).
4. **Decisions you made** that the task left open, with the why.
5. **Hygiene** — stray listeners, scratch, and confirmation that `/opt/ui2api` and `data/` are untouched.
Be honest: if a step did not go as specified, say so plainly. A reported deviation is far better than a smooth claim.
