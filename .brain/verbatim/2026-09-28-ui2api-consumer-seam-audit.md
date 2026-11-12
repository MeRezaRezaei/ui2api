You are auditing /home/me/Documents/projects/ui2api (a TypeScript project). Child level: L2. You own ONE slice of a read-only audit plus writing ONE new report file. Do NOT re-plan, do NOT widen scope, do NOT touch any file outside your report.

## THE DOCTRINE THIS PROJECT LIVES BY
This project drives REAL websites with the user's real browser session. Absolute rule: **never fabricate traffic, never synthesize an answer.** The worst possible defect is a capability runner that returns a plausible-looking FAKE answer and passes every existing gate.

## YOUR SLICE — the CONSUMER SEAMS (this is the most important cluster in the whole audit)
Audit these 4 sites: `adapta` (1), `google-ai-search` (1), `venice` (6), `xiaomimimo` (3) = 11 capabilities. `xiaomimimo` is also partly covered elsewhere, that is fine — your focus is the CONSUMER side.

**Your primary job is the daemon/consumer seam**, not the individual runners. The runners are a means; the question is: if a runner returns a FABRICATED or EMPTY `ok:true`, what happens downstream, and would anything catch it?

Read and analyse:
- `src/prompt/http.ts` — the `/capability/<site>`, `/prompt`, `/v1/chat/completions`, `/v1/models`, `/registry` routes.
- `src/prompt/registry.ts` — `defaultChatProfiles()`, `defaultChatSurface()`.
- How an `{ok:true, data:<empty>}` capability result is turned into an HTTP response and into an OpenAI-style chat completion. Is the empty data passed through verbatim? Is there any validation of the answer before it is served as a model answer?
- `src/generator/*` (generated MCP/ACP/PHP clients) — do they trust runner data?

For EACH route/consumer surface answer:
1. If a runner returned `{ok:true, data: ""}` or `{ok:true, data: {rows: []}}`, would the daemon serve that as a successful answer to the caller? YES/NO, with the exact code path and line references.
2. Is there ANY validation, non-empty check, or shape check between runner return and consumer response?
3. Would `stream:true` replay an EMPTY answer as a valid SSE completion (i.e. an empty-but-successful model response to an LLM client)?

## ALSO audit the 11 capabilities in your slice with the same rigour as other clusters:
- `venice` is a served chat package (6 caps). `adapta`, `google-ai-search` are documented as walled/dead-end. `xiaomimimo` is documented as a DNS dead-end.
- Use the three tiers: **wired** (test proves only dispatch/reachability — would still pass with `""`/`[]`/hardcoded), **behavioural** (test would actually FAIL on empty/hardcoded/fabricated), **output-verified** (behavioural AND asserts output shape/keys).
- Per capability: could it return a FAKE or EMPTY answer and still pass today?

## KEY EXISTING GATES to read first
- `test/no-fabricated-traffic.test.ts` — I have read it. It ONLY forbids `page.request.fetch` / out-of-page APIRequestContext in the replay seam. It does NOT validate any capability runner's returned answer. Note this precisely.
- `test/mutating-capability-postcondition.test.ts` — covers MUTATING verbs only, via source analysis.
- `test/capability-dispatch.test.ts` — 14 RUNNERS, wiring only.
- `test/openai-surface.test.ts`, `test/v1-surface-agreement.test.ts`, `test/no-internal-error-echo.test.ts` — do any of these actually exercise a capability result with a non-empty/empty payload? Determine what they really assert.

## OUTPUT — write EXACTLY ONE FILE
`/home/me/Documents/projects/ui2api/scripts/audit/cluster-06-consumer-seam.json`
```json
{
  "cluster": "06-consumer-seam",
  "sites": ["adapta","google-ai-search","venice","xiaomimimo"],
  "consumer_findings": [
    {
      "surface": "POST /capability/<site>",
      "file": "src/prompt/http.ts",
      "line": 123,
      "empty_ok_true_passes_through": true,
      "validation_present": "NONE",
      "explanation": "<exact code path>"
    },
    {
      "surface": "POST /v1/chat/completions (stream:true)",
      "file": "src/prompt/http.ts",
      "line": 0,
      "empty_ok_true_passes_through": true,
      "validation_present": "NONE",
      "explanation": "<does an empty answer get served as a successful SSE completion?>"
    }
  ],
  "capabilities": [
    {
      "cap": "venice_chat",
      "site": "venice",
      "wired": true, "behavioural": false, "output_verified": false,
      "which_tests": [],
      "runner_file": "src/capabilities/venice.ts",
      "success_data_shape": "<or N/A>",
      "empty_guard": "<exact check, or NONE>",
      "can_fake_pass": true,
      "why": "<concrete path by which a fake/empty answer still passes, through to the consumer>",
      "doc_claims_verified": false,
      "doc_evidence": "live-round-trip | structural-only | none",
      "blast_radius": 5, "likelihood": 4, "risk": 20
    }
  ]
}
```
Include EVERY capability of your 4 sites, no exceptions. Be exhaustive on `consumer_findings` — cover /capability, /prompt, /v1/chat/completions (both stream and non-stream), /v1/models, /registry, and the generated clients.

## HARD RULES
- READ-ONLY on the repo. You may ONLY create/overwrite `scripts/audit/cluster-06-consumer-seam.json`. Do NOT modify src/**, test/**, capabilities/**, .brain/**, AGENTS.md, package.json, or CI config. No `git add`/`git commit`. No writes to `data/`. No service restarts. No browser. Do NOT start the daemon or call any live endpoint.
- Do NOT run the test suite. Read-only greps/reads and `node -e` JSON parsing are fine.
- NEVER fabricate a finding. Record honestly: `"explanation": "could not determine: <reason>"`.
- Every command MUST be wrapped in a timeout, e.g. `timeout -k 5 30 <cmd>`. Mandatory.

## YOU MAY SPAWN YOUR OWN SUBAGENTS (depth up to 5) — e.g. one for the http.ts seam and one for the generators, in parallel. Encouraged. They are L3 and obey every rule above.

When finished, reply with: whether an empty ok:true from a runner reaches a consumer as a success (the single most important answer), the 3 riskiest capabilities, and confirmation the file was written.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
