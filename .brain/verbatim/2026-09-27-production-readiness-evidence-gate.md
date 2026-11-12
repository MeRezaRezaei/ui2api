Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Two other agents work in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY `.brain/PRODUCTION_READINESS.md` and you may create `test/readiness-evidence-truth.test.ts`.
Do NOT touch any other `.brain/` file, any `src/**` file, any existing `test/**` file, any `docs/**` file, `AGENTS.md`, `README.md`, `package.json`, or any CI config. If a fix needs one of those, REPORT file:line + the exact change.

## THE FINDING — a production sign-off is currently being made on numbers that are WRONG, and the gate cannot see it

`.brain/PRODUCTION_READINESS.md` is the file an operator reads to decide whether to ship. It has a criteria table with a `verdict` column and an `evidence` column. The gate, `test/production-readiness-gate.test.ts`, passes 12/12 and recomputes the verdicts — **so condition 1 (all criteria pass) is genuinely MET.** The problem is the EVIDENCE column, which is unverified prose, and it has already rotted at least twice:

- **Criterion 4.1's evidence still says the README count is `(84)`.** The real number is now **125** hermetic test files, and it is derived from `package.json` — so the file cites a machine-derivable number it cannot keep current. `test/doc-numbers-truth.test.ts` passes because it checks README, not this file.
- **Criterion 4.2's evidence asserts the opposite of the world.** It says the advertised registry "does NOT exist (verified: GitHub API -> Not Found)" and that the docs "were degraded to the truth: no registry is published, `--registry` is required". **That is now false.** Measured today: `MeRezaRezaei/ui2api-registry` answers HTTP 200, `private: false`, pushed 2026-09-24, default branch `master`, `index.json` served with 33 entries, and `ui2api install --catalog` works with no `--registry` and no env var. The docs were corrected earlier today; **this readiness file was not**, and it is the file an operator trusts when deciding to ship.
- **Criterion 5.1's evidence is dated but real** (pipeline 238 / 1368 tests). Newer pipelines have run since — check the current one and update honestly, or state that the row records a specific dated run and leave the date, but make clear it is a dated record rather than a live claim.

## YOUR TASK

1. **Re-measure every evidence cell in sections 1-5 and correct the ones that are wrong.** The verdicts are the gate's business; the evidence is yours. For each correction, say what the real value is and the command that produces it. **Do not invent a number and do not leave a stale one** — this file's whole purpose is to be trustworthy, and a wrong number in it is worse than a blank one because a reader cannot tell it is wrong.
2. **Prefer DERIVING over restating wherever the file allows it**, matching the convention the repo has already adopted: a count paired with the command that re-derives it, or a dated measurement labelled as a dated record. A bare number in this file is a number that will rot again.
3. **ADD THE GATE, in a file you own** — because the finding is not the two stale cells, it is that **nothing prevented them.** `test/readiness-evidence-truth.test.ts` must:
   - assert every derivable number in this file is CURRENT, re-derived at run time;
   - assert this file's claims about THE WORLD (a registry existing or not, a pipeline being green, a count) agree with what can be measured — and, where the claim is about a third party that may change, assert the file says HOW to re-derive it rather than asserting the value can never change;
   - **hardcode no direction for anything that legitimately changes.** A pin that hardcodes one world-state is a snapshot, not a contract, and that mistake has been made and fixed twice in this repository already. This file records a live system's readiness, so a pin that demands a permanently-true fact about the outside world would be a pin that forces a lie.
   - include the **anti-vacuity direction**: it must FAIL if the cell list it checks is empty. A gate that finds nothing because it understood nothing reports success — that failure mode has bitten this repo repeatedly today, and this is the file where it would do the most damage.
4. **Check the `operator_ack` line and DO NOT TOUCH IT.** The gate requires it for `READY FOR PRODUCTION`, and it is deliberately the operator's alone to set. Your gate must NOT assert it is set, must NOT set it, and must not be satisfiable by an agent. If your gate would read that field, read it only to prove the gate works either way.

## RULES
- Never state a fact you did not measure or derive.
- Do NOT weaken or delete any existing criterion or verdict. You are correcting EVIDENCE, not lowering a bar.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- New pins inside real top-level `test(...)` — never inside a bare `describe` body.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages. A shorthand stage once swept four in-flight agents' files into my commit.
- Report the new test file's name so I can wire it into `scripts["test:unit"]` — I own `package.json`.

## VERIFY — report REAL numbers
- Every evidence cell you re-measured: old value, new value, and the command.
- Your gate: real `tests`/`pass`/`fail`, plus a mutation red output on a real cell.
- `npx tsx --test --test-timeout=120000 test/production-readiness-gate.test.ts` → must still be 12/12.
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- `npm run check:verbatim` and `npm run check:verbatim:goals` → pass (this file is under `.brain/`, so the corpus gate reads it).

## REPORT BACK
- **Every wrong evidence cell, with old → new and the command.** Lead with this.
- The gate's assertions, and specifically how it avoids hardcoding a direction for anything that legitimately changes.
- The anti-vacuity proof, with real output.
- Confirmation `operator_ack` is untouched and your gate cannot be satisfied by setting it.
- Real counts, both tsc results, both verbatim gates.
- Anything that contradicts this brief.
