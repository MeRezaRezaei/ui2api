You are auditing /home/me/Documents/projects/ui2api (a TypeScript project). Child level: L2. You own ONE slice of a read-only audit plus writing ONE new report file. Do NOT re-plan, do NOT widen scope, do NOT touch any file outside your report.

## THE DOCTRINE THIS PROJECT LIVES BY
This project drives REAL websites with the user's real browser session. Absolute rule: **never fabricate traffic, never synthesize an answer.** The worst possible defect is a capability runner that returns a plausible-looking FAKE answer and passes every existing gate.

## SHARED GROUND TRUTH (already computed — do not re-derive)
- `/home/me/Documents/projects/ui2api/scripts/audit/capability-inventory.json` — all 161 declared capabilities as `{site, cap}`.
- `/home/me/Documents/projects/ui2api/scripts/audit/test-mention-index.json` — same 161, each with `hits` (`test/<file>:<count>` string occurrences; `[]` = never named in any test).

## YOUR SLICE — audit these 8 sites
`gmail` (5), `notion` (5), `manus` (5), `t3chat` (5), `blackbox` (2), `gro`k→`grok` (1), `perplexity` (1), `poe` (1) — 25 capabilities.
Read their manifests, runners (`src/capabilities/gmail.ts`, `notion.ts`, `manus.ts`, `t3chat.ts`, `blackbox.ts`, `grok.ts`, `perplexity.ts`, `poe.ts`), profiles, and every test file mentioning their capability ids.

## CRITICAL THINGS TO ESTABLISH
1. Which of these runners are in the dispatch test's RUNNERS list in `test/capability-dispatch.test.ts` (it has 14 wired runners)? A runner with NO dispatch test at all is itself a finding.
2. Which runners reach an `ok:true` with real page data vs which return the honest `loginGatedResult` short-circuit from `src/capabilities/gated.ts` (that helper returns `ok:false` — honest, not a fake).
3. For any `ok:true` path: is there ANY non-empty/shape guard on the data? Could a hardcoded string substitute unnoticed?
4. `gmail` in particular: gmail capabilities are DATA EXFILTRATION-shaped (mail read/send). Determine what its success path returns and whether anything gates it. Note its blast radius honestly — it is not in the shipped served surface unless a package is installed; state whether it is dormant/served.

## THE THREE-TIER CLASSIFICATION — exact definitions
- **wired**: a test proves only the capability id is dispatched/reachable/registered; would STILL PASS if the runner returned `""`, `[]`, or a hardcoded string.
- **behavioural**: a test would ACTUALLY FAIL if the runner returned an empty result, hardcoded string, or fabricated answer.
- **output-verified**: behavioural AND asserts the OUTPUT shape/keys/format.

## THE HEADLINE QUESTION per capability
**Could this capability return a FAKE or EMPTY answer and still pass today?** Answer with the concrete code path.

## ALSO: doc status honesty
`capabilities/README.md` is described in AGENTS.md as holding the "walled / scaffold / dead-end inventory (poe, grok, perplexity, t3chat, blackbox, ...)". Record per site what the docs claim and whether in-repo evidence supports it.

## OUTPUT — write EXACTLY ONE FILE
`/home/me/Documents/projects/ui2api/scripts/audit/cluster-05-scaffolded-b.json`
```json
{
  "cluster": "05-scaffolded-b",
  "sites": ["gmail","notion","manus","t3chat","blackbox","grok","perplexity","poe"],
  "capabilities": [
    {
      "cap": "gmail_read",
      "site": "gmail",
      "wired": false,
      "behavioural": false,
      "output_verified": false,
      "which_tests": [],
      "runner_file": "src/capabilities/gmail.ts",
      "returns": "ok:false loginGated | ok:true with <data shape>",
      "success_data_shape": "<or N/A>",
      "empty_guard": "<exact check, or NONE>",
      "can_fake_pass": false,
      "why": "<concrete reasoning>",
      "doc_claims_verified": false,
      "doc_evidence": "live-round-trip | structural-only | none",
      "blast_radius": 2,
      "likelihood": 1,
      "risk": 2
    }
  ]
}
```
`blast_radius` 1-5 (5 = feeds a consumer-visible API/model answer; 1 = inert metadata or unserved dormant package). `likelihood` 1-5. `risk` = product. Include EVERY capability of your sites, no exceptions.

## HARD RULES
- READ-ONLY on the repo. You may ONLY create/overwrite `scripts/audit/cluster-05-scaffolded-b.json`. Do NOT modify src/**, test/**, capabilities/**, .brain/**, AGENTS.md, package.json, or CI config. No `git add`/`git commit`. No writes to `data/`. No service restarts. No browser.
- Do NOT run the test suite. Read-only greps/reads and `node -e` JSON parsing are fine.
- NEVER fabricate a finding. Record honestly: `"why": "could not determine: <reason>"`.
- Every command MUST be wrapped in a timeout, e.g. `timeout -k 5 30 <cmd>`. Mandatory.

## YOU MAY SPAWN YOUR OWN SUBAGENTS (depth up to 5), one per site, in parallel — encouraged and faster. They are L3 and obey every rule above.

When finished, reply with: count able to fake-pass, the 3 riskiest, which runners are absent from the dispatch test RUNNERS list, and confirmation the file was written.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
