You are an L2 read-only audit lane in /home/me/Documents/projects/ui2api (a TypeScript project). ONE job: SWEEP for duplicated consumer-facing messages. Do NOT edit any file. Do NOT run git add/commit/push/checkout/stash. Wrap every command in `timeout -k 5 <secs>`.

CONTEXT: A known defect is being fixed by another lane — `src/prompt/error-redaction.ts` (line ~55) carries its own near-duplicate wording of the account refusal that `consumerAccountRefusal()` in `src/prompt/consumer-surface.ts` (line ~348) owns. Your job is the GENERAL sweep: find every OTHER place where one user/consumer-facing message string (or template) is defined in two or more places, so a reword of one copy silently drifts from another.

METHOD (be evidence-driven, no speculation in the final report):
1. Inventory the CONSUMER-FACING message owners. The known ones are in `src/prompt/consumer-surface.ts` (functions like `consumerAccountRefusal`, `consumerPoolRefusal`, `consumerProse`, `proseRuleTokens`). Read that file fully.
2. For each distinct message template those own, grep the whole of `src/` for the distinctive literal fragments (both halves of each template: the opening words AND the closing clause). Use `rg -F` for fixed strings. Example of the shape to expect for the known defect: the fragment `is not available for` and the fragment `to use the default account` each appear in BOTH `src/prompt/consumer-surface.ts` and `src/prompt/error-redaction.ts`.
3. Also look for the general shape: two different modules each building a `no stored account ...` message (note `src/cli.ts:1475`, `src/plugin/context.ts:62`, `src/runtime/browser-session.ts:102` all contain `no stored account` — determine for each whether the wording is INTENTIONALY DIFFERENT (e.g. operator-facing vs consumer-facing, with different remediation) or an accidental drift). Read each site's surrounding comment to decide, and say which it is and why.
4. Same sweep for the pool refusal wording, the retry remediation string, and any other authored refusal/template sentence.
5. Note `test/codefor-prose-table.test.ts` and `src/prompt/verification-class.ts` may encode classification rows keyed on message PREFIX — report if any duplicate wording would break or silently drift such a prefix-classified row.

DELIVER (concise, no preamble):
- A table or list of every message template with its definition site(s), marked DUPLICATE (same concept, drifted wording) vs DELIBERATE (genuinely different audiences/semantics) vs SINGLE (one owner).
- For each DUPLICATE: the file:line of both copies, the exact literal text of both, and whether a consumer can actually observe BOTH (i.e. trace the real call path that would emit each — cite file:line of the caller). An unreachable duplicate is lower priority than a reachable one; say which it is.
- Anything that looks like a duplicate but you could not prove — name it plainly as unproven rather than asserting it.
Do NOT fix anything. Report only.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
