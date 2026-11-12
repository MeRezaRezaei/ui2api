Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. One other agent works in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY `src/runtime/session-lock.ts` and you may create `test/session-lock-*.test.ts`.
Do NOT touch `src/registry/**`, `src/hub/**`, `src/cli.ts`, `capabilities/**`, any existing `test/**` file (including `test/session-lock-honesty.test.ts` and `test/vault-path-independence-gate.test.ts` — read them, do not edit them), any `docs/**` file, `AGENTS.md`, `README.md`, `.brain/`, `package.json`, or any CI config. If a fix needs one of those, REPORT file:line + the exact change.

## THE FINDING, and why it is the last one of its kind

`data/` is gitignored, so a clean CI checkout has NO vault — and a test or a code path that reads the operator's real vault therefore passes here and fails in CI. That class has already cost this repo a red pipeline.

A previous agent built `test/vault-path-independence-gate.test.ts`, which scans `test/**` for the class and found **31 occurrences, all false positives, 0 real dependencies**. It then disclosed the thing its own rule could NOT see, and that is your job:

> The unclassified *dependency* is a different shape — `verifyCapabilitySessionLocks()` resolves lock-declared relative paths against the REPO ROOT, so it does read the operator's vault. It is not a false positive (its verdict was proven identical with `data/` moved out) and it is not the reported line. **A gate that only looked for literals would have left it invisible.**

The agent could not pin it because it needs an owner for `src/runtime/session-lock.ts`. That is you.

## YOUR TASK

1. **Establish the truth first, with measurements.** Read `src/runtime/session-lock.ts` and find every place a path is resolved against a base directory. For each: can a lock file's DECLARED path make it read outside the vault it is supposed to describe? Note the existing guard at roughly line 198 that the previous agent mentioned — read it, and determine whether it covers this or only one shape of escape (`../`). **Then MEASURE**: drive the real function with a lock declaring an escaping path and show what it does.
2. **Decide the correct behaviour and implement it.** The options are not symmetric: a lock file is DATA, and a data file should never be able to name a location outside the tree that is being validated. Pin the resolution so a declared path is confined, and refuse a named verdict when it is not — the repo's convention is a refusal that NAMES its cause, never a silent skip and never a blind trust.
3. **Be careful about what you are NOT allowed to break.** The function is called from `test/session-lock-honesty.test.ts` in two places, and that file is NOT yours. Its verdict was proven IDENTICAL with `data/` absent, which means whatever you do must not change a verdict the repo currently relies on. Verify against it by running it (read-only) before and after.
4. **Pin it.** Inside a real top-level `test(...)` — never inside a bare `describe` body. The pin must assert that a lock declaring an escaping path is REFUSED BY NAME, and it must be proven RED by mutation (temporarily restore the old permissive resolution, show it goes green-where-it-should-be-red, restore). Also include the ANTI-VACUITY direction: the pin must fail if the corpus it validates is empty, because a gate that validates nothing reports success — a failure mode that has now bitten this repo twice today.
5. **Consider whether the escaping-declaration case belongs in the existing gate's allow-list** — it may need a liveness probe if it is an exemption. Report rather than assuming; you do not own that file.

## RULES
- **A refusal must NAME its cause.** Never a silent skip, never a blind trust of data, never a weakened assertion to get green.
- Never fabricate a verdict. A check that cannot run must report `not-ready`/`on-hold` with a reason, not pass.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not start any daemon. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages.
- New test files must be reported so I can wire them into `scripts["test:unit"]` — I own `package.json`.

## VERIFY — report REAL numbers
- The resolution-path inventory with the escape measurement.
- Your gate: real `tests`/`pass`/`fail`, plus the mutation red output and the anti-vacuity proof.
- `test/session-lock-honesty.test.ts` before and after, with real counts — it must be unchanged.
- `npx tsc --noEmit`, `npm run typecheck`, `npm run build` → all clean.
- `npm run check:verbatim` and `npm run check:verbatim:goals` → pass.

## REPORT BACK
- The measured truth: what a lock file can make the code read, and where.
- Your decision and the diff.
- The gate's assertions and both proofs (mutation + anti-vacuity).
- Confirmation `test/session-lock-honesty.test.ts` is unchanged and green.
- Whether the existing gate needs an allow-list entry, reported not made.
- All counts, all three build configurations, both verbatim gates.
- Anything that contradicts this brief.
