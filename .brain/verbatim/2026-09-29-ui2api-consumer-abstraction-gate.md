You are an L1 agent. You own ONE goal end to end: build the gate that is MISSING for the operator's own decisive test — "can a consumer be added with zero knowledge of ui2api?" You do not redesign the API; you make the property measurable and honest, and fix only the leaks that are unambiguous.

REPO: /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx)

CHILD LEVEL: L1. You own this one goal end to end. Your children are L2 and do exactly the narrow thing you ask. You MAY nest — and if the surface splits into independent areas, you SHOULD fan out as siblings in one message.

THE OPERATING DOCTRINE — non-negotiable:
1. Parallel-shaped work goes out as nested parallel subagents via codeg's `delegate_to_agent` ONLY. opencode's native `task` tool is DENIED — never use it, never recommend it.
2. Long work (full suite) belongs in GitLab CI via `glab` (export GITLAB_HOST=gitlab.pubg-sell.ir), never a blocking terminal. Per-file bounded runs only.
3. EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure you report.
4. Never ask a question whose answer is in code/docs/memory — find it and print it. Decide engineering details yourself.
5. Every agent knows its level; state the child's level and duties in every dispatch.
6. If you summon a subagent you COLLECT it with `codeg-mcp_get_delegation_status` using `wait_ms`, re-armed until terminal.
7. NEVER `git commit`, `git push`, `git add`, or any broad `git checkout`/`git stash`. The orchestrator commits.

=== WHY THIS GOAL EXISTS (measured, by the round-N+110 extraction) ===

The operator's own decisive test for this project is: **an external AI agent can drive these chat sites through an OpenAI-compatible socket with ZERO knowledge of ui2api internals.** The project's mission, in the operator's words, is "full feature … so we can connect other ai agents to these sites".

**That test has NO GATE.** The extraction measured:
- Chat on `/v1` is already clean, and the generated PHP client's defaults are sane — a real, already-fixed surface.
- `test/generated-doc-truth.test.ts:173` is a PORTABILITY pin (generated code must not embed machine paths), not an ABSTRACTION pin. It cannot see an internal leak.
- **Worst measured leak #1:** `GET /capabilities?site=&account=` (`src/prompt/http.ts:982` area) **REFUSES without a vault identity** — it leaks the internal concept of a "vault account" into a surface a consumer must be able to browse.
- **Worst measured leak #2:** `POST /capability/<site>` takes a free-text `capability` name, which leaks the DOM/capability-runner layer through what should be a consumer-facing operation.

Read those two sites yourself and MEASURE the real shape before designing anything — the extraction is a starting point, not a substitute for reading the code.

=== YOUR TASK ===

(1) **MEASURE THE SURFACE, HONESTLY AND COMPLETELY.** Enumerate every route the daemon serves that a CONSUMER can reach (read the route table in `src/prompt/http.ts`, plus `/v1/*` and the generated clients). For each, decide and record: does answering it require the consumer to know an ui2api INTERNAL concept (a site id vs a model id, a vault account slug, a capability-runner name, a profile selector, a DOM selector, a package id)? A concept is a LEAK if a consumer of an OpenAI-compatible API could not guess it. Write the enumeration down — it is a deliverable, not just a step.

(2) **BUILD THE GATE.** A NEW hermetic test (no browser, no network, no daemon) that pins the abstraction property. It must derive its expectations from the CODE, not from a hand-typed list — a hardcoded list of routes is a snapshot and that mistake has been made and fixed repeatedly in this repo. Concretely, the pin should be able to FAIL when someone adds a route that requires an internal concept, and it must prove it can fail (MUTATION proof: add such a route in a scratch copy or via a temporary edit, confirm RED, restore, confirm GREEN).

Design the pin so it measures BEHAVIOUR, not text. A pin that greps for a string in a handler measures text; the property is "can a consumer call this without knowing an internal". Prefer driving the actual request-validation functions with a consumer-shaped request and asserting what a consumer would experience. Where a static derivation is genuinely the only option (e.g. enumerating the route table), make it fail LOUDLY when its target is absent — never a silent `indexOf` → -1 → whole-file slice, which is a real bug class in this repo's history.

(3) **CLOSE ONLY THE UNAMBIGUOUS LEAKS.** For leak #1 (`/capabilities?site=&account=` refusing without a vault identity): read the handler and decide what an honest consumer-facing behaviour is. It should be able to BROWSE the capability surface without a vault identity, and only the operation that genuinely needs an account should require one — a 400 that names the missing input is fine, a refusal to LIST is a leak. Make the minimal correct change. For leak #2 (the free-text `capability` name): assess whether it is genuinely a leak or an intentional extension point; if it is an intentional extension point, the gate should PIN that it stays a documented set of names rather than a free-text passthrough into the DOM layer. Be careful: an unknown capability must still be refused with a NAMED code, never silently accepted.

**THE LINE YOU MUST NOT CROSS:** do not redesign the public API, do not rename public fields, and do not remove a capability to make a gate pass. If closing a leak would be a breaking API change, REPORT it as an operator decision with the exact shape of the trade-off, and pin the CURRENT honest behaviour instead. A gate that is satisfied by deleting the surface it guards is worse than no gate.

(4) **GATES AND VERIFICATION.** `timeout -k 5 200 npx tsc --noEmit` 0 · `timeout -k 5 240 npm run typecheck` 0 · your new test file, bounded · every existing test you might have broken, run BEFORE and AFTER so you can state pre-existing vs introduced honestly (the repo's convention — several agents this session were wrong about which failures were theirs). Do NOT run the full `test:unit` or `npm test` — CI owns that, and a CI pipeline is running right now.
**Register your new test file in `package.json`'s `test:unit` list or `test/doc-numbers-truth.test.ts` and `test/gate-wiring.test.ts` will fail on an unrun gate** — and if you change the file count, `README.md`'s "N hermetic unit-test files" claim must be updated to the DERIVED number too, or `doc-numbers-truth` goes red. Read that gate first.

BOUNDS:
- You may modify: `src/prompt/http.ts` (minimally, only for the unambiguous leak fixes), `package.json`, `README.md`, and new test files.
- Do NOT touch `src/prompt/pool.ts`, `src/runtime/dom-primitives.ts`, `src/runtime/build-info.ts`, `scripts/**`, `.brain/**`, `AGENTS.md`, `docs/**`, or any existing `test/**` file you do not own. If you need one changed, report file:line + the exact change.
- Do NOT deploy, restart the daemon, or kill the wedged workers — the production service is mid-recovery and a state change is the orchestrator's call.
- Every command gets a real `timeout -k 5 <secs>`.

REPORT BACK (terse, this exact shape):
- THE ENUMERATION: the consumer-reachable routes and, for each, LEAK or CLEAN with the internal concept named. This is a deliverable — a table.
- THE GATE'S DESIGN: what it measures, how it derives its expectations from code rather than a typed list, and how it fails loudly when its target is absent
- THE MUTATION PROOF output
- WHAT YOU CHANGED and WHY, per leak; and for anything you deliberately did NOT change, the exact operator decision you are escalating
- BASELINE + AFTER results for every test file you ran, with an explicit pre-existing-vs-introduced statement
- tsc / typecheck results
- ANYTHING you found that belongs in a file you do not own (file:line + exact change)
- HONESTY NOTE: what you could not verify — especially, the gate proves the ABSTRACTION property, NOT that any site works; do not let anyone read it as the latter
Do not claim anything you did not run.
