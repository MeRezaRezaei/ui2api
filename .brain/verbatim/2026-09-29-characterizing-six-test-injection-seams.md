READ-ONLY investigation in the repo /home/me/Documents/projects/ui2api. Do NOT edit, commit, or write ANY file. Do NOT run the test suite, restart services, launch a browser, or write to data/. Wrap every shell command in `timeout -k 5 <secs> <cmd>` (use 30-60s; these are fast file reads).

YOU ARE LEVEL L1. You own exactly ONE goal: characterize, precisely, how six named test files achieve their assertions. You must NOT investigate src/prompt/driver.ts's internal browser-launch seam (another agent owns that), must NOT inventory test/helpers or test/fixtures (another agent owns that), and must NOT write any new test. You MAY nest further subagents (children are L2) but only for genuinely parallel work; never spawn a child to do your own work.

THE SIX FILES (read each one in full, they are small):
  test/js-exec.test.ts                     (156 lines)
  test/answer-echo-guard.test.ts            (79 lines)
  test/model-select.test.ts                 (73 lines)
  test/no-fabricated-traffic.test.ts        (61 lines)
  test/native-tool-call-wire.test.ts        (540 lines)
  test/kimi-native-tool-readback.test.ts    (246 lines)

Also read, as needed, the pure functions these tests exercise (quote their signatures + file:line):
  src/runtime/js-exec.ts          (execJsFunction, PAGE_JS_CALL)
  src/prompt/driver.ts            ONLY isPromptEcho, pickModelRowIndex, PickerRow — nothing else
  src/prompt/openai.ts            (imported as REAL by native-tool-call-wire)

FOR EACH OF THE SIX FILES answer precisely:
1. Does it require a REAL BROWSER (launches Chromium/Chrome, hits the network, talks to a live chat site)? YES / NO — with evidence.
2. What exactly is the INJECTION POINT it uses instead? Name the pure function, the fixture text, or the mutation technique, and quote it as `file:line`.
3. One representative assertion quoted verbatim (file:line), so the reader can see what is actually proven.

PAY SPECIAL ATTENTION to these two techniques, which matter most for the final question:
 - test/native-tool-call-wire.test.ts uses `createServer` from node:http (line ~36) and a "mutant of the real openai.ts" written to a temp dir and imported (see around line 427). Document this fully: where is the temp dir, what exactly is mutated, how is the mutant imported, and does the http server serve a LOCAL fixture (so: no real network)? Quote the relevant file:line for each of: temp dir creation, mutant write, mutant import, local server listen address (prove it is 127.0.0.1 / localhost).
 - test/no-fabricated-traffic.test.ts appears to use `readFileSync` — determine whether it asserts on SOURCE TEXT (a static source-scan test) rather than on runtime behavior. Quote the assertion.

THE CENTRAL QUESTION to answer in a final section:
"Can any of these six tests prove that a ChatDriver actually produced an answer end-to-end, or do they all test pure functions / source text only?"
Answer YES/NO with per-file evidence. Be rigorous and do not overstate: if a test only tests a pure reducer or greps source, say so plainly.

DELIVERABLE (markdown, in your final message):
## Table
| test file | real browser? | injection seam (file:line) | what it actually proves |
## Technique deep-dives
The mutant-import technique and the source-scan technique, with quoted file:line evidence.
## Central question
YES/NO + evidence.

Quote file:line for every claim. If you cannot verify something, say "unverified" rather than guessing.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
