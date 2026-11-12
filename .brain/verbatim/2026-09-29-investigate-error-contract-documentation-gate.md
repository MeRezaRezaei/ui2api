REPO: /home/me/Documents/projects/ui2api (TypeScript, ESM, node:test via tsx)

CHILD LEVEL: L2. You do EXACTLY the narrow investigation below and report one answer. You must NOT edit any file. You must NOT widen scope, must NOT propose or start other work, must NOT run the full test suite.

You MAY nest if you find a genuinely separable sub-question, but you almost certainly will not need to.

BOUNDS ON EVERY COMMAND: every command must be `timeout -k 5 <secs> <cmd>`. Exit 124 is a named failure to report, never a retry loop. Per-file test runs only; NEVER `npm test` or `npm run test:unit` (CI owns that). NEVER run git commit/add/push/stash/checkout.

THE MEASURED FAILURE (already reproduced by me — do not re-derive it):
Running `npx tsx --test test/error-contract.test.ts` produces:
  AssertionError [ERR_ASSERTION]
  actual: [
    'model_not_found (404) is emitted by the daemon but documented nowhere',
    'unsupported_content_part (400) is emitted by the daemon but documented nowhere'
  ]
  expected: []
  at test/error-contract.test.ts (failing tests include:
    "the emitted set is measured from source and the shipped doc agrees both ways",
    "GOAL 91: the daemon's named error contract is documented and machine-pinned",
    "a doc that drops a code, or invents one, is reported (the pin CAN fail)",
    "negative: a doc that drops a code falls RED (the pin CAN fail)")

I have ALREADY established this fails identically at HEAD (git worktree of HEAD) — so it is pre-existing, not caused by any in-flight edit.

KNOWN CONTEXT: `unsupported_content_part` IS documented at docs/AGENT_INTEGRATION.md:143 in a markdown table row. `model_not_found` appears in src/prompt/openai.ts:864 and `unsupported_content_part` in src/prompt/openai.ts:921.

YOUR INVESTIGATION — answer these precisely, quoting file:line for every claim:
1. Read test/error-contract.test.ts in full. What EXACTLY does it scan? Which source file(s) does it read to derive the "emitted" set, and which doc file(s) does it read to derive the "documented" set? Quote the file paths and the parsing logic (regex / code-string extraction / table parsing).
2. Given docs/AGENT_INTEGRATION.md:143 DOES contain the string `unsupported_content_part`, why does the gate report it as "documented nowhere"? Find the precise mechanism — e.g. the gate only scans a DIFFERENT doc (name it), or it only scans a fenced code block / JSON block / a specific heading section of the doc, or it requires a specific row format the doc does not use, or it scans `docs/` but the pinned doc is elsewhere. This distinction matters enormously; be exact.
3. Same for `model_not_found` — is it documented ANYWHERE in the repo (grep docs/, README.md, AGENTS.md, capabilities/, and every doc file)? Quote every hit with file:line.
4. Is the correct shipped doc the one the gate reads? I.e. is the doc ROT (the gate reads a doc that genuinely lacks these codes) or is the GATE mis-scoped (it reads the wrong file / wrong section)? State which, with evidence.
5. Report the exact set of source files the gate considers "the daemon" and confirm whether src/prompt/openai.ts is in that set and why the codes were found emitted.

DO NOT FIX ANYTHING. DO NOT EDIT. Report findings only, as a compact structured answer with file:line evidence for each of the 5 questions. Include the exact paths of the doc file(s) the gate reads vs the doc file(s) that actually carry the codes.
