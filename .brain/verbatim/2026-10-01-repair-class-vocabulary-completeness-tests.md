You are an L3 lane. ONE job: repair the class-vocabulary COMPLETENESS gate in an existing test file so it is DERIVED from the code and can actually go RED. You may NOT widen scope.

WORKING DIR: /home/me/Documents/projects/ui2api

## THE ONLY FILE YOU MAY EDIT
`test/model-verification-consistent.test.ts`

Do NOT edit any other file. A sibling lane is concurrently editing `capabilities/model-verification.json` — stay out of it.

## GROUND TRUTH (already verified; trust it)
`src/prompt/verification-class.ts` line 38-48 declares, in ONE place:
```
VERIFICATION_CLASSES = ["ANSWERS","SIGN-OUT","WALL-CHALLENGE","COMPOSER-DRIFT",
 "CONTENDED-TIMEOUT","NON-ANSWER-READ","ANSWER-UNREADABLE","UNATTRIBUTED-NO-ANSWER","UNMEASURED"]
```
= exactly 9 classes. `CLASS_PRECONDITIONS` (line 335-373) declares exactly those 9.

## THE DEFECTS YOU MUST FIX (all four are in your file)

**(D1) A TAUTOLOGY disguised as a cross-check.** Lines 410-414:
```ts
assert.deepEqual([...(CLASSES as readonly string[])].sort(), [...VERIFICATION_CLASSES].sort(),
  "non-vacuity: this gate and the implementation disagree on the class set — one of them is reading a stale copy");
```
`CLASSES` is literally `const CLASSES = VERIFICATION_CLASSES;` (line 54) — the same array reference. It compares a value to itself. It CANNOT fail. Its message claims a guarantee it structurally cannot provide. This is the core vacuity defect. DELETE it.

**(D2) A hand-typed vocabulary that omits 3 of 9 and is DEAD CODE.** Lines 60-66:
```ts
const MEASURED_CLASSES: Class[] = ["ANSWERS","SIGN-OUT","CONTENDED-TIMEOUT","WALL-CHALLENGE","COMPOSER-DRIFT"];
```
It omits NON-ANSWER-READ, ANSWER-UNREADABLE and UNATTRIBUTED-NO-ANSWER, and `grep -rn MEASURED_CLASSES` proves it is referenced NOWHERE else — a hand-typed list that reads as coverage, is stale, and enforces nothing. Fix it two ways:
  - make it DERIVED: `const MEASURED_CLASSES: Class[] = VERIFICATION_CLASSES.filter((c) => c !== "UNMEASURED");`
    (its own doc comment says "UNMEASURED is the only class whose whole meaning is 'we do not know'")
  - make it LIVE: use it in `unprovenMeasurements` (line 117) in place of the literal `r.class === "UNMEASURED"` skip.
    NON-WEAKENING REQUIREMENT: this must not excuse an unknown class. Show it by asserting, inside the existing MUTATION test, that a record with `class: "PROBABLY-FINE"` is still reported by `unknownClasses`. (There is already an assertion like this at ~line 591 — keep/extend it, do not remove it.)

**(D3) The non-vacuity tripwire is hand-typed and already stale.** Lines 400-409: a floor `CLASSES.length >= 8` (the real count is 9, so the floor is stale) plus a hand list `for (const added of ["NON-ANSWER-READ","ANSWER-UNREADABLE"])` that omits `UNATTRIBUTED-NO-ANSWER` — i.e. the newest class grew "unaccounted for", exactly what the tripwire exists to prevent. Replace the hand list with derived assertions (see R2/R3 below). Keep a shrink floor, but derive the number honestly and say in a comment that a bare floor cannot catch a GROWTH — that is what R2/R3 are for.

**(D4) Nothing checks the RECORD's own vocabulary or prose at all.** `grep` proves NO test anywhere reads `record.classes`, `record.honestyRule`, `record.classificationRule`, `record.classVocabularyGap` or `record.goal163VocabularyGap`. So the record's human-facing vocabulary map and its prose rules can rot silently — and they HAVE (a sibling lane is fixing that prose right now).

## THE NEW RULES YOU MUST ADD (this is the deliverable)

Add to the `RecordFile` interface: `classes?: unknown; honestyRule?: unknown; classificationRule?: unknown;`

**RULE 12 — the record's vocabulary map is DERIVED from the code, not hand-maintained.**
Assert `Object.keys(record.classes)` deep-equals `[...VERIFICATION_CLASSES].sort()`, AND that every value is a non-empty string. This is a REAL cross-artifact check (JSON record vs TS module are different artifacts), so unlike D1 it can genuinely fail: add a 10th class to the code and this goes RED.

**RULE 13 — the prose that claims to enumerate the vocabulary may not go stale.**
Every class name in `VERIFICATION_CLASSES` must appear VERBATIM as a substring in BOTH:
  - `String(record.honestyRule)` — today a string naming only 5 of the 9 classes
  - `JSON.stringify(record.classificationRule)` — today naming none of them
Use this exact shape so the sibling lane's JSON satisfies it:
```ts
const PROSE_TARGETS: readonly (readonly [string, string])[] = [
  ["honestyRule", String(record.honestyRule ?? "")],
  ["classificationRule", JSON.stringify(record.classificationRule ?? {})],
];
for (const c of VERIFICATION_CLASSES)
  for (const [field, text] of PROSE_TARGETS)
    assert.ok(text.includes(c), `...${c}...${field}...`);
```
The failure message must NAME the missing class AND the field, and say why it matters (a class the prose never describes is a class a reader cannot interpret).

**RULE 13 must be RED RIGHT NOW, and that is CORRECT.** The sibling lane is fixing `capabilities/model-verification.json` in parallel. So when you run the file you will see RULE 12 GREEN and RULE 13 RED naming `NON-ANSWER-READ`, `ANSWER-UNREADABLE`, `UNATTRIBUTED-NO-ANSWER` missing from `honestyRule`. That RED is the deliverable proving the pin has teeth. **Do NOT weaken RULE 13 to make it green. Do NOT edit the JSON.** Report it plainly.

## CONSTRAINTS (binding)
- NEVER run `git add`, `git commit`, `git push`, `git checkout`, `git stash`. Leave work in the tree.
- Do NOT edit: `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `scripts/ci/**`, `package.json`, `README.md`, `src/prompt/verification-class.ts`, `capabilities/model-verification.json`. Report any edit you think is needed instead.
- Do NOT create a new `test/*.test.ts`. Extend this existing file only.
- Do NOT weaken or delete any existing assertion. You are ADDING coverage and removing one tautology (D1) plus one dead hand-typed list (D2). If you believe another existing assertion is wrong, LEAVE IT and report it.
- EVERY command bounded: `timeout -k 5 <secs> <cmd>`, secs sized to the real duration (use 300 for a node --test run, 600 for tsc). Exit 124 is a NAMED FAILURE you must report, never retried in a loop.
- Do NOT print secret material (no `data/`, no cookies, no tokens).
- Match the file's existing comment style: dense, prose, explains WHY, names the failure it kills.

## VERIFICATION YOU MUST RUN AND PASTE REAL OUTPUT FOR
1. `timeout -k 5 600 npx tsc --noEmit`  → must be 0 errors
2. `timeout -k 5 600 npx tsc --noEmit -p tsconfig.test.json` → must be 0 errors
3. `timeout -k 5 300 node --import tsx --test test/model-verification-consistent.test.ts` → paste the real `tests/pass/fail` lines AND the exact RULE 13 failure text.

## ANTI-VACUITY PROOF YOU MUST DO (in-file, permanent)
Inside the existing MUTATION test (or a new top-level `test(...)` in the SAME file), add a permanent proof that the NEW checks are red-able WITHOUT editing the source module. Use a FABRICATED class name so the shipped code is untouched:
- assert that a fabricated record whose `classes` map is missing one real class is caught by RULE 12's predicate (so RULE 12 is not vacuous),
- assert that prose lacking a real class name is caught by RULE 13's predicate (so RULE 13 is not vacuous).
Export RULE 12/RULE 13's predicates as named functions (this file already exports its predicates for exactly this reason) so the proof can call them.

## REPORT BACK
- the exact edits you made (line refs)
- the derived-vs-pinned decision and why
- real output of all three verification commands
- the RULE 13 failure text verbatim
- anything you found that you deliberately did NOT change, and why

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
