READ-ONLY AUDIT (continuation of a truncated report). Repo: /home/me/Documents/projects/ui2api. ABSOLUTE RULES: do NOT modify/create/delete any file. NO git. Do NOT run the test suite. NO browser. Never write to data/.

A prior auditor already established for `chatgpt` (src/capabilities/chatgpt.ts, 385 lines):
- chatgpt_chat: implemented, `case "chatgpt_chat": return { ...base, ...(await this.chat(args)) };` (chatgpt.ts:167-168). The chat body at :203-206 returns a literal unguarded `ok: true` with `data: { answer: r.answer, chunkCount, doneReason, url, title }` — no emptiness check. src/prompt/driver.ts:571-579 returns `{answer:"", doneReason:"restricted"}` WITHOUT throwing when restriction markers hit, so a login/upgrade/limit wall becomes `ok:true, answer:""`, and `r.restrictions` is DROPPED. HIGH risk.
- chatgpt_conversation_crud: honest-stub, `ok:false`, chatgpt.ts:226-240
- chatgpt_web_search: honest-stub, `ok:false`, chatgpt.ts:247-259

YOUR JOB: cover the REMAINING FOUR chatgpt capabilities, and confirm the two stubs. Read chatgpt.ts yourself to verify.

Remaining: chatgpt_upload_attach, chatgpt_artifacts, chatgpt_gpts, chatgpt_voice.

For EACH of the four, report:
1. `impl`: implemented / honest-stub / login-gated (loginGatedResult() from src/capabilities/gated.ts) / unknown-fallback. Quote the exact `case` arm or method with file:line.
2. `empty-as-success` (y/n + quoted snippet + file:line): could it return ok:true while the payload is empty/absent/default? Hunt: ok:true with data that can be []/""/null; a catch returning ok:true; `?? []` / `||` defaults; missing length check; `selected: active ? active.full : null`; a toggle/picker returning ok:true off a mere pre-condition read (button exists) with no post-read confirming state flipped. For chatgpt_upload_attach and chatgpt_artifacts specifically: does the attach path run the shared file-attach gate (validateAttachRequest/attachPayload from src/runtime/file-attach.js) and does it read back a chip/artifact, or could it return ok:true having uploaded nothing?
3. `fabrication`: hardcoded/canned answer text or synthesized request not read off the live page. A constant string returned AS the answer/artifact is fabrication; a prose note in an error field is NOT.
4. `behavioural-test` (y/n) + `output-verified` (y/n): is there a test in test/ that imports this runner AND asserts on its output? `grep -rn "capabilities/chatgpt" test/` and grep each of the four ids across test/. NOTE: test/mutating-capability-postcondition.test.ts:152 classifies chatgpt_conversation_crud as `class: "refusal"` via a SOURCE REGEX — classify that as STRUCTURAL, not output-level.
5. `doc-claim`: grep AGENTS.md, capabilities/README.md, capabilities/chatgpt/CAPABILITIES.md, capabilities/chatgpt/manifest.json, capabilities/chatgpt/metadata.json, .brain/ if readable, for each id. If any says verified, quote it and note whether a test backs the OUTPUT.

DELIVERABLE — ONLY compact markdown, terse:
A) table: capability | impl | empty-as-success (y/n + snippet) | fabrication-risk | behavioural-test | output-verified | doc-claims-verified | RISK + reason
B) any remaining FAKE-RETURN CANDIDATES with file:line + exact code
C) HONESTLY GATED/BLOCKED items
Quote real code. Say "unmeasurable: <reason>" where applicable.
