READ-ONLY investigation in /home/me/Documents/projects/ui2api. Do NOT edit, commit, run the full test suite, restart services, or write to data/. Wrap any command in `timeout -k 5 <secs>`.

TASK: Cover the remaining tests that touch the model list / gates / doc claims, complementing another agent. Read and quote for each:

- test/gate-wiring.test.ts
- test/assertions-are-counted.test.ts
- test/cli-claims.test.ts
- test/capability-dispatch.test.ts and test/capability-dispatch-table.test.ts
- test/capability-untested-critical-path.test.ts
- test/prod-live-chat-surface.test.ts and test/prod-live-chat-surface-probe.test.ts
- test/prod-e2e-deploy-proof.test.ts
- test/capability-output-truth.test.ts, test/mutation-readback-truth.test.ts

For EACH test file:
1. Quote the ACTUAL assertion lines with file:line.
2. State what it proves.
3. Classify: ROUTING (id accepted / not 404) | SHAPE (right fields) | WORKING (a real answer produced) | N/A (about something else).
4. CRITICALLY: note if any test requires a LIVE network/browser/daemon and how it skips or gates itself (quote the skip/env guard). We need to know which gates are hermetic and which are live-gated.

DELIVER: a markdown table | file:line | quoted assertion | ROUTING/SHAPE/WORKING/NA | what it proves | hermetic or live-gated (quote guard) |, then one line naming the tests that come closest to proving a model actually works, if any.
