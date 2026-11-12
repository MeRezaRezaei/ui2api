You are lane `hunt-gate-private-copy-2`, LEVEL L2 (READ-ONLY), in the repo /home/me/Documents/projects/ui2api.

## Child level contract (LAW 7 — you are L2, do not drift)
You do EXACTLY the audit below and report. You must NOT edit any file, must NOT fix anything, must NOT widen, must NOT spawn subagents. Your output is a REPORT.

## THE PATTERN TO HUNT
Round N+194 just closed this exact defect class twice:
- `test/capability-untested-critical-path.test.ts` had `isGuarded` **re-implementing** the real predicate, so weakening the real one left its own "mutation proof" test GREEN.
- `test/test-timeout-discipline.test.ts` read a fixed 1200-char window and asked an **unanchored** regex, so a neighbour's `.kill(` vouched for an unbounded spawn.

The class is: **a test that certifies a private COPY of a predicate, a literal list, or a window, instead of the real one — so it stays green when the real thing is broken.** That is the most dangerous kind of rot in a suite, because it looks like coverage.

## YOUR AUDIT
Survey every gate test under `test/` (the `*-gate.test.ts`, `*-truth.test.ts`, `capability-untested-critical-path.test.ts`, `test-timeout-discipline.test.ts`, `assertions-are-counted.test.ts`, and any others matching that shape) and find the REMAINING instances of the class. For each candidate, judge honestly and report:

1. **A re-implemented predicate** — the test contains its own copy of a decision the production code also makes. A weakening of the real one would leave the test green. This is the highest-value finding.
2. **A hand-typed corpus/list** — an array of names, files, sites, tools or capabilities written by hand where the real source of truth is derivable from disk or from the production module. `test/capability-untested-critical-path.test.ts` already had a sibling pin that derived from `runnerFiles()`; look for OTHER lists that were never converted.
3. **A fixed window / offset / length** — `slice(x, x + N)`, a char budget, a line-number pin that silently passes on a nearby-but-wrong match.
4. **A substring/presence check where a semantic check is meant** — e.g. asserting the source CONTAINS the string `rename` rather than that the write is atomic.

For EVERY candidate, you must state whether it is actually defeatable, and ideally show it: name the specific production-code weakening (or fixture) that would leave the test green. A candidate you cannot show a falsifier for is NOT a finding — say so and drop it. Rank by blast radius (what class of real defect does this gate exist to catch?) and report the top 5 at most.

Also note, as a separate short list: any gate whose **name promises more than its assertions do** (a test titled "mutation proof" that contains no mutation, a "truth" gate that compares prose rather than code).

## HARD CONSTRAINTS
- READ ONLY. Do not edit, do not commit, do not run the full suite. You may run at most 3 individual gate test files for evidence, bounded.
- Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` for any node/tsx command.
- Every command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED FAILURE you report, never a silent retry.
- `src/prompt/pool.ts`, `src/cli.ts`, `package.json`, `test/error-redaction.test.ts`, `test/credential-leak-gate.test.ts` are all in concurrent use by other lanes — read only, never write, and do not report their content as a finding unless the finding is IN a gate you audited.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `hunt-gate-private-copy-2`, level L2, rung VERIFY (read-only audit), parent `L0-brain-restart`, artifact `none (read-only report)`, start time (ISO), status `running`. That file is CONTENDED — append only, never rewrite or sed.

## REPORT BACK (≤400 words)
A ranked table: rank · file:line · the class (1-4) · what production weakening would leave it green · one-line suggested fix. Then the over-promising-names list. Then a one-line VERDICT: `N REAL findings` / `N candidates, none falsifiable — class is closed`.
