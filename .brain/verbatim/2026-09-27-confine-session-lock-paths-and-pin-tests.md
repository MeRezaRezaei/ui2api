Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Another agent works in the same tree.

## YOUR FILES — edit ONLY these
`src/runtime/session-lock.ts`, plus a NEW test file named `test/session-lock-source-truth.test.ts`.
Do NOT edit any other file. In particular do NOT edit `test/session-lock-honesty.test.ts` or `test/vault-path-independence-gate.test.ts` (read them, don't touch them), and do NOT edit `src/registry/**`, `src/hub/**`, `src/cli.ts`, `capabilities/**`, docs, `AGENTS.md`, `README.md`, `.brain/`, `package.json`, or any CI config. If you need a change in one of those, report it in your answer instead of making it.

## THE PROBLEM

The project's session vault lives in `data/`, which is gitignored. A clean CI checkout has no vault at all, so anything that reads the operator's real vault works on this machine and breaks in CI. That has already caused a red pipeline here.

A new gate, `test/vault-path-independence-gate.test.ts`, scans the `test/` directory for that pattern and found 31 occurrences, all false positives (verified two ways: syscall tracing, and physically moving `data/` aside and re-running).

It then reported one thing it could NOT cover:

> The function `verifyCapabilitySessionLocks()` in `src/runtime/session-lock.ts` resolves lock-declared relative paths against the REPO ROOT, so it really does read the operator's vault. Its verdict happens to be identical with `data/` absent, so it is not producing a wrong answer today — but nothing pins that, and a lock file could name a location outside the tree it describes.

The gate could not add a pin for it because that file is not the gate's to change. You own the file where the behaviour lives.

## WHAT TO DO

**Step 1 — measure, do not assume.** Read `src/runtime/session-lock.ts` and find every place it builds a path from something a lock file declares. There is a guard near line 198; work out exactly what it catches. Does it stop `../`? An absolute path? A path that escapes and comes back? Then MEASURE it: build a lock file that declares an escaping path, run the real function, and record what it actually does. Report the measurement, not the intention.

**Step 2 — decide and implement.** The asymmetry to respect: a lock file is untrusted DATA, and untrusted data must not be able to name a location outside the tree being validated. Confine it. When a declared path escapes, refuse it and SAY WHY — this codebase's convention is a refusal that names its cause, never a silent skip and never a bare pass. Use whatever refusal shape the file already has.

**Step 3 — do not move a verdict anything depends on.** `verifyCapabilitySessionLocks()` is called from `test/session-lock-honesty.test.ts` in two places, and that file is not yours. Its result is currently identical whether or not `data/` exists, so your change must keep it that way. Run that file BEFORE your change and AFTER it and report both numbers.

**Step 4 — pin it.** In a real top-level `test(...)`, never inside a bare `describe` body (this repo's rule: a pin nobody counts is a pin nobody reads). Assert that a lock declaring an escaping path is refused by name. Prove it by mutation: briefly restore the old permissive behaviour, show the pin goes red, put it back. Also make the pin fail if the set of locks it examined is EMPTY — a check that validated nothing must not report success.

**Step 5 — report only.** If the existing gate would need an allow-list entry for this case, say so with the exact text. Do not edit that file.

## RULES
- A refusal must name its cause. No silent skips, no blind trust of data, no weakening an assertion to reach green.
- Never fabricate a verdict. A check that cannot run reports not-ready or on-hold with a reason; it never passes.
- Do not change any compiler setting or tsconfig. `npm run typecheck` must stay at 0 errors.
- Do not run the full test suite — CI runs it in the background. Do not launch a browser. Do not start any daemon. Do not commit.
- Do NOT run `git add`. I stage the commits myself; a shorthand `git add` once pulled another agent's in-flight work into my commit.
- Tell me the name of any new test file so I can add it to the test list in `package.json`.

## VERIFY — report real numbers, never invented
- The path-resolution inventory and the escape measurement.
- Your new test file: real tests/pass/fail, plus the mutation red output and the empty-corpus proof.
- `test/session-lock-honesty.test.ts` before and after, with real counts, unchanged.
- `npx tsc --noEmit`, `npm run typecheck`, `npm run build` — all clean.
- `npm run check:verbatim` and `npm run check:verbatim:goals` — both pass.

## REPORT BACK
- What a lock file can make the code read, measured, and where. Lead with this.
- Your decision and the diff.
- What the pin asserts, plus both proofs.
- Confirmation the honesty test is unchanged and green.
- Any allow-list text the existing gate would need.
- All counts, all three build checks, both verbatim gates.
- Anything in this brief that turned out to be wrong — an earlier agent in this run was given a false premise and saying so was worth more than the fix.
