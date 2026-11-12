Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Two other agents work in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY: `test/session-lock-honesty.test.ts`, `test/session-store.test.ts`, `test/vault-credential-mode.test.ts`, `test/vault-integrity.test.ts`, `test/credential-leak-gate.test.ts`, and you may create `test/vault-*.test.ts`.
Do NOT touch `src/**` (if a fix needs `src/`, REPORT file:line + the exact change and stop), any other `test/**` file, any `docs/**` file, `AGENTS.md`, `README.md`, `.brain/`, `package.json`, or any CI config.

## WHY YOU EXIST — this class has already cost this repo a RED PIPELINE, and one instance is still unfixed

The vault lives in `data/`, which is **gitignored** — so a clean CI checkout has NO vault at all. A test that reads the operator's real vault therefore passes on the author's box and fails in CI. That is not hypothetical: `test/session-lock-honesty.test.ts` asserted against a captured session that exists here and does not exist in CI, and it reddened a pipeline.

A new gate, `test/host-independence-gate.test.ts`, now scans every test for that class — a host binary, real identity, a relative `"data"` vault, a non-loopback URL, a tautology — and it has already emptied its allow-list. **But the one violation it CANNOT see was reported by hand and is still open:**

> `test/session-lock-honesty.test.ts` (~line 275) has a relative path literal `"data/gone.test"` and it was judged a FALSE POSITIVE — a fixture *label* passed to `join(dir, …)`.

That judgement was never verified. And a prior agent's proposal for a rule covering it was measured and reported: a naive "any relative literal reaching a reader" rule fires on **79** hits, 72 of them legitimate `readFileSync("src/…")` reads of COMMITTED source. Narrowed to a relative literal reaching a **gitignored/generated** dir, it is **1 hit** — the one above — and that one may or may not be a false positive. **So the entire class of "a test silently depends on the operator's vault" may still have exactly one unclassified instance, and nobody has settled it.**

## YOUR TASK

1. **Settle the unclassified instance, with evidence.** Read `test/session-lock-honesty.test.ts:275` in context and determine: does that literal ever cause the test to read the real `data/` directory, or is it genuinely only a label consumed by `join(dir, …)`? Prove it — the honest proof is to make the real `data/` directory temporarily invisible (`mv data /tmp/…`, run, `mv` back, confirm restored) and show the test still passes. That is the exact simulation of a clean CI checkout, and it is the only proof that matters here.
2. **Then sweep ALL FIVE files you own for the class**, and for every occurrence report: does it read the real vault (a REAL dependency, fix it) or not (a label, a FALSE POSITIVE, say so)? **A measured list of false positives is a valuable result** — the rule proposal needs it, and a gate that cannot distinguish the two will fire on the harmless ones and get deleted.
3. **Fix the real ones by making the fixture decide**, not the host: a `mkdtempSync` vault the test owns, following the idiom already used in this repo (`test/status-honesty.test.ts`'s `VAULT`, `test/prompt.test.ts:187`, `test/host-independence-gate.test.ts`'s temp dirs). Never a skip, never an allow-list entry.
4. **Write the RULE the prior agent proposed, in a file you own** — and only after (2) tells you the real false-positive count. The rule: a relative path literal reaching `existsSync`/`statSync`/`readFileSync` whose FIRST SEGMENT is a gitignored dir (`data/`, `sites/`, `dist/`). It must:
   - **not** fire on `readFileSync("src/…")` — reading committed source from a test is legitimate and there are 72 of them;
   - tolerate a literal that is only a *component* consumed by `join(dir, …)`, which requires real parsing, not a regex — and if a correct implementation is not achievable without a parser, say so and propose the narrowest honest alternative rather than shipping a rule with a known false-positive rate;
   - be PROVEN red by mutation on a real file, and PROVEN not-firing on a real legitimate case (the anti-vacuity direction: a rule that finds nothing because it understood nothing is worse than no rule).
5. **Audit `test/credential-leak-gate.test.ts`'s live half.** It shells out to `gh`, now opt-in via `UI2API_GH_LIVE=1`. Its ANSI-colour bug is already fixed. Check whether its offline half can pass VACUOUSLY — i.e. whether there is a state where it asserts nothing. If so, that is a real finding.

## RULES
- **Never fabricate a result, and never weaken an assertion to get green.** A test that mocks something must still assert the real contract.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- New/edited pins inside real top-level `test(...)` — never inside a bare `describe` body (this repo's rule: a pin nobody counts is a pin nobody reads).
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages.
- **If you move `data/` for the invisibility proof, you MUST move it back.** Confirm with `ls -d data` and report it. The shared tree has real captured sessions in there.
- New test files must be reported so I can wire them into `scripts["test:unit"]`.

## VERIFY — report REAL numbers
- The invisibility proof: real output, both with and without `data/` present, and confirmation it was restored.
- The classified occurrence list: file:line, real dependency or false positive, with the evidence for each.
- The measured false-positive count of your rule.
- Mutation proofs (rule fires, rule does not fire on the legitimate case) with real red output.
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- Every one of your five files, individually, with real `tests`/`pass`/`fail`.

## REPORT BACK
- **The settled verdict on `session-lock-honesty.test.ts:275`**, with the invisibility proof.
- The classified occurrence list with the false-positive count — this is the output I most need, because it decides whether the rule is shippable.
- Whether you shipped the rule, and if not, why not and what the narrowest honest alternative is.
- The credential-gate vacuity check.
- Real counts, both tsc results, and explicit confirmation `data/` is restored.
- Anything that contradicts this brief.
