READ-ONLY AUDIT. Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test).

HARD RULES (violating any = failure):
- You must NOT modify, create, or delete ANY file. No edits, no writes, no redirects into the repo.
- NO git commands of any kind.
- Do NOT run the full test suite. Do NOT run a browser. Do NOT write to data/.
- Every shell command MUST be wrapped in a real timeout: `timeout -k 5 <secs> <cmd>`, sized to the command's real expected duration (grep/read = 10-30s). Exit 124 is a named failure you report, never a silent retry.
- Read-only greps/reads/`wc`/`nl` only. `npx tsx` is FORBIDDEN (it can write caches). Plain `node -e` reading files is fine.

YOUR SLICE (child level L3 — do exactly this narrow thing, do NOT widen, do NOT re-plan, do NOT spawn further agents):
Inventory EVERY "verified" claim in the per-site capability package data + prose files. Specifically scan:
- capabilities/<site>/CAPABILITIES.md  (all 34 site dirs)
- capabilities/<site>/metadata.json
- capabilities/<site>/manifest.json
- capabilities/<site>/session.lock.json
- capabilities/<site>/recipes/*.json
- capabilities/README.md
- capabilities/provider-catalog.md
- capabilities/CAPTURE-RUNBOOK.md

Find every case-insensitive occurrence of: `verified`, `VERIFIED`, `live-verified`, `live verified`, `proof`, `PASS <number>`, `full-surface`, `ALL_OK`.

For EACH claim produce a row:
  capability-id | site | file:line | the exact quoted line (trim, keep verbatim) | claim kind (one of: live-verified / prose-evidence / stub-not-verified / structural)

Rules for extracting the capability-id:
- If the line names a capability id (e.g. `duckduckgo_web_search`, `youtube_search`, `tencent_aistudio_chat`) use exactly that.
- If the claim is at site scope (e.g. "FULL-SURFACE VERIFIED ... headed Xvfb ALL_OK=true" for a whole site) expand it into the LIST of that site's capability ids from its manifest.json `capabilities` array — report it as a site-scoped row per capability, marked claim kind `site-scoped-claim`.
- Ignore occurrences in test/fixtures/** (another slice covers fixtures).

Also report, for each site dir, whether the site has a metadata.json at all and what `verified*` / `status` fields it carries (quote them).

OUTPUT FORMAT — compact markdown only, no prose preamble:
1. A markdown table: `capability-id | site | file:line | claim kind | quoted line (escaped, no pipes)`
2. A bullet list of "date-stamped / proof-number evidence sentences" — quote each in full with file:line. These are the ones that are pure prose.
3. A count summary: total claims by claim kind, per site.

Be EXHAUSTIVE and precise with line numbers. Quote verbatim. Do not summarize away rows.
