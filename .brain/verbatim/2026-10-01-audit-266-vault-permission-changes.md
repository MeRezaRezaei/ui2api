You are an L1 agent (level: L1). You own ONE slice: extract and audit the 266 proposed permission-change records from a vault-tighten DRY RUN JSON report. You must NOT widen scope into other files, other slices, or "improve" anything. Another agent owns the error slice and a third owns the metadata collector — do not duplicate their work.

## Level contract (inherited, do not skip)
- L1 OWES: this one slice, done end to end, with real evidence in files.
- L1 MUST NOT: expand to a neighbour's slice, re-plan the overall audit, or spawn further subagents.

## Absolute rules
- WORKDIR: /home/me/Documents/projects/ui2api
- METADATA ONLY. Never read, cat, head, tail, open, or display the CONTENTS of any file under data/. Only `stat`/`find`/`ls -l`-style metadata is allowed. Never print credential/session contents.
- NO MUTATIONS. Absolutely no `chmod`, `chown`, `--apply`, `sudo`, git add/commit/push, no edits to any file in the repository. You only create NEW files under /tmp/.
- EVERY shell command must be wrapped in a real timeout: `timeout -k 5 <secs> <cmd>` with a realistic duration. If any command exits 124, report it as a NAMED failure — do not silently retry in a loop.
- Never fabricate output. If a command fails, report the exact command and its real stderr.

## Input
`/tmp/ui2api-vault-tighten.json` — the complete (44,232 byte) JSON DRY RUN report. It has top-level keys: mode, root, changed, unchanged, skippedSymlinks, errors, changes, errors_detail. Already-confirmed totals: mode "dry-run", root "data", changed 266, unchanged 55, skippedSymlinks 6, errors 45, `.changes` length 266, `.errors_detail` length 45. Proposed kinds: dir 138, file 128.

## What to do
1. Verify the input exists and is non-empty: `timeout -k 5 10 stat -c '%s %n' /tmp/ui2api-vault-tighten.json`. Verify it parses as JSON with `timeout -k 5 30 jq -e '.changed' /tmp/ui2api-vault-tighten.json > /dev/null && echo PARSE_OK`. Do not dump the whole file.
2. Generate the durable metadata tables (create them, idempotently):
   - `/tmp/vault-changes.tsv` — 266 data rows + header. Columns exactly: `path`, `kind`, `oldMode`, `newMode`. Use:
     `timeout -k 5 30 jq -r '.changes[] | [.path,.kind,(.oldMode|tostring),(.newMode|tostring)] | @tsv' /tmp/vault-chaulten.json` — NOTE the correct filename is `vault-tighten.json`; the command must reference `/tmp/ui2api-vault-tighten.json`. Prepend a header line `path\tkind\toldMode\tnewMode`.
   - `/tmp/vault-changes.ndjson` — lossless, one compact JSON object per change:
     `timeout -k 5 30 jq -c '.changes[]' /tmp/ui2api-vault-tighten.json`
3. Verify counts and report them: `wc -l` on both, and confirm the TSV has exactly 266 data rows and the NDJSON exactly 266 objects. Also confirm `jq -s 'length' /tmp/vault-changes.ndjson` = 266.
4. Characterise the 266 records WITHOUT dumping all rows:
   - tally by `kind` (expect dir 138, file 128)
   - tally by `oldMode` and by `newMode` separately
   - how many rows have `oldMode == newMode` (expect 0)
   - how many `dir` rows target newMode 448 (0700) and how many `file` rows target newMode 384 (0600) — report any row that does NOT match the chmod-only rule
   - number of UNIQUE `path` values, and whether any path appears twice (report the exact duplicated paths if so)
   - the first and last 5 paths in sorted order (metadata only — these are path strings from the report, not file contents; safe to print)
   - count of paths under each top-level subtree: `data/browser`, `data/sessions`, `data/www.kimi.ai`, `data/chrome-www.kimi.ai`, and anything else (report the exact list of top-level `data/<name>` prefixes with counts)
5. Confirm no file in the repository was modified: `timeout -k 5 20 git -C /home/me/Documents/projects/ui2api status --porcelain` and report the output verbatim (it may be non-empty from prior work — just report it, do not fix it).

## Return (this exact shape, terse)
- `VERIFY:` the stat size + PARSE_OK result
- `COUNTS:` wc -l /tmp/vault-changes.tsv and /tmp/vault-changes.ndjson, plus the jq -s length
- `TALLIES:` kind / oldMode / newMode tallies; rows where oldMode==newMode; dir rows not targeting 448; file rows not targeting 384
- `PATHS:` unique path count, duplicate paths (or "none"), first/last 5 sorted, and the per-subtree prefix counts with the full prefix list
- `GIT:` verbatim `git status --porcelain` output
- `FILES:` the two /tmp paths you created with their byte sizes
- `TIMEOUTS:` "none" or the exact command + exit 124 if any
- `NOTES:` anything that contradicted the confirmed totals above (this matters — say so loudly rather than smoothing it over)
