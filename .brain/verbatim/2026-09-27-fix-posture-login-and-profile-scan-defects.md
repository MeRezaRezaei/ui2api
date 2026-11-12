Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. No other agents are running.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY: `src/prompt/posture.ts`, `src/cli.ts`, `src/runtime/profile-scan.ts`.
You may create `test/posture-*.test.ts` and `test/cli-login-*.test.ts`.
Do NOT touch `test/posture.test.ts` if it exists (read it, report on it, do not edit), nor any other `test/**` file, nor `AGENTS.md`/`README.md`/`docs/**`, nor `.brain/`, nor `package.json`, or any CI config. If a fix needs one of those, REPORT file:line + the exact change.

## WHY THIS BRIEF EXISTS — three measured lies about TRUST, and a bypass

An audit just measured these in the daemon's own truth-posture endpoints. They are the most dangerous class of defect this repo has, because `GET /health` and `GET /status` are what an operator READS to decide whether the system is safe. A posture report that under-reports is worse than no report.

**LIE 1 — `src/prompt/posture.ts:32` under-reports how much of the filesystem file-upload can read.**
It splits `UI2API_ATTACH_ROOTS` on `/[:,]/`. The gate it is REPORTING ON, `src/runtime/file-attach.ts:230`, splits on `/[:;,]/` — with a **semicolon**. Measured: `"/tmp/a:/tmp/b;/tmp/c,/tmp/d"` ⇒ the gate opens **4** roots, `GET /health` reports **3**. A semicolon-separated config — the obvious way an operator writes a list — makes the posture endpoint under-report the attack surface. Fix: import the gate's own `attachRoots()` instead of re-parsing, so the report and the thing it reports cannot disagree.

**LIE 2 — `src/prompt/posture.ts:49` reports the OPPOSITE of what runs.**
`chromeNoSandbox = env.UI2API_CHROME_NO_SANDBOX !== "0"`, but `src/runtime/browser.ts:377` applies `--no-sandbox` only when `!(usingRealProfile || … === "0")`. On the documented dedicated-owner setup — where a real profile IS in use — `/health` reports *sandbox disabled* while the actual launch has the sandbox **ON**. A TRUST row reporting the opposite of the truth. Decide the honest form: does the endpoint report the *configured* intent or the *effective* outcome? It must be the effective one, and it must be DERIVED from the same predicate the launcher uses, not restated.

**LIE 3 (reported, same file, your call) — a knob name hardcoded in two places.** `posture.ts:13` and `src/prompt/http.ts:534` both hardcode the string `UI2API_PROMPTD_TOKEN`, while the repo exports a name constant that **nothing imports except a test**. That is the "hand-typed where a derivation exists" shape this repo has been closing all day. `src/prompt/http.ts` is NOT yours — fix `posture.ts` to import the constant and REPORT the `http.ts` half with the exact change.

**THE BYPASS — `src/cli.ts:289`, in your ownership.** `doInteractiveLogin` (reached by `analyse --login`) does:
```ts
const { chromium } = await import("playwright");
const opts = buildLaunchOptions({ headless: false });
const browser = await chromium.launch(opts as any);
```
It bypasses `launchBrowser()` — and therefore the managed spawn, the attach preference, the retry ladder and the channel fallback. The repo's bench rule is that EVERY browser launch must go through `launchBrowser()` (`src/runtime/browser.ts`), and a new gate now pins that.

**The bug underneath it, which is the real find:** `buildLaunchOptions` sets `userDataDir` (from `UI2API_USER_DATA_DIR` or a profile ⇒ `channel: "chrome"`), but **`chromium.launch()` has NO `userDataDir` parameter** — Playwright ignores it. So the code comment's claim that the login "happens in THEIR real Chrome and profile so the authenticated session lives in their own data" is **FALSE**: with `UI2API_USER_DATA_DIR` set, this launches a temp-profile browser and the login lands nowhere durable. The `launchPersistentContext` form (`src/runtime/xhost-capture.ts:294`) is the shape that actually works — and that call is a declared, justified exception to the seam for exactly this reason (Playwright's `launch()` cannot take a profile).

Decide: route it through `launchBrowser()` (correct only if the launch genuinely does not need a profile) or convert it to the persistent-context form with a declared exception, and make the code's comment TRUE. **Do not leave a comment claiming behaviour the code does not have.**

**AND ONE MORE, in your ownership — `src/runtime/profile-scan.ts:18-24`.** `CANDIDATE_SUBPATHS` cannot see the provisioned point-of-use profile: `scripts/ops/provision-ui2api-user.sh:25` creates `/home/ui2api/.config/ui2api-chrome` and `src/runtime/chrome-owner.ts:41` ranks it FIRST, but the OS-wide scanner never walks it. It is masked today only because `/home/ui2api/.config/google-chrome` also exists. A prior agent deliberately left this one undecided because it widens a SCAN surface, and that caution is reasonable — so **argue it and decide**: does adding the subpath risk scanning something you must not (a profile full of real credentials?), or is the scan already careful about content and only about paths? If the answer is that it is safe, add it with the reasoning; if not, say what would make it safe.

## RULES
- **A posture report must never be more permissive than reality.** Every one of these must be derived from the same predicate the runtime uses. If you cannot derive it, say so and name the manual risk — do not publish a value you cannot justify.
- Never fabricate a result. A test that mocks a browser must still assert the real contract.
- Do NOT weaken or delete any existing assertion. Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- New pins inside real top-level `test(...)` — never inside a bare `describe` body (this repo's rule: a pin nobody counts is a pin nobody reads).
- **Do not launch a real browser** — every check here is static or uses a fixture seam. Do not run the full suite (CI runs it in the background). Do not commit.
- **Do not use `git add` at all** — the orchestrator stages. A shorthand stage once swept four in-flight agents' files into my commit.
- New test files must be reported so I can wire them into `scripts["test:unit"]` — I own `package.json`.

## VERIFY — report REAL numbers
- Re-measure all three lies yourself before fixing. **If a premise is wrong, say so** — an earlier agent in this run was told a false premise and reporting that was more valuable than the fix.
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- `npm run build` → clean.
- Each new gate: real `tests`/`pass`/`fail`, plus a mutation red output on a real file.
- Every existing test covering your three files, individually, with real counts.
- `npm run check:verbatim` → pass.

## REPORT BACK
- **Each of the three lies: re-measured or refuted, then fixed or argued.** Lead with the measurements.
- The `cli.ts` bypass: routed through the seam, or a persistent-context exception — and the corrected comment.
- The `CANDIDATE_SUBPATHS` decision, argued, including the credential-scanning risk you weighed.
- Every new test file named, for wiring.
- Mutation proofs with real output, and restoration proof.
- All counts, all three build configurations, verbatim gate.
- Anything that contradicts this brief.
