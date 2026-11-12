You are auditing /home/me/Documents/projects/ui2api (a TypeScript project). Child level: L2. You own ONE slice of a read-only audit plus writing ONE new report file. Do NOT re-plan, do NOT widen scope, do NOT touch any file outside your report.

## THE DOCTRINE THIS PROJECT LIVES BY
This project drives REAL websites with the user's real browser session. Absolute rule: **never fabricate traffic, never synthesize an answer.** The project has 1500+ tests, and the operator's suspicion is that they are overwhelmingly STRUCTURAL — proving a runner is wired to a manifest, that a profile parses, that a recipe is shaped — while very little proves a runner actually does the thing it claims. YOUR JOB IS TO QUANTIFY THAT SUSPICION WITH EVIDENCE.

## YOUR JOB: classify the ENTIRE test corpus by what it actually PROVES
Classify every file in `/home/me/Documents/projects/ui2api/test/*.test.ts` into exactly one tier, and be honest — the value of your report is that it is accurate, not that it flatters the project.

**Tier definitions (use exactly these):**
- `structural` — asserts wiring/registration/shape/parsing: a manifest capability id appears in a dispatch switch, a profile parses, a JSON file has required keys, a route is registered, a count of files matches, a doc string matches code, a file exists. Would STILL PASS if every capability runner returned a fabricated answer.
- `behavioural` — asserts a runner's DECISION/LOGIC: would actually FAIL if a runner returned an empty result, a hardcoded string, or a fabricated answer. Includes source-analysis gates that prove `ok` derives from a real page read-back rather than a pre-condition, and gates that assert a refusal/verdict shape.
- `output-verified` — behavioural AND asserts the SHAPE/KEYS/FORMAT of actual returned OUTPUT.
- `none` — a test file that does not bear on capability-runner correctness at all (e.g. http body shape, doc truth, tooling).

For each file, ALSO record:
- `assertions_on_runner_output`: does ANY assertion in the file touch what a runner RETURNS (not just that it is dispatched)?
- `mutation_proof`: does the file contain a test that deliberately breaks/neuters its own subject and asserts the gate still FAILS? (these are the highest-quality gates — e.g. `test/mutating-capability-postcondition.test.ts` has "MUTATION: the shipped pre-condition shape FAILS this gate (it cannot pass vacuously)" and `test/no-fabricated-traffic.test.ts` has "negative: the OLD synthesized shape is required to be caught (mutation proof)")
- `anti_vacuity`: does the file FAIL on an empty input set / neutered assertion, or could it pass vacuously?
- `one_line`: what it really proves, in plain words.

## SPECIFIC QUESTIONS YOU MUST ANSWER WITH EVIDENCE
1. **How many test files are `structural` vs `behavioural` vs `output-verified`?** Give exact counts and the file lists for the non-structural ones.
2. `test/no-fabricated-traffic.test.ts` (61 lines) — I have read it fully. It ONLY forbids `page.request.fetch`/APIRequestContext in `src/runtime/browser-session.ts` + `src/plugin/context.ts` and requires `window.fetch` + `credentials:"include"`. Confirm: does it validate ANY capability runner's returned answer? Does the file's own "mutation proof" actually prove the gate fires, or is it a weak self-referential check? Be blunt about its real strength.
3. `test/mutating-capability-postcondition.test.ts` — read it fully. It is the strongest existing gate. Determine EXACTLY what it covers (which verb tails, which runners) and what it structurally CANNOT cover. Confirm whether it covers read capabilities (search / list / model_list / chat answer readback) at all.
4. `test/capability-dispatch.test.ts` — it has a 14-entry RUNNERS list. There are 32 runner files in `src/capabilities/`. Which runners have NO dispatch test? Does this file ever assert anything about a returned payload?
5. Which test files, if any, construct a runner and assert on a returned `ok:true` payload's contents? List them precisely. If the answer is "almost none", that is the headline.
6. Look for the meta-gates that police the test suite itself: `test/assertions-are-counted.test.ts`, `test/gate-wiring.test.ts`, `test/test-timeout-discipline.test.ts`, `test/doc-numbers-truth.test.ts`, `test/doc-unverifiable-counts.test.ts`. What do they actually enforce? Do any of them prevent a WEAK gate from being added?

## OUTPUT — write EXACTLY ONE FILE
`/home/me/Documents/projects/ui2api/scripts/audit/cluster-07-test-corpus.json`
```json
{
  "cluster": "07-test-corpus",
  "totals": { "files": 0, "structural": 0, "behavioural": 0, "output_verified": 0, "none": 0 },
  "files": [
    {
      "file": "test/capability-dispatch.test.ts",
      "tier": "structural",
      "assertions_on_runner_output": false,
      "mutation_proof": false,
      "anti_vacuity": false,
      "one_line": "proves 14 runners' switch labels match their manifests; asserts nothing about returned data"
    }
  ],
  "runners_with_no_dispatch_test": ["..."],
  "runner_files_constructing_and_asserting_ok_true_payload": ["..."],
  "answers": {
    "q2_no_fabricated_traffic_strength": "...",
    "q3_postcondition_gate_coverage": "...",
    "q5_files_asserting_real_payload": "..."
  }
}
```
Be EXHAUSTIVE on the `files` array — every `test/*.test.ts` must appear exactly once. Use `node -e` to enumerate them mechanically so you cannot miss one.

## HARD RULES
- READ-ONLY on the repo. You may ONLY create/overwrite `scripts/audit/cluster-07-test-corpus.json`. Do NOT modify ANY existing test file, src/**, capabilities/**, .brain/**, AGENTS.md, package.json, or CI config. No `git add`/`git commit`. No writes to `data/`. No service restarts. No browser.
- Do NOT run the test suite (not `npm test`, not `npm run test:unit`, not `node --test` on a file). You MAY read files, grep, and run `node -e` to enumerate/parse. Static reading only.
- NEVER fabricate a finding or a count. If you cannot determine a file's tier confidently, mark it and say so in `one_line`. Honest ambiguity beats a confident wrong number.
- Every command MUST be wrapped in a timeout, e.g. `timeout -k 5 30 <cmd>`. Mandatory.

## YOU MAY SPAWN YOUR OWN SUBAGENTS (depth up to 5), e.g. one per ~30 test files, in parallel — encouraged and much faster. They are L3, must obey every rule above, and must return per-file classifications that you then merge.

When finished, reply with: the exact structural/behavioural/output-verified counts, the list of runners with no dispatch test, whether ANY test asserts a real runner ok:true payload, and confirmation the file was written.
