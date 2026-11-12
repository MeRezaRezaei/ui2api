READ-ONLY investigation in /home/me/Documents/projects/ui2api. Do NOT edit, commit, run the full test suite, restart services, launch a real browser, or write to data/. Wrap any command in `timeout -k 5 <secs>`.

TASK: Determine whether a HERMETIC test (no network, no real browser) could assert that a ChatDriver model actually produces an answer.

Investigate:
1. src/prompt/driver.ts — the ChatDriver seam. What does it call to launch a browser? Is it injectable/mockable? Quote the browser-launch call and any interface/dependency it takes.
2. test/helpers/ and test/fixtures/ — list every file. Is there a mock/fake browser, a fake page, a fake driver, an HTML fixture? Quote how a test uses one (file:line).
3. Look for existing tests that DO drive a prompt through a fake page: test/js-exec.test.ts, test/answer-echo-guard.test.ts, test/model-select.test.ts, test/no-fabricated-traffic.test.ts, test/native-tool-call-wire.test.ts, test/kimi-native-tool-readback.test.ts. For each, state: does it need a real browser, or does it inject a fake? Quote the injection point.
4. How do tests handle Playwright imports in a headless CI box? Is Playwright launch gated behind an env var or a skip? Quote any skip/guard condition (grep for `skip`, `PLAYWRIGHT`, `describe.skip`, `process.env` in test/).
5. Quote the exact seam a hypothetical test/test/model-actually-answers.test.ts would have to use.

DELIVER: (a) list of test/helpers + test/fixtures files with one-line purpose each; (b) a table | test | real browser? | injection seam quoted file:line |; (c) a clear YES/NO on hermetic feasibility with the evidence, and if NO, exactly what is missing (e.g. no injectable browser seam, driver hard-calls launchBrowser).
