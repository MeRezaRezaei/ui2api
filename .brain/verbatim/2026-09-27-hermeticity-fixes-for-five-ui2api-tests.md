Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Four other agents are working in this tree concurrently.

## RESIDUE YOU INHERIT — read this first, it saves you starting over
A previous agent worked your exact task and was interrupted. It left PARTIAL work that has since been committed, and I (the orchestrator) verified it myself:
- `test/profile-scan.test.ts` 7/7 green, `test/pool-deadline.test.ts` 9/9, `test/account-exact-resolution-cli.test.ts` 8/8 — verified BOTH normally AND with the `data/` directory physically moved out of the tree (a clean CI checkout has none, since `data/` is gitignored). All green in both worlds.
- So treat those three as a STARTING POINT, not as finished. Read the diff (`git log -p -1 -- test/profile-scan.test.ts` etc.) to see what was already done, verify it is actually correct rather than merely green, and COMPLETE the remaining items.
- `test/status-honesty.test.ts` and `test/registry-doc-truth.test.ts` are UNTOUCHED — all your work.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY these five files:
  test/profile-scan.test.ts, test/pool-deadline.test.ts, test/status-honesty.test.ts,
  test/registry-doc-truth.test.ts, test/account-exact-resolution-cli.test.ts
Do NOT touch anything else. `test/host-independence-gate.test.ts` is NOT yours — if a fix needs a change there, report it and I will do the allow-list surgery.

## WHY YOU EXIST
A new gate, `test/host-independence-gate.test.ts`, makes a class of defect mechanical: it scans `test/*.test.ts` and fails on a host-inspection binary (`ldconfig`, `fc-list`, `xdpyinfo`, `getent`, `which`…), real identity (`os.userInfo()`/`os.homedir()`/`os.hostname()`), a relative `"data"` used as a `dataDir`, a non-loopback URL, and a tautological assertion. Each rule is allow-listed per (file, rule, code-snippet) with a named reason.

**It works, and it immediately named 7 violations in files it did not own. Those 7 are yours.** They sit in the allow-list, i.e. tolerated. Your job is to FIX them so they can be REMOVED — not to justify them.

The class has already cost a red pipeline: `test/session-lock-honesty.test.ts` once asserted against the operator's captured vault, which lives in `data/` — gitignored, therefore ABSENT from a clean CI checkout — so it passed on the author's box and failed in CI. In this repo "inert" means "inert only because of what happens to be true downstream", never "safe".

## THE SEVEN
1. `test/profile-scan.test.ts` — `os.userInfo().username`. **Worse than cosmetic: `os.userInfo()` THROWS where the uid has no passwd entry** (bare containers, some CI images), so it is a latent CI landmine. Compare against something the test controls instead.
2. `test/pool-deadline.test.ts` — relative `dataDir: "data"`, inert only because `profiles: []`.
3. `test/status-honesty.test.ts` — same shape, a factory plus one construction (two sites).
4. `test/registry-doc-truth.test.ts` — a live `fetch("https://api.github.com/…")` inside `test:unit`. A unit test must not depend on a third party's uptime. If a network call is genuinely required, make it opt-in behind an env knob following the repo's existing idiom: `test/install.test.ts:141` gates its live-registry test on `UI2API_REGISTRY_LIVE=1`, and CI sets that knob.
5. `test/account-exact-resolution-cli.test.ts` — TWO tautologies: `assert.ok(true, "skipped…")` and `assert.equal(before, before, …)`. Neither can fail. Work out what each was meant to assert and assert that.

## THE ONE NO RULE CAN SEE — the most important item
`test/account-exact-resolution-cli.test.ts` hard-codes a **relative** path literal `"data/sessions/gemini.google.com/osbulk/capabilities.json"` and then `existsSync`/`statSync`es it — a relative read of the operator's REAL vault inside `test:unit`. The gate's rule is deliberately narrow (`dataDir: "data"`) because broadening it to any `"data/…"` literal would fire on ~20 legitimate `join(dir, "data/…")` fixture paths, so this one is invisible. The previous agent appears to have addressed it — VERIFY that it is genuinely hermetic and that the test still proves the behaviour it claims, rather than passing because the file happens to be absent.

## ALSO, IF CLEAN
Propose (do not add) a rule for "a RELATIVE path literal reaching `existsSync`/`statSync`/`readFileSync`". Report the exact pattern and the false-positive count you measured — a rule firing on 20 legitimate lines trains people to ignore the gate, which is worse than no gate.

## RULES
- Fix the code, then REPORT the allow-list entries to delete (keyed by code snippet — give me each file's replacement snippet verbatim). Do NOT edit the gate.
- Do NOT weaken an assertion, add a `skip`, or relax anything.
- Do NOT weaken compiler strictness, add `@ts-ignore`, or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- New/edited pins inside real top-level `test(...)` — never inside a bare `describe` body.
- Never fabricate a result. This project drives a real browser through a real session; its core red line is no fabricated traffic or answers.
- Do not run the full suite (CI runs it in the background now). Do not launch a browser. Do not start any daemon. Do not commit.

## VERIFY — report REAL numbers
- Each of your five files individually, real `tests`/`pass`/`fail`.
- **The honest CI simulation, which is the point:** move the real `data/` directory out of the tree, run all five, move it back, and show the real output. Confirm `data/` is restored afterwards.
- `npx tsc --noEmit`, `npm run typecheck`, `npm run check:verbatim` → all clean.
- For each fix, say what read the real machine and why it no longer does.

## REPORT BACK
- What the residue already did versus what you completed, per file.
- Per item: what read the real machine, the fix, the proof.
- The `os.userInfo()` fix — how you compare against something the test controls, and whether the test lost real meaning (it must not).
- Each tautology: what it was meant to assert, what you did.
- Exact allow-list entries to remove, with replacement snippets.
- Your relative-path rule proposal with measured false positives, or an honest "not worth it, here is why".
- Real counts, tsc, typecheck, verbatim, and confirmation `data/` was restored.
