You are child level **L2**. You own ONE artifact: extending `/home/me/Documents/projects/ui2api/test/knob-effect-truth.test.ts` with the **TRUST** and **DORMANT** category assertions — the two categories a previous agent deliberately left open.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`test/knob-effect-truth.test.ts`), start time, and that first action's timestamp.

## The existing gate you are extending
`test/knob-effect-truth.test.ts` — 14 tests, all passing, added in the last commit. It closes three categories:
- **A1 DOCUMENTATION COVERAGE** — every knob READ from the environment (four read shapes) has an `AGENTS.md` row; the two-way difference is disclosed and bounded.
- **A2 NAME-CONSTANT** — every `export const X_ENV` has its `process.env[X_ENV]` read-back (resolves a shape a literal grep is blind to).
- **A3 INERT STAYS INERT** — a known-inert provision local must still be used only to print.

**READ THE WHOLE FILE FIRST.** Reuse its `DOC_ROWS` machinery, its comment-stripping, its derivation approach, and its test-naming style. Its own note says these two remaining categories are "one-line extensions of the existing `DOC_ROWS` machinery", and that `documentedButNeverRead = 3` is the DORMANT seed. Verify that claim yourself before relying on it.

## MANDATORY WRITE DISCIPLINE
**Two predecessors died on closely-related tasks by building everything in context before writing.** So: keep the file passing on disk at every step. Make ONE addition, run the file, confirm still green, then the next. Never hold more than one assertion in context before writing it. A partial-but-green gate on disk beats a complete design in your head.

## The two categories

**A4 — TRUST STAYS MARKED.** `AGENTS.md`'s knob table marks certain rows **TRUST**: knobs that weaken the daemon's trust posture (attaching to a running Chrome, reusing a real profile, running without a sandbox, allowing a non-loopback wigolo base, a wider hub bind, and so on). Assert that **every row currently carrying the TRUST marker still carries it**, and that **the marker is not silently dropped** — because the moment it is, a reader has no signal that a knob weakens posture.

I measured the current set for you (verify, do not trust): **12 rows** carry TRUST —
`UI2API_ATTACH_MAX_BYTES`, `UI2API_ATTACH_PORT`, `UI2API_ATTACH_ROOTS`, `UI2API_CHROME_NO_SANDBOX`, `UI2API_HUB_BIND`, `UI2API_INFRA_ADDRESSES`, `UI2API_SINGLE_PROCESS`, `UI2API_TOKEN`, `UI2API_TRUST`, `UI2API_USER_DATA_DIR`, `UI2API_WIGOLO_ALLOW_REMOTE`, `UI2API_WIGOLO_ALLOW_REMOTE_TOKEN`.
**Derive this set at run time; do not hardcode 12 or any name.** If the count moves, the gate should still be correct.

Design note: the interesting failure this catches is a **TRUST row that stops being read**. A knob that weakens posture and is then removed from the code leaves a documented, marked, unbacked TRUST row — the reader still sees a warning about a knob that cannot fire. So A4 should assert BOTH directions where it can: the marker survives, **and** a TRUST-marked knob that is documented as posture-weakening is actually read somewhere (or declares, like the INERT ones do, why not). Be careful: `UI2API_TOKEN` and `UI2API_TRUST` are read exactly ONCE each in `src/` — verify whether that read is CONSUMED (feeds a behavior) or merely emitted into generated output, because that distinction is exactly what A3 exists to catch, applied to TRUST rows.

**A5 — DORMANT STAYS DECLARED.** A knob that is documented, read NOWHERE, and honestly labelled (`UI2API_AI_PROFILE`'s row says "nothing reads it"; `UI2API_VERSION` says "NOT AN ENV KNOB"; `UI2API_WIGOLO_` says "family prefix"). Assert that **every such row keeps its honesty marker**, and that the disclosed count stays **bounded and disclosed** the way A1.3 already does — so the set cannot rot into "nobody checks it", and cannot grow silently either.
**A knob that becomes genuinely dead must be DOCUMENTED as dead, not quietly left looking configurable.** That is the whole value of this assertion.

## Rules
- Fix ONLY `test/knob-effect-truth.test.ts`. Do NOT edit `AGENTS.md`, `src/**`, `scripts/**`, or any other test. If you find a TRUST row that should not be TRUST, or a knob that should be declared dead and is not, **report it** — do not fix it.
- **Do NOT `git add`, commit, or push.**
- Assert inside real top-level `test(...)` calls, never a bare `describe` body (`test/assertions-are-counted.test.ts` enforces this).
- **A gate that misfires gets skipped, and a skipped gate is worse than none.** Every assertion must be mutation-proven — break the thing it protects in a scratch copy under `/tmp/codeg-acp/` and show the failure. Narrow a check rather than delete it; house precedent `test/ci-contract-knob-cites.test.ts`.
- Derive everything from the repo at run time.
- Every command carries `timeout -k 5 <secs>`.

## Verify before reporting
1. `timeout -k 5 200 npx tsx --test test/knob-effect-truth.test.ts` — ALL pass; report the new total count.
2. **Mutation proof per new assertion**, real failure output: drop a TRUST marker from an `AGENTS.md` row copy → A4 fails; add an undocumented-as-dead knob row → A5 fails; make a TRUST-marked knob's single read disappear → the read-side A4 assertion fails.
3. **False-positive check**: silent on the whole current repo. Report how many rows/knobs it examined.
4. `timeout -k 5 200 npx tsx --test test/ci-contract-knob-cites.test.ts` · `test/env-knob-truth.test.ts` · `test/doc-numbers-truth.test.ts` · `test/skills-truth.test.ts` · `test/assertions-are-counted.test.ts` · `test/gate-wiring.test.ts` — all pass, real counts.
5. `timeout -k 5 200 npx tsc --noEmit` and `-p tsconfig.test.json` — clean.
6. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` and `check:verbatim:goals 2>&1 | tail -1` — OK.

## Return
Terse and structured:
1. The new total test count, and each new assertion in one line.
2. The derived TRUST set (count + names) and the DORMANT set (count + names + the honesty phrase each uses).
3. Whether `UI2API_TOKEN` / `UI2API_TRUST`'s single reads are CONSUMED or merely emitted — with the trace. This is a real question, not a formality.
4. Your mutation proof per assertion, with real failure output.
5. Every miscategorization or missing honesty marker found (reported, not fixed).
6. Each verification output.

**Do not end mid-sentence.** If you run short, report what you finished first and what you did not.
