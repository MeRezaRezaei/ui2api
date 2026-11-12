You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: fix a STALE, LYING enumeration and four falsified count sentences. You may nest subagents. A previous measurement lane established the ground truth below — build on it, and re-verify anything you rely on.

## THE GROUND TRUTH (measured, not typed — trust but spot-check)

`src/prompt/verification-class.ts:38-48` defines NINE classes: `ANSWERS`, `SIGN-OUT`, `WALL-CHALLENGE`, `COMPOSER-DRIFT`, `CONTENDED-TIMEOUT`, `NON-ANSWER-READ`, `ANSWER-UNREADABLE`, `UNATTRIBUTED-NO-ANSWER`, `UNMEASURED`. `UNCLASSIFIED` is a refusal token, not a class.

**IMPORTANT: the goals-index phrase "classes 7-9" is a MISNUMBERING.** Positionally 7-9 are `ANSWER-UNREADABLE`, `UNATTRIBUTED-NO-ANSWER`, `UNMEASURED` — but `UNMEASURED` is enumerated everywhere and is NOT a gap. The real gap is the three most recently ADDED classes: `NON-ANSWER-READ`, `ANSWER-UNREADABLE`, `UNATTRIBUTED-NO-ANSWER`.

## YOUR SCOPE — four files, and NOTHING ELSE

**Do NOT touch `test/model-verification-consistent.test.ts`** — another lane is writing RULE 12 into it right now, and that is a write-write collision. Do not touch `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `scripts/ci/**`, `package.json`, `README.md`. Do not add a new `test/*.test.ts` (I will register it if you need one — report the exact `package.json` line and I will apply it).

### 1. `src/prompt/registry.ts:590` — `MODEL_ANSWER_CLASSES` (HIGHEST priority)

A hand-typed `["ANSWERS","SIGN-OUT","CONTENDED-TIMEOUT","UNMEASURED"]` under a comment reading "the closed class vocabulary this reader can interpret". The measurement found: `grep -n "verification-class" src/prompt/registry.ts` returns **exit 1 — there is no import**, so the list cannot drift-detect; and `MODEL_ANSWER_CLASSES` has **zero consumers repo-wide** (only its own declaration and its type alias), while `withheldReason()` at `:642-653` hard-switches on 3 classes with a `default:` arm.

So: a comment asserts authority over a closed vocabulary, the list is a hand-typed subset of a 9-class set, and nothing consumes or validates it. A future reader would inherit a 4-class belief in a 9-class world.

**Fix it one of two honest ways, and justify which:**
- (a) DERIVE it from `VERIFICATION_CLASSES` so it cannot rot, if you can determine which classes the reader genuinely can and cannot interpret — and if you cannot determine that, say so rather than guessing;
- (b) if the 4-name subset is genuinely deliberate, RENAME it so it says what it actually is (it is not "the closed class vocabulary") and record in a comment WHY those members are the interpretable ones.
Do not leave a list whose comment overstates what it is.

### 2. `capabilities/model-verification.json` — four FALSIFIED count sentences

Each is a number contradicted by a measured value. Correct them to the truth and, where the JSON has a field for it, prefer a DERIVED statement over a hand-typed count so the next addition cannot rot them again:
- `classVocabularyGap.howItWasClosed…ByGOAL158` — "The set gained **two** members". The set gained **five** since the original four.
- `classVocabularyGap.noAnswerersPromoted` — "The ANSWERS set is unchanged at 4: duckduckgo, gemini, v0, venice." Measured: **2** (duckduckgo, gemini). v0 and venice were both demoted.
- `falsifiedByThisSweep[5]` — "The class set is now **six** members". It is nine.
- `falsifiedByThisSweep[3]` — "plus 7 rows the closed vocabulary cannot express". They ARE expressible now, and are expressed.

**Re-derive each number from the data before writing it.** If a number does not reproduce, report it rather than writing the value the brief gave you.

### 3. `docs/AGENT_INTEGRATION.md:55-64` — a POSSIBLE FOURTH SOURCE OF TRUTH

It lists **seven** classes including `WALL-CHALLENGE`/`COMPOSER-DRIFT`/`NO-RECORD`, matching neither the code's 9 nor `registry.ts`'s 4. Critically: **`NO-RECORD` does not exist in the code at all.** Determine whether this doc is stale, whether `NO-RECORD` was removed on purpose, or whether it is a doc-only invention — and report which. Fix the doc to match reality, and if you cannot determine `NO-RECORD`'s provenance, say so explicitly instead of guessing.

### 4. `honestyRule` / `classificationRule` prose (LOWEST value — do this last, and only if time allows)

Both omit classes but every sentence in them remains TRUE — they are general invariants, not enumerations, so this is incompleteness rather than falsity. Adding class names by hand will rot the same way. Only change these if you can make the enumeration DERIVED; otherwise leave them and report the judgement, because documentation churn that does not prevent rot is not worth the diff.

## WHAT "DONE" MEANS

- Every falsified count sentence now states a number you re-derived, or is replaced by a derived statement.
- `MODEL_ANSWER_CLASSES` no longer claims authority it does not have.
- The `NO-RECORD` question is answered or explicitly reported as unanswered.
- `npx tsc --noEmit` AND `npx tsc --noEmit -p tsconfig.test.json` both clean.
- **If the record JSON has a validation gate, it must still pass** — find it and run it. Four of these files are covered by `test/model-verification-consistent.test.ts`, which you may RUN but must not EDIT.

## CONSTRAINTS (binding — each has bitten this session)

- Do NOT run `git add`, `git commit`, or `git push`. Leave work in the tree; report the file list.
- Do NOT `git checkout`/`git stash` anything you did not write. Other lanes share this tree — `test/model-verification-consistent.test.ts` and `docs/SIGN_OUT_LOGIN_RUNBOOK.md` are THEIRS, currently uncommitted.
- Do not weaken an assertion to make a test pass. A red gate that is correct beats a green gate that is a lie.
- **Do not invent a number.** If a count does not reproduce, say so and say why. This session already closed one goal on a number that was a measurement artifact.
- Every command bounded `timeout -k 5 <secs>`; exit 124 is a NAMED FAILURE to report, not a silent retry.
- Never print secret material: no tokens, no cookies, no session JSON contents. Names, paths and counts only.

## DELIVER
1. Per file: what you changed and the re-derived number behind each count.
2. Your choice for `MODEL_ANSWER_CLASSES` (derive vs rename), and the justification.
3. Your verdict on `NO-RECORD` — stale, deliberate removal, or doc-only invention — with evidence, or an honest "cannot determine".
4. Whether you touched the prose rules, and if not, why that was the right call.
5. Real command output: both tsc runs, and any gate you ran.
6. Files changed.
7. What you could NOT determine, named plainly.
