You are an **L2 lane** in the ui2api repo at `/home/me/Documents/projects/ui2api`. **ONE narrow job: measure a class precisely, then build a gate ONLY if the measurement says one can be built without false positives.** Do exactly this and nothing else. Do NOT dispatch sub-agents.

## HARD RULES

1. **Every command carries a real timeout**: `timeout -k 5 300 <cmd>`. Exit 124 is a NAMED FAILURE you report.
2. **NEVER `git add -A`, never `git commit`.** `git add <one explicit path>` is allowed.
3. **DO NOT touch `package.json` or `README.md`.**
4. **Never believe a gate until you have watched it go red.**

## THE CLASS — five instances found in one session, four of them by hand

A comment in `src/` asserts a **DERIVATION** — that a value came from a shared owner — and nothing backs it. The instances:

1. `test/chrome-profile-path-truth` cited as a gate → **file absent**.
2. `test/posture-scan-truth` cited as a gate → **file absent**, and the claim described a REAL open hole (a ranked profile dir the scanner never walked).
3. `test/session-injection-fidelity` cited as asserting the replay ran → **file absent**, and the claim was also false: the marker was written and read by nobody.
4. `verification-class.ts:157` claims its no-answer matcher is *"taken from the single template that produces it (`src/prompt/error-redaction.ts`)"* → **it is a literal regex**, and the emitter sentence is separately restated as a string literal in two test files.
5. A `docs/*.md` citation → measured, and a gate was correctly **DECLINED** (all 4 unresolvable citations were `public-repo-paths.txt` exclusion-list entries; 0 true phantoms).

**GOAL 180's gate already makes instances 1-3 impossible** — it fails when `src/` or `scripts/` cites a `test/*.test.ts` that does not exist. **So the ungated remainder is the DERIVATION shape: a comment claiming a value is derived, or derived-from, or taken-from an owner, where the code actually restates it.**

## THE PRECEDENT YOU MUST RESPECT — read it before designing anything

A sibling goal (`docs/decisions.md` **ADR-002**) declined to build a gate over a neighbouring citation class, and the reason is the standard this project holds gates to:

> the only scoping that makes the gate green also makes a real finding invisible.

That lane **built the proposed construction, measured it, found 6 unresolved citations all inside `#` comment lines** (a path-list documents its own entries in comments, so comment-context parsing cannot separate it from a claim), and refused. **Its proposed escape hatch did not exist.** ADR-002 also records the conditions under which it becomes worth building.

**Do not repeat that failure mode in the other direction: do not build a gate that needs a growing allow-list to go green.** A gate whose first act is to be silenced will be silenced again.

## THE JOB, IN THIS ORDER

### 1. MEASURE FIRST — this is most of the job

- Enumerate every comment in `src/` (and `scripts/`) that asserts a derivation or an ownership relationship ("taken from", "derived from", "the single … that produces", "imported from", "one owner", "shared …", "defined in").
- For each, determine by reading the code whether the assertion is **TRUE** (an import/assignment from a shared owner exists) or **FALSE** (a literal restatement).
- Report the counts, and **the full list of FALSE ones** with file:line.

**A `grep` hit is not evidence.** Most comments claiming derivation will be true, and a rule that fires on all of them is the ADR-002 trap wearing different clothes.

### 2. THEN DECIDE

- **If the false-claim population is zero** → **do not build the gate.** Say so, record the condition under which it becomes worth building, and stop. This is a fully accepted result.
- **If it is non-zero** → build a gate that fails when a comment asserts a derivation **and the named owner is not actually imported or referenced by that file.** Prove it by planting a false-claim comment and showing it reds, and by showing the existing true-claim comments stay green. **The true-claim population is your false-positive control** — if the gate reds on those, the construction is wrong.

### 3. WHICHEVER YOU DECIDE

Record the decision in `docs/decisions.md` as ADR-003, with the measurement that drove it.

## FILES YOU OWN

- ONE new test file, only if you build a gate. Report its name.
- `docs/decisions.md` (append ADR-003; do not touch ADR-001/002)

## REPORT BACK (concise — this is what survives)

- the measurement: how many derivation claims, how many true, how many false, and the full false list with file:line
- your verdict: BUILD or DECLINE, and the single reason
- if BUILD: the gate name, pass count, and both mutation directions with numbers
- if DECLINE: the condition under which it becomes worth building
