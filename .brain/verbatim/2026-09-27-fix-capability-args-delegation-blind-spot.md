Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Four other agents are working in this tree concurrently.

## OWNERSHIP
You own: `scripts/derive-capability-args.ts`, and you may create `test/derive-args-*.test.ts` and edit `capabilities/*/manifest.json` if the evidence demands it. Do NOT edit any EXISTING other `test/*.test.ts`, nor `src/**`, nor `docs/`, nor `.brain/`, nor `AGENTS.md`/`README.md`. If a fix needs one of those, report instead.

## THE DEFECT YOU INHERIT — a real, measured blind spot in the derivation everything trusts

`scripts/derive-capability-args.ts` is the authority for every capability's arg contract in this project. Per the repo's own record (GOAL 139): the registry used to GUESS arg contracts from a capability-id regex, the guesses were wrong in ways a consumer pays for, so a derivation script was written that parses each runner's `run()` dispatch (methods, grouped `case` labels, bare module functions, inline honest refusals) and transcribes the `args.X` reads — "so the result is a copy of the handling code, not an opinion". It reports **161 rows, 0 guesses, 0 unresolved**, and every served tool carries `argsDeclared: true` so a consumer can REFUSE a fabrication.

**The derivation misses DELEGATION.** The concrete measured instance, found by an independent agent an hour ago:
- For `deepseek_web_search`, the script derives an EMPTY arg set `{}`.
- But `src/capabilities/deepseek.ts:314` reads `args.state` — inside a helper (`flipToggle`) that `webSearch` DELEGATES to.
- So a capability whose runner genuinely reads an arg is reported as reading none, and its manifest is generated from that report.

That agent deliberately did NOT align the manifest to `{}`, because doing so would have been a fabrication — it correctly refused. The delegation blind spot is real and unfixed.

## YOUR TASK

1. **Characterise the blind spot precisely and MEASURE it.** Read `scripts/derive-capability-args.ts` and work out exactly which `args.X` reads it can miss:
   - reads inside a helper function the capability's method delegates to (the known case),
   - reads inside a module-level function it calls,
   - reads inside a class method reached via an object,
   - reads inside a callback/anonymous function,
   - reads behind a dynamic/computed property access.
   Then MEASURE THE BLAST RADIUS: for every one of the 161 capabilities, determine whether the derived set is complete. Write a THROWAWAY script in /tmp (NOT in the repo) that, for each capability, collects the runner's full set of `args.<name>` reads by whole-file scan and DIFFS it against the script's derived set. **Report the exact number of capabilities affected and list them.** If the number is zero beyond the known case, say so plainly — that is a real, valuable result and I would rather know it than assume.
2. **Fix the derivation so it sees delegation**, following the repo's own idiom rather than inventing a mechanism. The bar: a derived contract must be a faithful copy of what the runner reads, so a consumer can trust `argsDeclared: true`. A fix that merely widens the regex and starts reporting args that are NOT read would be worse than the bug — it would put `argsDeclared: true` on a fabrication, which is the exact failure this script exists to prevent. **So the fix must be conservative in the right direction: report MORE only when the read is genuinely reachable, and keep reporting nothing rather than guessing.**
3. **Decide what happens to the affected manifests.** If the corrected derivation yields args for capabilities whose manifest currently declares none:
   - the manifest is GENERATED-DATA-adjacent: decide whether it should be regenerated (`node --import tsx scripts/derive-capability-args.ts` and whatever its write mode is — read the script to find out), or left alone with a named note.
   - **Regenerating changes 161 packages' advertised contracts and therefore every generated consumer.** That is a large, consumer-visible change. Measure exactly how many manifests would change and what changes, then make the call on evidence and STATE IT as a breaking-change assessment, not a quiet edit.
   - If a capability's runner genuinely reads nothing, the correct answer stays "declares nothing" — do NOT add a schema to look complete.
4. **Pin the fix** inside a real top-level `test(...)`: the derivation must agree with a whole-file `args.<name>` scan of each runner, so the blind spot cannot reopen. **Check `test/registry-args-drift.test.ts` first** — it re-derives and compares `capabilities/*/manifest.json`; if it already covers this, extend it rather than adding an overlapping gate (you may NOT edit it — report instead). Prefer a new focused gate if the existing one cannot express this.
5. **PROVE IT.** Mutation: break a runner's delegation (or a manifest) and show the gate goes red, then restore. Capture real red output.

## RULES
- **Never fabricate a contract.** This is the single most important rule: the whole point of `argsDeclared` is that a consumer can REFUSE a fabrication. Reporting an arg the runner does not read is worse than reporting none.
- Do NOT weaken or delete an existing assertion.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- New pins inside real top-level `test(...)` — never inside a bare `describe` body.
- If the honest answer is "the fix is too risky for this pass", deliver the MEASUREMENT plus a pin that makes the blind spot VISIBLE and fails loud, and say that is what you did. A named, measured, gated known-gap is an acceptable deliverable; a confident wrong fix is not.
- Do not run the full suite (CI runs it in the background now). Do not launch a browser. Do not commit.

## VERIFY — report REAL numbers
- The blast-radius measurement: how many of 161 capabilities are affected, listed.
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- Your gate(s): real `tests`/`pass`/`fail`.
- `node --import tsx scripts/derive-capability-args.ts --json` before and after your fix, with the row-count and a concrete before/after row for an affected capability.
- Mutation: real red output + confirmation you restored it.

## REPORT BACK
- The exact shape of the blind spot and the measured blast radius. Lead with the number.
- What the corrected derivation now reports for the known `deepseek_web_search` / `args.state` case.
- Your decision on the manifests, with the breaking-change assessment stated plainly.
- Whether an existing gate already covered this, and what you added or why nothing new was needed.
- The diff, the pin, its mutation proof, all real counts, both tsc results.
- Anything that contradicts this brief.
