READ-ONLY MEASUREMENT SUBTASK. Repo: /home/me/Documents/projects/ui2api. You may NOT edit ANY file in the repo. You may NOT run `git add`/`git commit`. You may NOT run the full test suite. You may create throwaway scripts ONLY under /tmp/u2a-inv/slice-b/ (create it). Do NOT launch a browser. Do NOT start any daemon/server that outlives your script. BOUND EVERY command: `timeout -k 5 <secs> <cmd>`. Use `npx tsx` for TS.

## Question
`src/registry/install.ts:57-58` declares:
  const REQUIRED_FILES = ["metadata.json", "manifest.json"];
  const OPTIONAL_FILES = ["profile.json", "session.lock.json", "CAPABILITIES.md"];

Compare that against TWO authorities and MEASURE drift:
(A) the required/optional package file set declared in `scripts/validate-registry.mjs` (READ it — look at roughly lines 5-25 and 60-70, and grep it for every filename literal like "metadata.json", "manifest.json", "profile.json", "session.lock.json", "CAPABILITIES.md", "action-map.json").
(B) the REAL on-disk file set in `capabilities/*/` package dirs (glob `capabilities/*/*` and list unique basenames, plus the full per-file inventory).

## Deliver, with REAL QUOTED COMMAND OUTPUT for every number
1. The exact set from install.ts (REQUIRED and OPTIONAL, separately).
2. The exact set from validate-registry.mjs, with file:line for each literal, and whether it is `export`ed or inline/const-local. Answer explicitly: could install.ts `import` it today? Quote the export statement or the absence of one.
3. The unique set of real basenames present across `capabilities/*/` — quote the actual command output (e.g. an `ls`/`find` with counts). Note any file present on disk that is in NEITHER list (e.g. README.md, provider-catalog.md, recipes/*.json) and any list entry absent from disk.
4. MEASURED DRIFT COUNT install.ts-vs-validate-registry.mjs, and install.ts-vs-on-disk. Define the comparison precisely (e.g. symmetric difference of the two sets) and print the symmetric difference explicitly. If the drift is 0, say 0 plainly and print the empty diff.
5. Whether a `recipes/<cap>.json` key is in either static list (it is manifest-driven, not listed) — state that explicitly.
6. Per file, print a table row: filename | in install.REQUIRED | in install.OPTIONAL | in validator(required) | in validator(optional) | present on disk in N of M capability dirs.

Quote real output. Do not guess any number. If a file's presence differs per package dir (e.g. only some have profile.json), say so with the count out of M and name which dirs.
