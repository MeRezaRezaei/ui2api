Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. One other agent works in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY `test/doc-numbers-truth.test.ts`. You may create `test/doc-*.test.ts` and `test/helpers/doc-scan.ts`.
Do NOT touch any `src/**` file, any other existing `test/**` file, any `docs/**` file, `AGENTS.md`, `README.md`, `.brain/`, `package.json`, or any CI config. If a fix needs one of those, REPORT file:line + the exact change.

## CONTEXT — what this repo learned today, because your file is its last remaining ungoverned corner

A wave of gates now parses the docs and the build contract. The findings so far:
- `AGENTS.md`'s `UI2API_*` knob table: 38 of 61 `read at` cites pointed at a line that no longer held their knob, one cited a file containing no such knob, and one knob was read by shipped code with NO doc row. All corrected; the gate now pins the FILE hard, holds the line in range, and measures exactness as a disclosed must-not-regress count.
- Four stale prose numbers across `README.md`/`docs/AUDIT.md`/`docs/STEALTH.md`, including one sentence that contradicted itself in a single clause and a self-contradiction inside one block (line 198 said 106, line 202 said 84).
- The registry was documented as unpublished while having been live since 2026-09-24.
- A `src/`-side fact: the hub publish template declared `ui2api 0.1.0` on a `0.2.0` build.

**Your file is the gap that made several of those possible.** Two specific, both reported by other agents in this same run:

1. **THE FORBIDDEN-SUITE-TOTAL GATE IS AGENTS-ONLY.** `test/doc-numbers-truth.test.ts` calls `findForbidden(AGENTS)` — the mechanism that forbids hand-typed unverifiable suite totals — so the same rot is FREE in `docs/AUDIT.md` and everywhere else, and it did rot: `418/418`, `18/18` and `211` sit in `docs/AUDIT.md` as if current. The reason the rule exists is real and load-bearing: the test files hold 3 and 2 literal `test(`/`it(` calls and generate the rest from `for` loops, so a hand-typed total is unverifiable and a loop that stops early keeps the file green while the number lies. The earlier fix was to REMOVE the number from AGENTS.md rather than refresh it — which is correct, and the reason it must not be refreshed anywhere else either.
2. **A GATE CAN GO VACUOUS WHILE STILL PASSING.** A sibling's newly written pin reported "4/4 entries in use; all entries still live" while one of its allow-list entries was OBSOLETE — because its staleness check was `pathExists`, not "does a document still name this". The entry could never self-clear. That is a class worth pinning mechanically: **an allow-list entry that no longer suppresses anything is not coverage, it is debt with a comment on it.** This repo has just emptied two such allow-lists on purpose.

## YOUR TASK

1. **Extend the forbidden-suite-total rule to every doc surface**, not just AGENTS.md — and do it by DERIVING the file set from disk (`readdirSync` over `docs/*.md` + `README.md` + `AGENTS.md` + anything else that ships markdown), never a hardcoded array. Read `findForbidden` and its callers first and match the existing idiom.
2. **Deal with the numbers already sitting in `docs/AUDIT.md`.** You do NOT own the docs, so REPORT the exact lines. But decide and implement the GATE side: the gate must catch the next one. Consider carefully whether a doc that legitimately needs to cite a HISTORICAL count should be allowed to, and if so how that is distinguished from a current claim — a dated fold record and an undated present-tense claim are different things, and the existing AGENTS.md convention already draws that line ("dated fold-log counts are history, not current totals"). If the gate can honour that convention, it should; if honouring it would make the rule trivially bypassable by writing a date, say so and choose the stricter rule.
3. **Add a mechanical pin for the second defect class above**: an allow-list entry that suppresses nothing must FAIL, naming the entry as obsolete. Scope it so it is honest about what it can check — you can check "does any real violation match this entry", which is the check the sibling got wrong. If a file's allow-list is not exported or not machine-readable, REPORT that rather than inventing a parallel mechanism.
4. **Audit your own file's allow-lists and derived counts** while you are in there, and report anything stale.
5. **PROOF.** For each new rule, perturb a REAL doc file, capture the REAL red output naming the offender, restore, and confirm with `git status --short`. A gate never seen red is a guess. Also prove the anti-vacuity direction: a gate that finds nothing because its derivation returned an empty set must FAIL, not pass — that is the failure mode that made a sibling report "4/4 live" while one entry was dead.

## RULES
- Do NOT weaken or delete any existing assertion. You are EXTENDING coverage; a doc you newly catch is not a regression to be silenced.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Pins inside real top-level `test(...)` — never inside a bare `describe` body (this repo's rule: a pin nobody counts is a pin nobody reads).
- New test files must be reported to me so I can wire them into `scripts["test:unit"]` — I own `package.json`, and a gate no script runs is a gate that does not exist (GOAL 145's failure in this repo).
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages. A shorthand stage once swept four in-flight agents' files into my commit.

## VERIFY — report REAL numbers
- `npx tsx --test --test-timeout=120000 test/doc-numbers-truth.test.ts` → real `tests`/`pass`/`fail`; it is 14/14 today.
- `npm run check:verbatim` and `npm run check:verbatim:goals` → pass.
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- The mutation proofs, with real output, and restoration proof.

## REPORT BACK
- What the forbidden-total rule now covers, and how the file set is derived.
- Your decision on dated-vs-current counts, argued — including whether allowing dated claims makes the rule bypassable.
- The obsolete-allow-list pin: what it checks, its limits, and its mutation proof.
- **Every stale number in files you do not own, with file:line and the exact replacement text** — this is the output I most need.
- Anything stale in your own file.
- Real counts, both tsc results, both verbatim gates.
- Anything that contradicts this brief.
