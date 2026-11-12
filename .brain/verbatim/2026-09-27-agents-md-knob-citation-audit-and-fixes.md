Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Three other agents are working in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY `AGENTS.md`. Do NOT touch `README.md`, `docs/**`, any `test/**` file, any `src/**` file, `.brain/`, or any CI config.
You may create ONE new test file `test/knob-table-truth.test.ts` if a gate is warranted (see 4).

## THE STATE — measured by a gate written an hour ago, not guessed

`AGENTS.md` carries a `UI2API_*` environment-knob table with a `read at` column pointing at `file:line`. The repo's stated contract (GOAL 94) is that **"a knob added to the code without a doc row fails the suite."** A new gate, `test/ci-contract-knob-cites.test.ts`, now measures how far the table is from that contract. It found:

1. **`UI2API_XVFB_DISPLAY` is completely undocumented.** It is read by shipped code at `scripts/ops/provision-ui2api-user.sh:27`, with ZERO mentions in `README.md`, `AGENTS.md`, or any `docs/*.md`. The existing `test/env-knob-truth.test.ts` cannot see it: that scan accepts only `.ts|.mjs|.js`, while AGENTS.md's own `UI2API_OS_USER` row cites `scripts/ops/launch-ui2api-chrome.sh:8` — proving the table is MEANT to cover `scripts/ops/*.sh`. **This is a real hole in the stated contract.**
2. **`AGENTS.md:302` cites a file that does not contain the knob at all.** The `UI2API_HEADED` row cites `src/prompt/driver.ts:798`; `driver.ts` has no `UI2API_HEADED` anywhere. Real read sites: `src/prompt/posture.ts:66`, `src/runtime/chrome-daemon.ts:252`, `src/runtime/requirements.ts:505`. A wrong-FILE cite is a lie to the reader, and it is the actionable class.
3. **38 of 61 `read at` cites point at a line that no longer holds their knob** (37 line-only drifts + the one wrong-file cite above). Examples: `UI2API_CHROME_DAEMON_STATE` cited `chrome-daemon.ts:37`, actually 30; `UI2API_DAEMON_PORT` cited `:36`, actually 29; `UI2API_TRUST` cited `generate.ts:33`, actually 41; `UI2API_ATTACH_PORT` cited `http.ts:675`, where the only current occurrence is a COMMENT at 811. The column is decorative — nothing ever checked it.
4. **Three rows cite a bare path with no line** although the column promises `file:line`: `UI2API_CHROME_OWNER_PROFILE`, `UI2API_WIGOLO_ALLOW_REMOTE`, `UI2API_WIGOLO_ALLOW_REMOTE_TOKEN`.
5. **`npm run typecheck` is documented NOWHERE.** It is wired into BOTH CI configs and is a real gate, but AGENTS.md's "Verification before claiming done" section still lists only `npx tsc --noEmit`, and so does `docs/TROUBLESHOOTING.md`. **The human-free chain's own written contract omits a step the pipeline actually runs.** (Note: `docs/TROUBLESHOOTING.md` is NOT yours — report that half, do not edit it.)

## YOUR TASK

1. **Re-measure all of the above yourself** before editing. Do not take these numbers on faith — the count may have moved. Write a THROWAWAY script in /tmp that, for every row: confirms the cited file exists, confirms the file actually contains the knob, and reports the line drift. Give me the real numbers.
2. **Fix the table.** For each row, correct the `read at` cell to the TRUE current read site — the real file, and a real line. Where a knob has SEVERAL read sites, cite the most authoritative one and say so in the cell (the column's value is "where to look first"), rather than pretending there is one. Fix all 38 drifts and the one wrong-file cite; give the three bare-path rows a line. **Do not delete a knob's meaning to make a row fit** — if a row is genuinely obsolete (a knob nothing reads), that is a finding to report, not a silent removal.
3. **Add the missing `UI2API_XVFB_DISPLAY` row** in the correct sorted position, with its real read site and its purpose stated in the same voice as its neighbours. Read what `scripts/ops/provision-ui2api-user.sh:27` actually does with it first, so the row describes the truth.
4. **Decide whether the line-cite needs a GATE, and if so propose it precisely** (you may create `test/knob-table-truth.test.ts`, but ONLY if you conclude it is warranted). The measured tension is real and you must reason it out rather than pick a side by reflex: a strict `line ===` gate would be RED ON ARRIVAL (38 of 61 cites are already wrong) and red again after every unrelated edit that shifts a line — and 60 source files get re-flowed. An always-red gate is noise that teaches the next maintainer to skip the file, which is the failure mode AGENTS.md itself names. So the honest options are roughly: pin the FILE hard (a wrong file is the actionable defect and is the class that actually exists), pin that the cited line is IN RANGE, and MEASURE line-exactness as a disclosed count that must not regress. **State which you choose and why, and if you write the gate, prove each rule red by mutation on the real file and restore it.**
5. **Add `npm run typecheck` to the "Verification before claiming done" section**, in the right place in the chain, since CI runs it. This is the smallest and most valuable edit in the brief: a written contract that omits a step the pipeline runs is how a gate gets "removed" by accident.

## RULES
- Never state a fact you did not measure. Every cell you write must correspond to a real read site you confirmed.
- Do NOT weaken or delete any existing assertion. Do NOT edit any test file other than the one you may create.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- `test/ci-contract-knob-cites.test.ts` (NOT yours) currently allow-lists 6 entries with literal budgets, several of which your fixes will make obsolete: three `.js`-vs-`.ts` cites in `docs/ENGINE.md` (another agent's file — they are fixing those), `src/prompt/trust.ts` in `docs/AUDIT.md` (theirs), `UI2API_XVFB_DISPLAY` (yours), and the `UI2API_HEADED` wrong-file cite (yours). **Report the exact entries that become obsolete and what the replacement text is**, so I can delete them — do not edit that file.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages. A shorthand stage once swept four in-flight agents' files into my commit.

## VERIFY — report REAL numbers
- Your re-measured table numbers: rows, file-correct, line-exact, drifted, wrong-file, obsolete.
- `npm run check:verbatim` and `check:verbatim:goals` → pass.
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- If you wrote a gate: its real `tests`/`pass`/`fail` plus the mutation red output.

## REPORT BACK
- The re-measured table state (numbers, not the brief's numbers).
- Every cell you corrected, with the before and after, and the count.
- The new `UI2API_XVFB_DISPLAY` row verbatim, and what the shell script actually does with the knob.
- Your decision on the gate and its justification — lead with the always-red-gate argument, since that is the real trade-off.
- Obsolete allow-list entries to drop, with replacement text.
- The `npm run typecheck` doc edit, and the `docs/TROUBLESHOOTING.md` half you are NOT allowed to fix (reported only).
- check:verbatim results and both tsc results.
