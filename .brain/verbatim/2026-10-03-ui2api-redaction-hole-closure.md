You are an **L2 lane** in the ui2api repo at `/home/me/Documents/projects/ui2api`. **ONE narrow job: close a redaction hole, or prove it cannot be closed honestly.** Do exactly this and nothing else. Do NOT dispatch sub-agents.

## HARD RULES

1. **Every command carries a real timeout**: `timeout -k 5 300 <cmd>`. Exit 124 is a NAMED FAILURE you report.
2. **NEVER `git add -A`, never `git commit`.** `git add <one explicit path>` is allowed.
3. **DO NOT touch `package.json` or `README.md`.**
4. **Never believe a test until you have watched it fail.**

## THE HOLE — measured by an earlier session, recorded not guessed

`src/prompt/error-redaction.ts` scrubs internal/implementation words before a consumer ever sees them. Its vocabulary is built from `CONCEPT_TERMS` with a `[a-z]*` suffix allowance (line ~253).

**The residual, recorded verbatim by the lane that measured it:** `\b`-boundary forms escape the rules — `chromeless`, `headlessly`, `xorgs`, `zodish` survive both the old and the new rules, **because the word sits inside a longer token.** Closing it needs prefix-tolerant matching, which is a **WIDENING on a delete rule with unmeasured cost** — and `\w*` was explicitly NOT applied for that reason.

**That earlier lane's judgement was: naming the shape of a leak you have not fixed is more useful than a fix you cannot measure.** You are here to test whether that judgement still holds, not to overrule it by default.

## WHY WIDENING A DELETE RULE IS THE DANGEROUS DIRECTION HERE

This seam is the last gate before the wire. The recorded asymmetry:
- **prose** must TRANSLATE a word (`chrome` → "an operator-attached session"), because a description must stay a sentence;
- **the error seam** must DELETE it, because "an operator-attached session was closed" is nonsense.

So a rule that over-matches here does not produce a slightly odd message — **it mangles messages that are currently correct.** A sibling session already reverted two such widenings after measuring them: a compound `google-chrome` entry produced "google-", and `profile.ts` silently STOPPED being redacted because a pre-escaped term was escaped twice. **Both were caught by measurement, not review.**

## THE JOB

### 1. Establish the facts first

- Confirm the hole still exists exactly as described: which of `chromeless`, `headlessly`, `xorgs`, `zodish` survive today, and **whether any of them is a REAL leak** — i.e. would a consumer read something meaningful and internal out of the scrubbed text? A word that survives but conveys nothing is a cosmetic gap; one that leaves `xorg` or a path fragment readable is a real leak.
- Find **every** surviving form, not just the four named. `\b` boundaries mean the class is "word + non-letter suffix", so enumerate the class.

### 2. Decide, with a measurement

**A DECLINE IS AN ACCEPTED RESULT** — the prior lane already declined `\w*` on unmeasured grounds, and if you cannot measure the cost either, say so and keep the record.

If you judge it closable, then **measure the cost before proposing it**:
- Every candidate rule must be run over a **real corpus** (the repo's own text is the corpus the sibling session used: **3853 tokens, 0 false positives for `[a-z]*`** — re-measure, do not reuse that number).
- Report the **false-positive count** for each candidate, over that corpus, and **list every false positive by name.** A candidate with an unlisted or unexamined false positive is not measured.
- If any candidate has a false positive that mangles a currently-correct message, **reject that candidate** and say which word.

### 3. If you close it

Prefer the **narrowest** rule that closes the class. And note the trap the earlier session hit: **a pre-escaped term escaped twice silently stopped redacting a whole file** — so prove, by mutation, that each term you add is still being caught.

Add a gate pinning the new behaviour, mutation-proven. **Register it (`git add` the file) and report the name** — `package.json` is off-limits, so registration happens at fan-in; say so in your report.

## REPORT BACK (concise — this is what survives)

- which forms survive today, and **which are real leaks versus cosmetic** — with the reasoning for that split, since it is the crux
- your verdict: CLOSE or DECLINE, first line
- if CLOSE: the rule, the corpus size, the false-positive count, **every false positive by name**, and your gate's mutation numbers
- if DECLINE: the specific evidence that would change the answer
