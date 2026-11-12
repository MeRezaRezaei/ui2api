Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Two other agents work in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own: `src/runtime/session-store.ts` (READ-ONLY unless item 3 proves a fix is needed), and you may create `test/vault-permission-*.test.ts`.
**You own NO production file by default.** If a fix needs `src/**`, REPORT the exact change and stop — do not make it. Do NOT touch any existing `test/**` file, any `.brain/` file, any `docs/**` file, `AGENTS.md`, `README.md`, `package.json`, or any CI config.

## THE FINDING — a credential is sitting on disk world-readable, and production readiness depends on it not being

`.brain/PRODUCTION_READINESS.md` records this in its "Explicitly NOT claimed" section:

> The pre-existing 0644 vault snapshot was deliberately left on disk rather than rewritten by a test. **The operator should rotate that credential.**

A captured session snapshot in `data/` is real login state for a real account. Mode 0644 means **any user on this box can read it**. This is the one item on the readiness list that is not a code defect and not a gate — it is a real credential exposure, and it was deliberately left visible rather than papered over.

**Your job is to establish the full scope of the exposure, mechanically, and to make sure it cannot recur — WITHOUT rewriting the operator's captured sessions.** A test must never modify `data/`; the whole reason this was left is that a test that "fixes" a real credential is worse than the finding.

## YOUR TASK

1. **Measure the whole exposure, not the one file.** Walk `data/` and report: every file and directory with its mode, grouped by class (session snapshots, `session.lock.json`, `accounts.json`, the vault index, anything else), and the count in each. Report which are world-readable, which are group- or user-only, and whether the pattern is consistent or ad-hoc. **State the total plainly — "N of M files under data/ are world-readable" — because a single named file understates a systematic mode problem.**
2. **Determine what mode the code ACTUALLY writes.** Read `src/runtime/session-store.ts` and any writer, and establish the mode a NEW snapshot gets, from the code — not from what is on disk. If the code writes 0600 and only the pre-existing snapshot is 0644, that is a one-file legacy artefact and the finding is narrow. If the code writes 0644, that is a systematic defect in the write seam and the finding is a P1. **This distinction is the whole value of your report, and it must be measured.**
3. **Check the neighbouring class.** The repo has a convention of writing sensitive state with `chmod`-style hardening (the chrome daemon records its state file with a specific mode, and the repo's own docs name a `0600` credential file). Check whether the vault writer does the same thing, and whether the *directories* are as tight as the files. A 0600 file inside a 0755 directory still leaks its name and size to any user.
4. **ADD A GATE that cannot recur, in a file you own**, and read it very carefully:
   - it must **READ ONLY** — it must never chmod, never rewrite, never move anything under `data/`. Assert that property about itself if you can.
   - it must **pass vacuously-but-honestly on a clean CI checkout**, where `data/` does not exist at all, and say so rather than reporting a clean zero as success — the failure mode where a check finds nothing because there was nothing to check.
   - and it must **be able to see the finding today**, not just a future recurrence. If it reports the pre-existing 0644 file as a FAILURE, the suite goes red on a state the operator has not fixed yet, which would block every pipeline — so decide deliberately and say which you chose: a gate that fails now and is expected to go green after rotation, or a gate that reports the exposure as a named, dated finding without blocking. **Argue the choice** — a gate that is permanently red gets skipped, and a gate that cannot go red is not a gate.
5. **Do NOT rotate, chmod, or touch any credential.** That is the operator's action, and doing it from a test would destroy the evidence of the finding.

## RULES
- **Never write to `data/`.** Not a chmod, not a touch, not a fix. Read only.
- Do not weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- New pins inside real top-level `test(...)` — never inside a bare `describe` body.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages.
- Report the new test file's name so I can wire it into `scripts["test:unit"]`.

## VERIFY — report REAL numbers
- The full mode census of `data/`, by class, with the world-readable total.
- The mode the code writes, from the source, with file:line.
- The directory-vs-file tightness finding.
- Your gate: real `tests`/`pass`/`fail`, and the behaviour on a clean checkout with no `data/`.
- `npx tsc --noEmit` and `npm run typecheck` → clean.

## REPORT BACK
- **The exposure census with the plain total.** Lead with this — "one named file" and "N of M files" are very different findings.
- Whether the write seam is sound and this is legacy residue, or the code is systematically writing world-readable state. Measured, with file:line.
- The directory-vs-file finding.
- Your gate's design and the argument for how it behaves given the unfixed finding.
- **What the operator must actually do to close this, stated as steps** — that is the deliverable I need, since the agent may not perform it.
- Real counts, both tsc results.
- Anything that contradicts this brief.

This delegated task was interrupted before completion and is now being resumed. Re-read the original task from the earlier messages in this session, assess what has already been done (partial work may exist on disk), continue from where it stopped, and finish the ORIGINAL task. Do not take on any new work beyond that original scope.
Context on why the run was interrupted / resumed: The run was interrupted (session aborted) just after a key discovery: test/vault-credential-mode.test.ts already exists and is already wired into test:unit, so a new gate must not duplicate it.
