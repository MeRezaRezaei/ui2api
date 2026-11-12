You are an L2 search lane in /home/me/Documents/projects/ui2api. Your job is ONE narrow SEARCH, then a report. Do NOT fix anything. Do NOT edit any file.

## CONTEXT — why this search exists

This repo has a defect class where a single FACT is asserted in more than one place and the copies drift. Five already found:
1. A user-facing refusal SENTENCE defined twice (error-redaction.ts vs consumerAccountRefusal()).
2. A concept-word vocabulary typed THREE times.
3. MODEL_ANSWER_CLASSES hand-typed instead of imported.
4. A "closed list" of concept words hard-coded as regexes while the code claimed to execute named things.
5. Commit-map orientation documented wrongly in two files.

## YOUR NARROW SLICE (yours alone, do not search other slices)

**User-facing MESSAGE / SENTENCE duplication across src/.**

Known message-factory owners to anchor on (already found by me):
- `src/prompt/consumer-surface.ts:632 consumerAccountRefusal(account, site)`
- `src/prompt/consumer-surface.ts:681 consumerPoolRefusal(code)`
- `src/prompt/http.ts:772 poolRefusal(message)`
- `src/prompt/verification-class.ts:214 noAnswerRefusalIn(message)`
- `src/registry/package.ts:110 packageCommandRefusal(host, sitesRoot)`
- `src/runtime/session-store.ts:729 unusableAccountMessage(ref, host, verdict)`
- `src/runtime/file-attach.ts:115 attachRefusal(v, capability)`

## METHOD (derive candidates from CODE, then hunt the literal copies)

1. For each owner above, read its body and extract the EXACT user-facing sentence/prefix it emits. Note the distinctive literal substrings (e.g. does it start with `no stored account `? does it contain `— run \`ui2api profile add-all`?).
2. `grep -rn` those distinctive literal substrings across the WHOLE repo (`--include=*.ts --include=*.md`, exclude `node_modules`, `dist`, `.brain`). Each hit in a file that is NOT the owner is a candidate second owner.
3. Then go the OTHER direction: find sentence templates hard-coded inline (not via a factory) that a consumer can SEE, and ask "does a factory already own this sentence?" Look especially for template literals containing a user-facing prefix followed by a quoted value, e.g. patterns like `` `... "${x}" ...` `` that appear in 2+ files with the same surrounding wording.
4. Also check the CONSUMER-CLASSIFICATION tables for duplicated row-sets: `src/prompt/http.ts` around line 1416 has a `{ re: /no stored account /, code: "no_stored_account" }` classification table, and `src/generator/lang-php.ts` around lines 107 and 211 has a `codeFor()` prose-regex table plus a comment. Compare them row-set by row-set and report any row present in one and absent from the other, and any row whose regex disagrees about the same condition.

## DELIVERABLE — return as your final message, plain text:

A ranked list. For EACH candidate, exactly:
- FACT (the one sentence/message/row-set, quoted)
- OWNERS: every `file:line` that asserts it (2+ required to be a candidate; if you find only one owner, say so explicitly and do not pad the list)
- DRIFT: one CONCRETE sentence describing a specific edit to one owner that would leave the other wrong. "They could differ" is NOT acceptable — name the edit and the resulting wrong output.
- RANK: 1..N by blast radius (can a consumer SEE two different answers? does it gate a safety/permission property?) × likelihood of drift.
- VERDICT: REAL or WEAK. Say why. A real candidate needs a named drift scenario; if the two sites are actually coupled (one imports the other, or one is a test that imports the owner), it is NOT a duplicate — call it WEAK and say "coupled" in one line.

Be honest about negative results — if a class has no real duplicate, saying so is a valuable deliverable. Do NOT manufacture candidates to fill space. Do NOT report a test file's assertion of an owner as a duplicate owner UNLESS the test hard-codes the literal rather than importing the owner (that is a real drift risk; a test importing the owner is not).

CONSTRAINTS: every command `timeout -k 5 <secs> <cmd>`. Do not run the test suite. Do not edit anything. Do not read .brain/** (large). Report real file:line citations you actually observed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
