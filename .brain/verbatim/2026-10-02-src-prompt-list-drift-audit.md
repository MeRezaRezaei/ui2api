Read-only SEARCH in /home/me/Documents/projects/ui2api. Report only; edit nothing.

Find lists re-typed instead of derived/imported that could drift. Your slice: src/prompt/.

Read these owners first:
- src/prompt/consumer-surface.ts (exports CONCEPT_TERMS, a PROSE regex table)
- src/prompt/error-redaction.ts (has a CLASSES table + RETRY const)
- src/prompt/verification-class.ts (VERIFICATION_CLASSES, SIGN_IN_MESSAGE_PATTERN)
- src/prompt/registry.ts:619 MODEL_ANSWER_CLASSES = VERIFICATION_CLASSES  <- this is CORRECT, it derives. Use it as the model.

Method:
1. Enumerate every word-list/regex-set those files own, with owner line.
2. Grep individual MEMBER WORDS across src/ scripts/ test/. A member appearing in a second module's own literal list is the signal.
3. Hunt specifically: a list expressed as an array in one module and as a RegExp /a|b|c/ in another meant to be the same set (report the exact member diff); a class/verdict name list typed literally where VERIFICATION_CLASSES could be imported; a site-id or capability-id list hard-coded in a test or module instead of derived from capabilities/*/manifest.json.

Report per candidate: FACT (list + members), OWNERS (file:line, 2+), DRIFT (concrete edit leaving one wrong + wrong behaviour), RANK (lists gating redaction/refusal/privacy rank highest), VERDICT REAL/WEAK. Say "single owner" and drop it if only one site.
Say ALREADY-DERIVED for facts a test derives. If clean, say so. No padding. Every command `timeout -k 5 30 <cmd>`. Do not read .brain/**.
