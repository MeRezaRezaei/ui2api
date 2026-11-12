YOU ARE A LEVEL-2 READ-ONLY PROBE AGENT. Your ONLY job is to investigate and REPORT evidence. You must NOT create, edit, move, or delete ANY file in the repository. You must NOT run git commit / git add / git push. You must NOT run npm test, npm run test:unit, or launch any browser.

Repository: /home/me/Documents/projects/ui2api (branch main, a concurrent agent is editing AGENTS.md — never touch it).

HARD RULE (LAW 3): every shell command you run MUST be wrapped in a real timeout, sized to its expected duration, e.g. `timeout -k 5 20 <cmd>`. Exit code 124 is a reportable failure, not something to retry silently.

GOAL — establish the exact ground truth of the capability-package metadata + manifest inventory, and explain a discrepancy:

TASK A1. Enumerate every file directly under `capabilities/` and classify each entry as DIRECTORY vs FILE. I already believe it is 37 top-level entries = 34 directories + 3 markdown files (CAPTURE-RUNBOOK.md, README.md, provider-catalog.md). Confirm or correct this with a real listing.

TASK A2. Enumerate every `capabilities/*/manifest.json`. Confirm the count is 33 and name the one capability directory that has NO manifest.json.

TASK A3. Enumerate every `capabilities/*/metadata.json`. I believe the count is 10, for: araprat, deepseek, duckduckgo, gemini, gmail, kimi, tencent-aistudio, xiaomimimo, youtube, zenmux. Confirm or correct.

TASK A4. Dump the FULL JSON of every one of those 10 metadata.json files, unedited.

TASK A5. For those same 10 packages, dump the FULL JSON of each manifest.json, unedited.

TASK A6. CRITICAL DISCREPANCY TO EXPLAIN: a previous probe reported that metadata.json has a BLANK `name` and a BLANK/absent `url` for every package. Determine the truth. For each of the 10 metadata.json files, state explicitly: is `name` present and non-empty? what is its exact value? Is `url` present? is it a string? is it empty? Use `jq -c` style extraction or a bounded node one-liner, and show the raw evidence. Also determine whether `url` might be nested (e.g. metadata.url vs manifest.url) and whether metadata.json encodes the id/url under different key names. Do not guess — show the bytes.

TASK A7. Now read `scripts/validate-registry.mjs` in full. Quote, with exact line numbers, every assertion that validates `metadata.json`: the required-keys list (CORE_REQUIRED or similar), any name check, any url check, any type checks, any conditional logic. State for each assertion whether it is SATISFIED, VIOLATED, or UNREACHABLE for the real files on disk. If an assertion is unsatisfiable given real files, that is the finding — report it plainly with evidence.

TASK A8. Also report: does `manifest.json` itself carry `name` and `url`, and are they non-empty for all 33? Use a bounded script to list any manifest where name or url is missing/empty/non-string.

DELIVERABLE: a compact report with (1) the verified counts, (2) the full 10 metadata.json contents, (3) a per-file table of name/url for those 10, (4) a per-assertion table for validate-registry.mjs metadata validation with line numbers and SATISFIED/VIOLATED/UNREACHABLE verdicts, (5) any manifest missing/empty name or url. Quote raw evidence for every claim. Do not propose code changes; just report facts with file:line.
