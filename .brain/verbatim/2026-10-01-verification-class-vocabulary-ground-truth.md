You are an L2 lane in /home/me/Documents/projects/ui2api. ONE narrow job: establish the GROUND TRUTH about the verification-class vocabulary. You may nest subagents. Do not fix anything yet — this is a MEASUREMENT task, and its output decides what gets fixed.

A previous attempt at this died before reporting and left nothing, so this brief is deliberately narrower.

## WHAT TO MEASURE (nothing else)

The goals index claims: *"the record's prose (`classVocabularyGap`, `honestyRule`, `classificationRule`) does not enumerate classes 7-9 and is now partially stale"*.

**Establish whether that claim is TRUE, using the code as the only authority.** Do not trust the goals index, and do not assume "7-9" means three distinct classes exist.

1. Find the classification vocabulary in `src/prompt/verification-class.ts` and the data in `capabilities/model-verification.json`. Enumerate EVERY class the code actually defines. For each: its exact name, the file and line where it is defined, and the condition it represents.
2. Find the three prose/gate constructs named in the claim — `classVocabularyGap`, `honestyRule`, `classificationRule` — wherever they live. For each, list which classes it actually enumerates.
3. Produce a three-way diff: classes in the CODE, classes named in the vocabulary gate, classes enumerated in the prose. Itemise every discrepancy: missing, extra, renamed, and any prose sentence that no longer matches what the code does.
4. For each prose rule that has drifted from the code, say which side is RIGHT — the prose or the code — and the evidence. Do not decide to change either yet.

## CONSTRAINTS (binding)

- **READ-ONLY. Do not edit, create, or delete any file.** Do not run `git add`/`commit`/`checkout`/`stash`. Your entire deliverable is the answer.
- Do NOT touch `test/model-verification-consistent.test.ts` — another lane is writing RULE 12 into that file right now.
- **THE CRITICAL HONESTY REQUIREMENT:** if the code does NOT define three distinct classes 7-9, then the goal entry is WRONG, and saying so plainly is the correct and valuable outcome. **Do not manufacture classes to fit the brief.** This session already has one instance of a goal being closed on a number that turned out to be a measurement artifact, and the correction had to be written afterwards. A clean "the premise does not hold, here is what actually exists" beats a forced fit.
- Every command bounded `timeout -k 5 <secs>`; exit 124 is a NAMED FAILURE to report, not a silent retry.
- Never print secret material: no tokens, no cookies, no session JSON contents. Field names, class names and counts only.
- If a count does not reproduce, say so and say why — do not report the first number you see.

## DELIVER (an answer, not a patch)
1. The ground-truth class table: exact name, file:line, condition. Every class the code defines.
2. Which classes each of the three prose/gate constructs enumerates.
3. The three-way diff, itemised: missing / extra / renamed / prose-drifted.
4. Per drifted rule: which side is right and the evidence.
5. **A direct verdict on the premise**: do classes 7-9 exist as three distinct classes? If yes, name them. If no, say exactly what does exist.
6. Your recommendation for what to change, ranked by blast radius — but change nothing.
7. Commands run and their real output.
8. What you could NOT determine, named plainly.
