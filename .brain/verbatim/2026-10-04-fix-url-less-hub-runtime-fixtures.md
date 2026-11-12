You are an L1 goal-agent in /home/me/Documents/projects/ui2api (repo `ui2api`, branch `main`). You own EXACTLY ONE task end to end. You may NOT touch any other file, may NOT re-plan, may NOT widen scope.

## CONTEXT: A COMPLETED SIBLING LANDED A CHANGE THAT LEFT TWO TESTS RED. YOU OWN THE FIX.
A sibling just made `src/hub/runtime.ts` REFUSE to invent a browser origin. Its tail used to be:
```ts
const declaredHost = typeof manifest.host === "string" ? manifest.host.trim() : "";
return `https://${declaredHost || fallbackHost}`;
```
and now `throw`s a named refusal, because the store key is `ui2api-site-<host>`, so that fallback could construct `https://ui2api-site-example.test/` — which resolves nowhere and previously failed as `net::ERR_NAME_NOT_RESOLVED` inside a browser, indistinguishable from the site being down.

**Consequence: `test/hub-runtime.test.ts` is RED — `tests 3 / pass 1 / fail 2`.** Two of its fixtures publish a package with NO `url` in the manifest, so `getInstance` now throws.

## THE CRITICAL FINDING YOU MUST NOT GET WRONG
The sibling claimed the fixtures were "unrealistic". **THAT CLAIM WAS WRONG, and the orchestrator verified it against the real registry:**
```
capabilities/chatglm/manifest.json  -> id: chatglm | url: undefined | host: undefined | caps: 8
capabilities/tinycms/manifest.json  -> id: tinycms | url: null     | host: undefined | caps: 1
```
**A url-less package is a REAL, SHIPPED shape in this repo — not a test artefact.** The fixtures were faithfully modelling reality. This matters because it means the refusal is a genuine behaviour change affecting real registry content, not just tests. **You are fixing the FIXTURES only. You are NOT reverting the refusal, and you are NOT editing `capabilities/*/manifest.json` — those are the operator's real registry data and inventing a `url` for them would be FABRICATION.**

## REGISTRATION GATE — YOUR VERY FIRST ACTION, BEFORE ANYTHING ELSE
Append a line to `/home/me/Documents/projects/ui2api/.brain/agent-registry.md` with: agent id, LEVEL (L1), rung (EXECUTE), parent (L0), artifact (`test/hub-runtime.test.ts`), start time, and the timestamp of that first action.

## GLOBAL CONSTRAINTS
- EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure, never a silent retry.
- Never fabricate a round trip. An unearned green is a FAILURE. **In particular: do NOT invent a plausible-looking real site url to make a test pass.** These are unit-test fixtures for fake hosts (`demo.test`, `c.test`, `map.test`); using the fixture's own `.test` host under `https://` is correct and honest, because `.test` is the RFC 2606 reserved TLD that by definition resolves nowhere.
- Never touch `/opt/ui2api`, systemd, or the repo's `data/` (the `0700 ui2api:ui2api` credential vault). Production stays at `999632eb`.
- Leave the machine as you found it. Scratch only under `/tmp/codeg-acp/`. These tests use `mkdtempSync` in the OS tmpdir — leave no residue you can avoid, and clean up what you create.
- GIT DISCIPLINE: siblings share ONE worktree. `git add` EXACT paths only, NEVER `git add -A`/`.`. Your ONLY file is `test/hub-runtime.test.ts`. **DO NOT commit** — the orchestrator commits and pushes at fan-in.
- Test files use `node:test`; assertions live inside real top-level `test(...)`/inside `it(...)` bodies, NEVER in a bare `describe` body.
- Never ask a question you can answer by reading, grepping, or running. Decide, then record the decision in your report.

## YOUR STEPS
1. **Read the failures, exactly.** `timeout -k 5 200 npx tsx --test test/hub-runtime.test.ts` and capture the literal output. Confirm it is the 2 url-less-fixture failures and not something else. If it is something else, STOP and REPORT — do not "fix" a different problem.
2. **Read the sibling's new tests first** (`test/hub-origin-truth.test.ts`, 3 tests) so you know precisely what the refusal requires, and read `src/hub/runtime.ts:106-135` for the real resolution order. Note that the sibling also pinned that an **action-map url OUTRANKS the manifest url** — preserve that ordering in your fixtures if they exercise it.
3. **Give each red fixture a declared url in its `store.save(...)` manifest**, matching the fixture's own fake host under `https://` (e.g. `demo.test` -> `url: "https://demo.test"`). Make the fixture realistic, and do NOT weaken or delete any existing assertion in that file. You are fixing the INPUT, not the EXPECTATION. **If any existing assertion in that file turns out to be asserting the old invented-origin behaviour, that is a finding to REPORT — do not silently rewrite it to match.**
4. **Verify.** `timeout -k 5 200 npx tsx --test test/hub-runtime.test.ts test/hub-origin-truth.test.ts test/hub.test.ts test/hub-store-containment.test.ts test/registry-contract-hub-truth.test.ts test/acp-call-tool.test.ts` → ALL GREEN.
5. **Typecheck both trees.** `timeout -k 5 200 npx tsc --noEmit` and `timeout -k 5 200 npx tsc -p tsconfig.test.json --noEmit` → both clean.
6. **Report the REAL-WORLD impact precisely**, because this is the part that must not be lost: enumerate every `capabilities/*/manifest.json` in the repo that has no `url` (and say how many capabilities each declares), so the orchestrator can disclose that those packages now refuse at hub load. Do not guess the list — derive it by running a command over the tree. Also state whether any of them are referenced by a hub-published store path.

## REPORT BACK (this exact shape)
1. **Literal failures at Step 1**, and confirmation they were the url-less fixtures.
2. **What changed** — file:line and the exact fixture manifest lines you added.
3. **Whether any existing assertion asserted the OLD invented-origin behaviour** (this is the key question — answer yes or no explicitly).
4. **Gate results at Steps 4 and 5** — literal pass counts, literal tsc outcomes.
5. **The derived list of url-less real capability packages** with their capability counts, and whether any flows through a hub-published store.
6. **Decisions you made**, with the why.
Be honest. If a step did not go as specified, say so plainly. A reported deviation is far better than a smooth claim.
