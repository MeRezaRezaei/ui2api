Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Four other agents are working in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY these five files and must not touch any other:
  test/profile-scan.test.ts, test/pool-deadline.test.ts, test/status-honesty.test.ts,
  test/registry-doc-truth.test.ts, test/account-exact-resolution-cli.test.ts
Do NOT touch anything else. `test/host-independence-gate.test.ts` is NOT yours — if a fix requires changing it, report instead and I will do the allow-list surgery.

## WHY YOU EXIST

A new gate, `test/host-independence-gate.test.ts`, was just written to make a whole class of defect mechanical. It scans `test/*.test.ts` and fails on: a host-inspection binary (`ldconfig`, `fc-list`, `xdpyinfo`, `getent`, `which`, …), real identity (`os.userInfo()` / `os.homedir()` / `os.hostname()`), a relative `"data"` used as a `dataDir`, a non-loopback URL, and a tautological assertion. Each rule is allow-listed per (file, rule, code-snippet) with a named reason.

**It works, and it immediately named 7 violations in files it did not own. Those 7 are yours.** They currently sit in the allow-list, i.e. tolerated. Your job is to FIX them so they can be REMOVED from the allow-list — not to justify them.

The class behind them has already cost this project a red pipeline. `test/session-lock-honesty.test.ts` once asserted against the operator's captured vault, which lives in `data/` — **gitignored, therefore absent from a clean CI checkout** — so it passed on the author's box and failed in CI. In this repo "inert" means "inert only because of what happens to be true downstream", never "safe".

## THE SEVEN

1. `test/profile-scan.test.ts` — `os.userInfo().username` (~line 248). This one is worse than cosmetic: **`os.userInfo()` THROWS where the uid has no passwd entry** (bare containers, some CI images), so it is a latent CI landmine. Find a way to compare against something the test controls.
2. `test/pool-deadline.test.ts` (~line 67) — relative `dataDir: "data"`, currently inert only because `profiles: []`.
3. `test/status-honesty.test.ts` (~lines 49 and 258) — same shape: a factory plus one construction.
4. `test/registry-doc-truth.test.ts` (~line 236) — a live `fetch("https://api.github.com/…")` inside `test:unit`. A unit test must not depend on a third party's uptime. If a network call is genuinely required, make it opt-in behind an env knob following the repo's existing idiom: `test/install.test.ts:141` gates its live-registry test on `UI2API_REGISTRY_LIVE=1`, and CI sets that knob.
5. `test/account-exact-resolution-cli.test.ts` — TWO tautologies at ~lines 100 and 104: `assert.ok(true, "skipped…")` and `assert.equal(before, before, …)`. Neither can fail. Work out what each was meant to assert and assert that.

## PLUS THE ONE NO RULE CAN SEE — the most important item here

`test/account-exact-resolution-cli.test.ts` (~line 96) hard-codes a **relative** path literal:

```
const p = "data/sessions/gemini.google.com/osbulk/capabilities.json";
```
and then `existsSync(p)` / `statSync(p).mtimeMs` — a relative read of the operator's REAL vault inside `test:unit`. The gate's relative-vault rule is deliberately narrow (`dataDir: "data"`) because broadening it to any `"data/…"` literal would fire on ~20 legitimate `join(dir, "data/…")` fixture paths. So this one is invisible to the gate, which is exactly why you are being told.

Read the WHOLE test before changing anything. It appears to test that an account's stored capabilities file is honoured, probably by stamping its mtime and asserting a freshness or behaviour change. Choose the honest hermetic form: a temp vault with a real file in it, so the test proves the BEHAVIOUR rather than accidentally depending on whether the operator happens to have captured an `osbulk` account.

## ALSO, IF IT IS CLEAN

Consider whether a rule is warranted for "a RELATIVE path literal reaching `existsSync`/`statSync`/`readFileSync`". **Do not add the rule yourself** — the gate is not your file. Instead report the exact pattern and the false-positive count you measured; a rule that fires on 20 legitimate lines trains people to ignore the gate, which is worse than no gate. I will wire it.

## RULES
- Fix the code, then report the allow-list entries to delete. Do NOT edit `test/host-independence-gate.test.ts`. Entries are keyed by CODE SNIPPET, so report each file's replacement snippet verbatim.
- Do NOT weaken an assertion, add a `skip`, or relax the gate.
- Do NOT weaken compiler strictness, add `@ts-ignore`, or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- New/edited pins inside real top-level `test(...)` — never inside a bare `describe` body.
- Never fabricate a result. This project drives a real browser through a real session; its core red line is no fabricated traffic or answers.
- Do not run the full suite (CI's lane, and it runs in the background now). Do not launch a browser. Do not start any daemon. Do not commit.

## VERIFY — report REAL numbers, never invent them
- Each of your five files individually, reporting real `tests`/`pass`/`fail`.
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- `npm run check:verbatim` → pass.
- **THE POINT:** for each fix, prove the test no longer reads the real machine. The honest simulation of a clean CI checkout is to make the real `data/` directory temporarily invisible (e.g. `mv data /tmp/…`, run, `mv` back) and show the tests still pass. That is the mutation that matters here. Capture the real output, and confirm you restored `data/`.
- Report the allow-list entries to delete, verbatim, with replacement snippets.

## REPORT BACK
- Per item: what read the real machine, the fix, and the proof (ideally the "vault hidden" simulation).
- The `os.userInfo()` fix specifically — how you compare against something the test controls, and whether the test lost real meaning by doing so (it must not).
- Each tautology: what it was meant to assert and what you did.
- The exact allow-list entries to remove, with replacement snippets.
- Your relative-path rule proposal with the measured false-positive count, or an honest "not worth it, here is why".
- Real test counts, tsc, typecheck, verbatim gates.
