Read-only SEARCH in /home/me/Documents/projects/ui2api. Report only; edit nothing. Do NOT edit README.md, .gitlab-ci.yml, or anything — you are read-only.

Your slice: COUNT and FORMAT claims in the DOCS that the code could compute.

In scope for READING: AGENTS.md, CHANGELOG.md, CONTRIBUTING.md, SECURITY.md, VERBATIM.md, docs/*.md, .agents/skills/ui2api/**, .github/workflows/*.yml, .gitlab-ci.yml. Do NOT read .brain/**.

Method:
1. Grep docs for numeric claims: `\b\d+ (capabilit|package|site|sites|chat|builtin|runner|column|knob|env|word|class|test|suite|verb|account|endpoint|route)`.
2. For each claim, DERIVE the truth and compare. Run this existing recipe (AGENTS.md documents it) bounded: `timeout -k 5 120 npx tsx -e '...'` using defaultChatProfiles from src/prompt/registry.ts and BUILTIN_PROFILES from src/profile/profile.ts. Also count `ls capabilities | wc -l` vs how many have manifest.json, and count the UI2API_* knob-table rows in AGENTS.md.
3. Find FORMAT/column-order/layout statements asserted in 2+ docs (knob table columns, GET /registry shape, capabilities/<id>/ layout, commit-map orientation in docs/RECONSTRUCTION-RUNBOOK.md).

Report per candidate: FACT (quoted claim + file:line), OWNERS (2+ required; say "single owner" and drop otherwise), MEASURED TRUTH + the command that derived it, DRIFT (concrete code edit that silently falsifies the doc), RANK, VERDICT REAL/WEWEAK.

ALSO report which counts are ALREADY machine-pinned, naming the test: check test/doc-numbers-truth.test.ts, test/doc-unverifiable-counts.test.ts, test/env-knob-truth.test.ts, test/ci-contract-knob-cites.test.ts, test/generated-doc-truth.test.ts, test/function-doc-truth.test.ts, test/registry-doc-truth.test.ts, test/site-status-truth.test.ts. Those are NOT candidates.
Negative results are valuable. No padding. Every command `timeout -k 5 <secs> <cmd>`.
