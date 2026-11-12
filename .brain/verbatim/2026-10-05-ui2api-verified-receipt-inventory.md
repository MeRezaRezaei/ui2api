READ-ONLY survey. Repo: /home/me/Documents/projects/ui2api. Set `export TMPDIR=/home/me/.cache/orch/tmp` first. Every command must be wrapped in a real timeout, e.g. `timeout -k 5 60 <cmd>`.

You are LEVEL L2. You owe EXACTLY this survey and NOTHING else. You must NOT edit, create, or delete any file. You must NOT widen scope, must NOT re-plan, must NOT spawn further subagents. Your entire output is the report described below.

GOAL: produce an exhaustive, exact inventory of the `verified` receipts in this repo, so a sibling lane can build a round-trip measurement record.

Do exactly this:

1. Read `src/prompt/registry.ts` enough to know how `packageStatusOf` (around line 521) and `isCompleteVerifiedRecord` (~line 242) and `honestPackageStatus` (~line 258) derive a package's status, and which file they read for `metadata.json`. Report the exact function names + line numbers you relied on.

2. Enumerate every installed capability package that ships a `capabilities/<id>/metadata.json`. For EACH one report a single line in this exact shape:
   `id | declaredStatus | hasVerifiedReceipt(yes/no) | since | via | evidence (first 90 chars, single line)`
   where `hasVerifiedReceipt` is true only if `isCompleteVerifiedRecord` would pass — i.e. `verified` is an object with non-empty string `since`, non-empty `evidence`, non-empty `via`.

3. Count and report: total packages, how many have a complete verified receipt, and the exact list of ids of those that do (sorted).

4. Read `capabilities/README.md`. Report how many table rows match the shape of a site status row (`| id | status |`) and report for each such row the exact id cell and the exact status cell, as `id -> statusCell`. Then report the count of rows, the count of distinct ids, and any id appearing in more than one row.

5. Read `capabilities/model-verification.json`. For each of its 22 records report one line: `model | class | measuredAt | httpStatus | poolAtRequest | hasAnswerText(yes/no) | method`. Report the full set of distinct `class` values with counts. Report the value of `stalenessWindowDays`, `daemonCommit`, and `generatedAt`.

6. Report the sha of HEAD (`git rev-parse HEAD`), and the first 7 chars.

Return your answer as compact plain text — the tables from steps 2, 4, 5 verbatim, plus the counts. No commentary, no summary prose, no recommendations. Do not editorialize; the caller only wants the facts.
