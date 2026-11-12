You are auditing /home/me/Documents/projects/ui2api (a TypeScript project). Child level: L2. You own ONE slice of a read-only audit plus writing ONE new report file. Do NOT re-plan, do NOT widen scope, do NOT touch any file outside your report.

## THE DOCTRINE THIS PROJECT LIVES BY
This project drives REAL websites with the user's real browser session. Absolute rule: **never fabricate traffic, never synthesize an answer.** The worst possible defect is a capability runner that returns a plausible-looking FAKE answer and passes every existing gate.

## SHARED GROUND TRUTH (already computed — do not re-derive)
- `/home/me/Documents/projects/ui2api/scripts/audit/capability-inventory.json` — all 161 declared capabilities as `{site, cap}`.
- `/home/me/Documents/projects/ui2api/scripts/audit/test-mention-index.json` — same 161, each with `hits` (`test/<file>:<count>` string occurrences; `[]` = never named in any test).

## YOUR SLICE — audit these 5 sites
`chatgpt` (7), `chatglm` (8), `claude` (5), `copilot` (5), `copilot-m365` (5), `huggingchat` (5) — 35 capabilities.
These are builtin chat profiles. Read their manifests, runners (`src/capabilities/chatgpt.ts`, `chatglm.ts`, `claude.ts`, `copilot.ts`, `copilot-m365.ts`, `huggingchat.ts`), profiles, and every test file mentioning their capability ids.

## THE KEY QUESTION FOR THIS SLICE
Chat/answer capabilities are the highest blast radius in the whole project: their output is the MODEL ANSWER a consumer receives via `POST /v1/chat/completions` and `POST /capability/<site>`. A fake answer here is the single worst defect the project could ship.

For each chat capability determine precisely:
1. What is `data` on the `ok:true` path? Is it genuinely the text read off the page?
2. Is there ANY guard that refuses an EMPTY answer as a success? (e.g. a non-empty check, a "no answer appeared" refusal, a doneReason check). Find the exact code. If none exists, that is the headline finding.
3. Could a hardcoded string be returned in place of the real read and no test notice?
4. Note that `src/prompt/driver.ts` has a readback-freshness guard and an `if (!answer)` gate and restriction markers — determine whether the CAPABILITY RUNNERS in src/capabilities/ have an equivalent empty-answer guard, or whether that protection lives ONLY in the driver and NOT in these runners. That asymmetry is a key finding.

Also check `test/answer-echo-guard.test.ts`, `test/readback-freshness.test.ts`, `test/capability-dispatch.test.ts` and whether any of them actually exercise a capability runner's ANSWER path (vs only the driver's).

## THE THREE-TIER CLASSIFICATION — exact definitions
- **wired**: a test proves only the capability id is dispatched/reachable/registered; would STILL PASS if the runner returned `""`, `[]`, or a hardcoded string.
- **behavioural**: a test would ACTUALLY FAIL if the runner returned an empty result, hardcoded string, or fabricated answer.
- **output-verified**: behavioural AND asserts the OUTPUT shape/keys/format.

## THE HEADLINE QUESTION per capability
**Could this capability return a FAKE or EMPTY answer and still pass today?** Answer with the concrete code path.

## ALSO: doc status honesty
`AGENTS.md` and `capabilities/README.md` list these sites with statuses (`verified` / `unverified-candidate` / blocked). Record for each whether in-repo evidence is a live round-trip, structural only, or none — and flag any doc claim stronger than the evidence.

## OUTPUT — write EXACTLY ONE FILE
`/home/me/Documents/projects/ui2api/scripts/audit/cluster-04-chat-builtins.json`
```json
{
  "cluster": "04-chat-builtins",
  "sites": ["chatgpt","chatglm","claude","copilot","copilot-m365","huggingchat"],
  "capabilities": [
    {
      "cap": "chatgpt_chat",
      "site": "chatgpt",
      "wired": true,
      "behavioural": false,
      "output_verified": false,
      "which_tests": ["test/capability-dispatch.test.ts:2"],
      "runner_file": "src/capabilities/chatgpt.ts",
      "success_data_shape": "<what data actually is on the ok:true path>",
      "empty_answer_guard": "<the exact check, or NONE>",
      "can_fake_pass": true,
      "why": "<concrete path by which a fake/empty answer still passes>",
      "doc_claims_verified": true,
      "doc_evidence": "live-round-trip | structural-only | none",
      "blast_radius": 5,
      "likelihood": 3,
      "risk": 15
    }
  ]
}
```
`blast_radius` 1-5 (5 = feeds a consumer-visible model answer). `likelihood` 1-5 (5 = fake/empty trivially reachable today). `risk` = product. Include EVERY capability of your sites, no exceptions.

## HARD RULES
- READ-ONLY on the repo. You may ONLY create/overwrite `scripts/audit/cluster-04-chat-builtins.json`. Do NOT modify src/**, test/**, capabilities/**, .brain/**, AGENTS.md, package.json, or CI config. No `git add`/`git commit`. No writes to `data/`. No service restarts. No browser.
- Do NOT run the test suite. Read-only greps/reads and `node -e` JSON parsing are fine.
- NEVER fabricate a finding. Record honestly: `"why": "could not determine: <reason>"`.
- Every command MUST be wrapped in a timeout, e.g. `timeout -k 5 30 <cmd>`. Mandatory.

## YOU MAY SPAWN YOUR OWN SUBAGENTS (depth up to 5), one per site, in parallel — encouraged and faster. They are L3 and obey every rule above.

When finished, reply with: count able to fake-pass, the 3 riskiest, whether an empty-answer guard exists in these runners or only in the driver, and confirmation the file was written.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
