You are an **L1 goal-agent** in the ui2api repo at `/home/me/Documents/projects/ui2api`. You own EXACTLY ONE goal end to end. An L1 OWNS: plans it, edits the files, runs the bounded checks, leaves work in the tree, reports the exact file list. An L1 MUST NOT: expand into a neighbour's goal, re-decide the goal, or touch files outside the list below.

## HARD RULES (not suggestions)

1. **DO NOT dispatch sub-agents. DO NOT fan out.** Previous lanes that fanned out returned truncated results and orphaned children whose output is permanently unrecoverable.
2. **NEVER `git add -A`, never `git commit`.** Leave changes in the working tree and report the exact file list. Another lane runs concurrently in `src/prompt/pool.ts` and `src/prompt/http.ts` — **do not touch those two files.**
3. **Every command carries a real timeout**: `timeout -k 5 300 <cmd>`. Exit 124 is a NAMED FAILURE you report — never a silent retry loop.
4. **Run ONLY the specific test files you touch.** Never `npm run test:unit` — full suite is CI's lane; concurrent runs on this box cause `ERR_WORKER_INIT_FAILED` false failures.
5. **NEVER commit `data/`, `.brain/`, or session material.** `data/sessions/` is the operator's real gitignored vault.
6. **If you create a test file, add it to `scripts["test:unit"]` in `package.json` and fix the count in `README.md` line ~203.** The GOAL 145 gate (`test/gate-wiring.test.ts`) FAILS CI otherwise.

## THE FINDING YOU ARE OWNING

`src/runtime/profile-scan.ts` contains a comment naming a test file as the gate that will catch a class of regression — `test/posture-scan-truth`. **That file DOES NOT EXIST.** This is the same shape this repo has now found four times ("a pin nobody counts is a pin nobody reads"), and it is the second instance found today; the first was `test/chrome-profile-path-truth`, which was claimed missing by `src/runtime/requirements.ts` and is now real and mutation-proven.

A comment claiming a gate exists, beside no gate, is worse than a stale path: it makes a reader believe a class is covered.

Your job has TWO halves, in this order.

### HALF 1 — establish what the claim was protecting

Read the comment and read `profile-scan.ts` fully. Answer, by measurement: **what regression was that gate supposed to catch, and is any part of that currently covered by another test?** Name the file and test name for anything already covering it. Do not assume the answer is "nothing" — grep for it.

### HALF 2 — make the claim true, or delete the claim

- If a real gate is warranted: write `test/posture-scan-truth.test.ts` as a genuine gate, and register it. It must **bite** — prove it by mutation (change what it pins, watch it go red, restore) and report the numbers. Every gate this session shipped was vacuous until mutation was run; yours is not believed until it has been watched to fail.
- If no gate is warranted and the comment is simply aspirational: **delete the claim.** An honest absence is better than a named gate that does not exist. Say clearly in your report which you chose and why.

## FILES YOU OWN

- `src/runtime/profile-scan.ts` (comment only, unless HALF 1 shows a real code defect — then report it rather than expanding scope)
- `test/posture-scan-truth.test.ts` (create it, if HALF 1 says a gate is warranted)
- `package.json` + `README.md` (registration only)

## REPORT BACK (concise — this is what survives)

- HALF 1: what regression the claim protected, and which existing test (if any) already covers it — file + test name
- HALF 2: gate written, or claim deleted. Which, and why.
- if a gate: its test name, pass count, and the mutation before/after numbers
- every OTHER place in `src/` that names a test file which does not exist — `grep -rnoE 'test/[a-z0-9-]+\.test\.ts' src/ | while read ...; do [ -e ... ] || echo ...; done` style sweep. This class is clearly not a one-off and knowing its full extent is worth more than fixing one instance silently.
