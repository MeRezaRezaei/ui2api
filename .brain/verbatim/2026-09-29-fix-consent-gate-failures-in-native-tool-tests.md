Repo /home/me/Documents/projects/ui2api. Fix 3 red tests caused by someone else's change. You own exactly ONE file: test/native-tool-call-wire.test.ts. Do NOT edit src/prompt/openai.ts (another agent owns it and is editing it right now). Do NOT commit, do NOT `git add`, do NOT run the full suite. Every command must be bounded with `timeout -k 5 <secs> <cmd>`.

CONTEXT (measured, do not re-derive):
Commit 4b7ee4b ("the soft tool path now requires explicit consent") changed src/prompt/openai.ts so the SOFT tool path only runs when the request carries `tool_choice: "auto"` (or an object). Before that commit the suite was 31/31 green. Now, with a CLEAN checkout of src/prompt/openai.ts at HEAD, this is the measured result:

  timeout -k 5 300 npx tsx --test --test-timeout=120000 test/native-tool-call-wire.test.ts
  -> tests 16, pass 13, fail 3

The 3 failures are exactly the tests whose helper `ask({..., withSoft: true, tools: OFFERED_TOOLS})` does NOT send `tool_choice`, so no soft call is produced and the provenance assertions see nothing:
- "the two are distinguishable by mechanism + executed, with no ui2api documentation"
- "both are valid OpenAI tool calls — the provenance is ADDITIVE, never a fork of the protocol"
- "a real native invocation OUTRANKS a soft one, and the suppression is recorded"

THE FIX: bring the test file back in line with the consent gate — every request in those tests that is meant to exercise the SOFT tool path must send `tool_choice: "auto"` in its body (the same way test/openai-full-contract-truth.test.ts does it). Do NOT weaken or delete any assertion, do NOT change what the tests prove, do NOT touch the tests that are about NATIVE read-back (those pass and must keep passing). If you conclude a test genuinely cannot be satisfied by adding tool_choice (e.g. it is testing something the gate removed on purpose), STOP and report that instead of editing the assertion.

VERIFY (report the real numbers, and note that RED A / RED B mutate the source and must still be green):
  timeout -k 5 300 npx tsx --test --test-timeout=120000 test/native-tool-call-wire.test.ts
  timeout -k 5 300 npx tsx --test --test-timeout=120000 test/v1-surface-agreement.test.ts
  timeout -k 5 300 npx tsx --test --test-timeout=120000 test/model-capability-truth.test.ts
  timeout -k 5 240 npx tsc --noEmit

IMPORTANT — two pins in that file do source surgery on src/prompt/openai.ts as TEXT, so they are sensitive to that file's content (another agent is adding a `usage` block and a GET /v1/models/<id> route to it right now). If RED A / RED B go red because the exact anchor string they mutate moved, do NOT edit src/prompt/openai.ts — report the exact anchor that no longer matches.

REPORT BACK, SHORT: the diff you made (file + lines), the real test counts for all four commands above, and anything you could not fix.
