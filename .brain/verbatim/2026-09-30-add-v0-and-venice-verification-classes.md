You are an L1 goal-agent in /home/me/Documents/projects/ui2api. You own EXACTLY ONE goal: widen the verification class set so two REAL, MEASURED conditions can be filed honestly. Do NOT expand into a neighbour's goal, do NOT spawn subagents. This is a SMALL, PRECISE change — start editing early.

## THE SITUATION

GOAL 163 deployed build `73fc38e` and re-measured `v0` and `venice` live against the GOAL-160 readback gate. The control (`duckduckgo`) answered 200 at both ends, so both non-answers are attributable to the models, not the daemon. The record was rewritten from that measurement, and it is currently **RED on RULE 4** — on purpose, because the honest class does not exist yet.

Read `capabilities/model-verification.json` first. Two rows now carry `class: "UNCLASSIFIED"`:

**`v0` — HTTP 200 in 13543ms at an IDLE pool (busy 0, queued 0), body: `Exploring ideas...`**
v0 uses `data-message-content` on the answer AND inside its own agent-activity region (its shipped class string addresses `[data-agent-activity-entry] [data-message-content]`). The `Exploring` placeholder IS that region (`textActive: "Exploring"`). The answer selector is row-scoped but still a *descendant* selector, so the longest-match read served the placeholder. **This is a model that returned HTTP 200 carrying text that is not an answer, on a build that contains the gate designed to refuse exactly that.**

**`venice` — never returned 200.** A read-only CDP read of the tab the driver left behind shows **venice answered `PONG`**; the GOAL-160 answer selectors match **ZERO** nodes in venice's real DOM. So the earlier "paraphrases instead of complying" finding was an ARTEFACT of the profile, not the model. **This is a model whose answer selector matches nothing at all.**

## YOUR JOB

`src/prompt/verification-class.ts` says it plainly, in its own header comment:

> A measured response that matches nothing is UNCLASSIFIED, which is **not a class and is a GATE FAILURE** — the honest move is to **widen the rule on purpose**, not to let the row hide.

That is your instruction. Widen it, on purpose, with the same rigour the existing classes have.

1. **Add ONE class for the `v0` condition** — a model that returned a 2xx at an idle pool with text that is not an answer. Give it a name that says the CAUSE and the ACTION, not the symptom. Suggested shape: the read succeeded, the text came from a declared non-answer region the selector could not exclude, the action is a profile/selector retune — and it must be distinguishable from `ANSWERS` (which asserts a real answer) and from `COMPOSER-DRIFT` (which is a 502 with no composer).
2. **Add ONE class for the `venice` condition** — a model's answer selector matches nothing, so no answer is obtainable. Its action is again a profile fix, but the DIAGNOSIS is different and a consumer/operator reading the record must be able to tell them apart. Note the nuance the measurement carries: venice *did* answer, the profile just could not see it — so the row's meaning is "the driver cannot read this model", NOT "this model cannot answer". Say that in the class's own meaning.
3. **BOTH classes need a MACHINE-CHECKABLE PRECONDITION** in `CLASS_PRECONDITIONS` — that is the mechanism which stops a class from becoming a free-text escape hatch (RULE 10), and the whole point of the existing design. A precondition that cannot be checked is worse than no class, because it launders a claim past the gate.
4. **Extend the classifier** so a row carrying these observations is DERIVED into the new class by the same page/response facts the existing classes use — not filed by hand. RULE 11 asserts "a row's filed class agrees with what the classifier derives", so if the classifier does not know these conditions, the gate will fail in the other direction. The two rows in the record already carry their measured evidence; make the classifier read THAT, not a new field you invent for convenience.
5. **Re-file the two rows** into the new classes, keeping every measured value: the same `measuredAt`, the same HTTP status, the same ms, the same pool state, the same evidence string. **No row may be upgraded to `ANSWERS`.** v0 did not answer; venice's answer was not readable by the driver. Both facts must survive the re-filing.
6. **Test it hermetically**: a fabricated observation for each new class derives correctly, the wrong class is REFUSED, and — the anti-vacuity half — an observation matching neither new condition still yields `UNCLASSIFIED` and still fails RULE 4. A gate that has never been red is a pin nobody reads, and this one just proved it can go red.

## HONESTY CONSTRAINTS (binding)

- **Do not make either row green by weakening a rule.** RULE 4, RULE 7, RULE 9, RULE 10 and RULE 11 all exist for a reason, and the previous lane verified that every one of them correctly BLOCKS filing these two rows. The only legitimate route is a new class with a real precondition.
- **Do not edit the gate to fit the data.** `test/model-verification-consistent.test.ts` is the JUDGE. If you believe a rule is wrong, REPORT it — do not edit it.
- **Never upgrade a row to `ANSWERS` without a real measured answer.** v0 returned a placeholder; venice's answer was never read by the driver. Neither answered.
- If you cannot give a new class a checkable precondition, **do not add it** — say so plainly instead. A class that cannot be checked is worse than an honest red.

## FILES

- You own: `src/prompt/verification-class.ts`, `test/verification-class.test.ts`, `capabilities/model-verification.json` (the two rows only), and `scripts/audit/model-answers-audit-2026-09-30.md` (an addendum recording the new classes and WHY — the addendum already exists from the last lane; APPEND to it, do not rewrite the measurements in it).
- You must NOT edit: `test/model-verification-consistent.test.ts`, `test/model-answer-surface-gate.test.ts`, `src/runtime/dom-primitives.ts`, `src/prompt/driver.ts`, `src/profile/profile.ts`, `src/prompt/registry.ts`, `src/prompt/openai.ts`, `src/prompt/http.ts`, `capabilities/v0/profile.json`, `capabilities/venice/profile.json`, `.brain/**`. The two profile files carry the previous lane's DIAGNOSED fixes (v0's activity/timeline attribute markers, venice's `div[class~="assistant"] [class*="prose"]`, live-proven to match exactly one node) — they are correct and not yours to touch. **Neither profile fix is live-verified yet** (both need a deploy + round trip); that is a separate open item, not yours.
- Repo state: committed at `73fc38e`; four files are dirty from the previous lane (`capabilities/model-verification.json`, `capabilities/v0/profile.json`, `capabilities/venice/profile.json`, `scripts/audit/model-answers-audit-2026-09-30.md`). **Those uncommitted changes are the MEASUREMENT and the DIAGNOSED profile fixes — do NOT revert or overwrite them.** Do NOT `git add -A`, do NOT commit; leave your work in the tree and report the exact file list.

## NOTE ON A KNOWN-UNRELATED FAILURE
`npm run test:unit` on this box has pre-existing EACCES failures because `data/browser/headless-test` is mode `0700` owned by user `ui2api` and the suite runs as `me`. That is environmental and not yours. Run targeted test files.

## RULES
- EVERY command gets a real timeout: `timeout -k 5 200 npx tsx --test test/<file>.test.ts`. Exit 124 is a NAMED FAILURE you report.
- Read before editing. ADD NO COMMENTS unless the code cannot be read without one; where a comment explains a HONESTY rule, write prose that names the reason.
- Never fabricate a verification, a test pass, or a measurement.

## DELIVER
1. The two new class names, and for each: the one-line meaning and the machine-checkable precondition, in full.
2. Why they are DISTINCT from `COMPOSER-DRIFT` and from each other — with the observation that separates them.
3. How the classifier derives each, from the evidence the record already carries.
4. The re-filed rows: exact `class` / `measuredAt` / http / ms / pool / evidence, and proof every measured value survived unchanged.
5. RED-then-GREEN: the quoted run showing RULE 4 red before and green after, plus the anti-vacuity test that still goes red on an unclassifiable observation.
6. Commands run and real output (`# pass`, `# fail`).
7. Files changed.
8. What you could NOT prove, named plainly.
