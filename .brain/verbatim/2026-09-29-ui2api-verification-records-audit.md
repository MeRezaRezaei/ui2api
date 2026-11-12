READ-ONLY investigation in /home/me/Documents/projects/ui2api. Do NOT edit, commit, run tests, restart services, or write to data/. Wrap any command in `timeout -k 5 <secs>`.

TASK: Report EXACTLY what machine-readable per-model/per-site VERIFICATION records exist on disk right now.

1. `ls capabilities/` — report the real list.
2. Read 3 real manifest.json files fully (pick a verified one e.g. deepseek, kimi, duckduckgo; plus one unverified e.g. poe or zenmux). Quote their fields VERBATIM — especially any `status`, `verified`, `verifiedAt`, `capturedAt`, `source` fields.
3. Read capabilities/*/session.lock.json for the same 3 and quote fields (hash, capture date, source, verified?).
4. Check whether capabilities/*/metadata.json exists at all (`ls capabilities/*/metadata.json`); if yes quote one.
5. Grep the whole repo for a dated verification record: `grep -rn "verifiedAt\|verified_at\|lastVerified\|verified-2026\|verified 2026" capabilities/ src/ test/ docs/ .brain/ 2>/dev/null | head -60`. Also `ls -la .brain/` and check for any JSON/CSV/markdown that is a machine-readable verification table.
6. Check docs/ for a verification doc: ls docs/ and grep for a per-site verification table. Is it prose or structured (a table/markdown)?

DELIVER: (a) the real ls output; (b) 3 verbatim manifest excerpts; (c) verbatim session.lock.json excerpts; (d) a definitive statement: does a machine-readable dated per-model verification record EXIST on disk, or is verification only prose in docs/AGENTS.md? If partially — say exactly which field, which files, what format. Quote real lines.
