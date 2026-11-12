Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Four other agents are working in this SAME tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY these two files:
  test/session-store.test.ts, test/credential-leak-gate.test.ts
plus any NEW test file whose name begins with `test/host-independence-` that you create.

You must NOT touch any other existing file. `test/**` files owned by others are off limits — if you want a change there, report it instead of making it.

## CONTEXT — the disease you are closing

GitLab CI went red (pipeline 199) because a test asserted verdicts while silently probing the REAL host instead of its injected seam. It passed on the author's desktop machine and failed on a bare CI runner. A repo-wide audit found two more instances of the same shape, both in YOUR files, and one structural gap in how the suite is allowed to touch the machine.

## FINDING 1 — `test/session-store.test.ts` (~lines 171-179): a test that proves nothing while carrying a live browser + network dependency

The test launches a real browser, navigates to **`http://example.com/`** (the ONLY real external host in the entire suite), and then asserts `assert.ok(true)`. The `goto` is `.catch(() => {})`-swallowed, so:
- the assertion is a **tautology** — it cannot fail, so it pins nothing;
- the test carries a live external-network dependency and a real browser launch while asserting nothing about either.

This is the worst kind of dead weight: it costs CI minutes and can only ever be green. **The fix is to delete the tautological assertion and the `example.com` hop, and either assert the guard's ACTUAL effect or remove the test entirely.**

Read the whole test first and establish what it was MEANT to check — the surrounding helpers (there is a loopback `startFixture()` in the file) suggest a guard it was trying to exercise. Then either:
- make it assert the real property, using the loopback fixture origin so no external host is involved; or
- if the property it was reaching for is genuinely covered elsewhere, delete the test and say so with the evidence (name the other test that covers it).

**Do not leave an external URL in the suite.** A unit test that reaches `example.com` is non-deterministic by construction — CI has no business depending on a third party's uptime, and this repo's convention is loopback fixtures (everything else resolves to loopback or `test/fixtures/registry/`).

## FINDING 2 — `test/credential-leak-gate.test.ts` (~line 75): the unit suite shells out to `gh` over the network

The test runs `gh repo view` (network + CLI + auth) from inside `test:unit`. It is correctly fail-safe (lines ~77-79 assert only the safe branch when `gh` is unavailable), so it is not a landmine, but:
- it can burn the full 120 s test timeout on a slow/absent runner;
- its result is non-deterministic across environments.

Fix: gate it behind an explicit opt-in env var, exactly the way `test/install.test.ts:141` already gates its live-registry test. **Read `test/install.test.ts` around line 141 first and copy that idiom exactly** — the pattern already exists in this repo, so do not invent a new one. Wire the new knob into CI if and only if the existing sibling already is; otherwise match the sibling's approach precisely.

## FINDING 3 — the structural gap: there is NO gate stopping a unit test from reading the real machine

This is the highest-value part of your task and the reason it is not just two file edits.

The pipeline-199 bug was possible because nothing forbade a unit test from shelling out to a host-inspection binary (`ldconfig`, `fc-list`, `xdpyinfo`, `getent`, `which`) or from depending on `os.userInfo()` / `os.homedir()` / a relative `data` directory / the real environment. The `RequirementsDeps` interface declares its seams REQUIRED and the code still has `?? default…` fallbacks, and the test fixture simply forgot to inject one — and nothing anywhere said "you must inject every seam".

Build a meta-gate as a NEW file `test/host-independence-gate.test.ts` that mechanically enforces the rule. It should scan `test/*.test.ts` and fail, naming file and line, on:
- a unit test spawning/execing a **host-inspection binary** (`ldconfig`, `fc-list`, `xdpyinfo`, `getent`, `which`, `dpkg`, `apt`, `lsusb`, `xrandr`);
- `os.userInfo()` / `os.homedir()` / `os.hostname()`;
- a relative **`"data"`** used as a `dataDir` (the gitignored operator-vault class — one line kills that whole class mechanically, and it has already cost one red pipeline);
- a non-loopback absolute URL (`http://` / `https://` to a host that is not `127.0.0.1` / `localhost`) — this catches finding 1 mechanically;
- a tautological assertion (`assert.ok(true)` and equivalents) — a gate nobody can fail is not a gate, and this is the same class as this repo's existing rule that every pin must live inside a counted `test()`.

**Design constraints that matter:**
- **It MUST have an explicit ALLOW-LIST with a named reason per entry**, and the allow-list must be visible in the file, because there are legitimate residents: real-browser integration tests (`test/acp.test.ts`, `test/session-store.test.ts`'s browser work, `test/js-primitives.test.ts`, `test/wigolo-engine.test.ts`), `git` invocations (legitimate index queries), and `php`/`gh` calls that are already env-gated. Every allow-list entry needs a one-line reason.
- **It MUST derive the file list from disk** (`readdirSync`), matching the idiom already used in `test/doc-numbers-truth.test.ts:46-52` — never a hardcoded list of test files, or the gate will rot and miss new files exactly when it matters.
- **It MUST be falsifiable, and you must PROVE it by mutation.** A gate you have never seen red is a guess. For each rule: write a scratch file (or temporarily perturb a real one) that trips that ONE rule, capture the real red output naming the offender, then delete/restore. Report all of them. Put a self-test in the file that feeds the predicate synthetic input and asserts it reports the violation — so the gate's own logic is pinned, not just its scan.
- Assertions inside real top-level `test(...)`. NEVER inside a bare `describe` body — this repo's rule is that a pin nobody counts is a pin nobody reads.

**Be careful about false positives.** A gate that fires on legitimate code trains people to ignore it, which is worse than no gate. Read the test corpus before you finalize each rule, run the scan, and every hit you cannot justify must become either a fix in YOUR two files or a reasoned allow-list entry with a named reason.

## RULES
- Do NOT weaken or delete any existing assertion in your two files other than the tautology in finding 1 (which is the explicit subject of that finding).
- Do NOT weaken compiler strictness, add blanket `@ts-ignore`, or edit any tsconfig.
- Never fabricate a result. A test that mocks something must still assert the real contract.
- Do not run the full suite (CI's lane). Do not launch a browser. Do not start any daemon. Do not commit.
- Report before touching anything outside your two files + your new `test/host-independence-gate.test.ts`.

## VERIFY — report REAL numbers, never invent them
- `npx tsx --test --test-timeout=120000 test/session-store.test.ts`, `… test/credential-leak-gate.test.ts`, and `… test/host-independence-gate.test.ts` — real `tests`/`pass`/`fail` for each.
- `npx tsc --noEmit` → must be clean (note: two OTHER agents are concurrently editing other test files, so if you see errors in files you do not own, that is theirs — report but ignore).
- `npm run check:verbatim` → should pass.
- For the new gate: the real red output for EVERY rule, proving each one bites.

## REPORT BACK
- Finding 1: what the test was meant to check, what it actually checked, and what you did (assert the real property vs delete) with the evidence that the property is covered if you deleted it.
- Finding 2: the exact gate you added, and confirmation you matched `test/install.test.ts`'s existing idiom.
- Finding 3: the gate's design, its full allow-list with a named reason per entry, and the mutation proof for each of the five rules.
- Any violation the gate found in files you do NOT own — list them precisely (file:line + rule), so they can be dispatched. This is important output, not an afterthought.
- Real test counts, tsc, verbatim gate.
- Anything that contradicts this brief — say so plainly.
