Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. One other agent works in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY `src/runtime/session-lock.ts`. You may create `test/session-lock-source-*.test.ts`.
Do NOT touch `src/registry/**`, `src/hub/**`, `src/cli.ts`, `src/runtime/browser.ts`, `capabilities/**`, any existing `test/**` file (including `test/session-lock-honesty.test.ts` and `test/vault-path-independence-gate.test.ts` — READ them, do not edit them), any `docs/**` file, `AGENTS.md`, `README.md`, `.brain/`, `package.json`, or any CI config. If a fix needs one of those, REPORT file:line + the exact change.

## THE FINDING — the last real instance of a class, and the gate that found it could not see it

`data/` is gitignored, so a **clean CI checkout has NO vault at all**. Any code path or test that reads the operator's real vault therefore passes on the author's machine and fails in CI. That class has already cost this repo a red pipeline.

A gate was just built for it: `test/vault-path-independence-gate.test.ts` scans `test/**` with an AST for a relative path literal reaching a reader, where the literal's first segment is a gitignored directory. It measured **31 occurrences, 0 real dependencies, all false positives** — proven with `strace` (every scratch path resolving under `/tmp/…/ui2api-lock-*/data/…`) and by moving the real `data/` out of the tree and re-running.

**And then it disclosed that its own rule cannot see the one that IS real, because it is a different shape:**

> The unclassified *dependency* is a different shape — `verifyCapabilitySessionLocks()` resolves lock-declared relative paths against the REPO ROOT, so it does read the operator's vault. It is not a false positive (its verdict was proven identical with `data/` moved out) and it is not the reported line. **A gate that only looked for literals would have left it invisible forever.**

The gate could not pin it because it needed an owner for `src/runtime/session-lock.ts`. **That is you.**

## YOUR TASK

1. **Establish the truth with measurements, not by reading.** Inventory every place in `src/runtime/session-lock.ts` that resolves a path against a base directory. For each: **can a lock file's DECLARED path make it read outside the tree it is meant to describe?** There is an existing guard around line 198 — read it and determine precisely what shape of escape it covers (`../` only? absolute? a symlink? an encoded form?). Then **MEASURE**: drive the real function with a lock file declaring an escaping path and show what it actually does. Report the measured result, not the intended one.
2. **Decide the correct behaviour and implement it.** The asymmetry to respect: **a lock file is DATA, and data must never be able to name a location outside the tree being validated.** Pin the resolution so a declared path is confined, and when it is not, refuse **with a named cause** — the repo's convention is a refusal that names why, never a silent skip and never a blind trust of data. Match the existing refusal shape in that file.
3. **Do not break what the repo currently relies on.** `verifyCapabilitySessionLocks()` is called bare from `test/session-lock-honesty.test.ts` in two places, and that file is NOT yours. Its verdict was proven IDENTICAL with `data/` absent, so **whatever you change must not move a verdict that file depends on.** Run it read-only BEFORE and AFTER and report both counts.
4. **Pin it**, inside a real top-level `test(...)` — never inside a bare `describe` body (this repo's rule: a pin nobody counts is a pin nobody reads). The pin must assert a lock declaring an escaping path is REFUSED BY NAME. Prove it RED by mutation — temporarily restore the permissive resolution, show the pin goes red, restore — and include the **ANTI-VACUITY direction**: the pin must FAIL if the corpus it validates is empty, because a gate that validates nothing reports success. That failure mode has now bitten this repo twice today (a scanner reading the wrong directory, and a gate that lost its own target on a clean checkout).
5. **Report, do not make, any allow-list change** the existing gate might need — an exemption for the escaping-declaration case may need a liveness probe. You do not own that file.

## RULES
- **A refusal must NAME its cause.** Never a silent skip, never blind trust of data, never a weakened assertion to get green.
- Never fabricate a verdict. A check that cannot run must report `not-ready`/`on-hold` with a reason, never pass.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not start any daemon. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages.
- New test files must be reported so I can wire them into `scripts["test:unit"]` — I own `package.json`, and a gate no script runs is a gate that does not exist.

## VERIFY — report REAL numbers
- The resolution-path inventory with the escape measurement.
- Your gate: real `tests`/`pass`/`fail`, plus the mutation red output AND the anti-vacuity proof.
- `test/session-lock-honesty.test.ts` before and after, real counts, unchanged.
- `npx tsc --noEmit`, `npm run typecheck`, `npm run build` → all clean.
- `npm run check:verbatim` and `npm run check:verbatim:goals` → pass.

## REPORT BACK
- The measured truth: what a lock file can make the code read, and where. Lead with this.
- Your decision and the diff.
- The gate's assertions and both proofs.
- Confirmation `test/session-lock-honesty.test.ts` is unchanged and green.
- Any allow-list change needed in the existing gate, reported not made.
- All counts, all three build configurations, both verbatim gates.
- Anything that contradicts this brief.
