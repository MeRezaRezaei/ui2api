Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Another agent is working in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY `test/test-timeout-discipline.test.ts` and `test/host-independence-gate.test.ts`. Do NOT touch anything else.

## THE FAILURE — measured on GitLab CI, pipeline 218, job 437

The full unit suite ran **1299 tests / 1292 pass / 2 fail**. One of the two failures is yours:

```
✖ every subprocess/network call in test/ is bounded (timeout or a kill) (11.95ms)
  test/test-timeout-discipline.test.ts:73
  AssertionError:
    actual: [
      'test/host-independence-gate.test.ts sync-call#1 (needs timeout)',
      'test/host-independence-gate.test.ts sync-call#3 (needs timeout)',
      'test/host-independence-gate.test.ts sync-call#4 (needs timeout)',
      'test/host-independence-gate.test.ts sync-call#5 (needs timeout)',
      'test/host-independence-gate.test.ts sync-call#6 (needs timeout)',
      'test/host-independence-gate.test.ts async-call#1 (needs timeout or signal)',
    ]
    expected: []
  operator: 'deepStrictEqual'
```

**Read this carefully, because the two gates are BOTH right and they disagree about one thing: whether a string is code.**

`test/host-independence-gate.test.ts` is a new gate that scans `test/**` for host-coupling. It necessarily contains every forbidden shape **as literal string data** — the rule table (`"ldconfig"`, `"fc-list"`, `"os.userInfo()"`), the synthetic inputs its self-tests feed the predicates, and the allow-list reasons. Those strings are DATA the gate matches against, not calls it makes.

`test-timeout-discipline.test.ts` (yours, and predating it) scans for subprocess/network calls lacking a bound. It is correctly enforcing a real rule — that gate exists because an unbounded call once hung the suite for 900–1800s. But it is reading the other gate's **string fixtures** as if they were call sites.

## YOUR TASK

1. **Establish which gate is wrong, with evidence — do not assume it is yours.** Read `test/test-timeout-discipline.test.ts` and look at exactly what it flags in `host-independence-gate.test.ts`. If those occurrences really are strings, the timeout gate's SCAN is the defect. If any of them is a genuine unbounded call the new gate actually makes, then the new gate is the defect and the fix belongs there. Report which, per occurrence, with file:line.
2. **Fix the SCAN, not the rule.** The rule — every real subprocess/network call in `test/` must be bounded by a timeout or a kill — is correct and must keep its teeth. The fix is to make the scan distinguish code from string data, which the sibling gate already solved: it uses a **character state machine** to strip comments, and it keeps TWO VIEWS per line (raw text, where the signal IS a string, versus `codeOnly` with comments and string CONTENTS blanked). Read how `test/host-independence-gate.test.ts` does it and whether that approach can be reused or must be re-derived.
   **A note the sibling gate learned the hard way, so you do not repeat it:** its first version used the repo's own `//`-regex comment-stripping idiom, and that EATS `page.goto("http://example.com/")` at the `//` — which silently disabled the exact rule it existed to enforce. A naive stripper that mis-parses is worse than no stripper, because it reports clean.
3. **Do NOT weaken the rule or add an allow-list entry that tolerates a real unbounded call.** A blanket exemption for the new gate's file would be a hole: the next file with the same problem would get the same exemption. If you need an exemption at all, it must be keyed to something provable (e.g. the occurrence is inside a string literal that the file's own self-test uses as data) rather than to a filename.
4. **Keep the timeout gate falsifiable and prove your fix.** It should still go RED on a genuine unbounded call. Prove that: create a scratch test file with a real unbounded `execFileSync`, show the gate names it, delete the scratch file. Also prove the anti-vacuity direction — that your stripper does not simply blank the whole file and report zero findings (a scan that finds nothing because it understood nothing is the worst outcome). Capture the real output of both.
5. **Verify both files**, and be aware the OTHER CI failure is not yours: `test/registry-doc-truth.test.ts` has two failing tests because the registry is now genuinely published while that file's hermetic pin is hardcoded to the 404 state. Another agent owns that. Do not touch it.

## RULES
- Do NOT weaken or delete any existing assertion. The timeout rule must keep failing on a real violation.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- New/edited pins inside real top-level `test(...)` — never inside a bare `describe` body (this repo's rule: a pin nobody counts is a pin nobody reads).
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages. A shorthand stage once swept four in-flight agents' files into my commit.

## VERIFY — report REAL numbers
- `npx tsx --test --test-timeout=120000 test/test-timeout-discipline.test.ts` and `… test/host-independence-gate.test.ts` — real `tests`/`pass`/`fail` for each.
- The scratch-file mutation proof (real red output) and the anti-vacuity proof.
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- `npm run check:verbatim` → pass.

## REPORT BACK
- Per occurrence in the CI output: string-data or a real call, with file:line.
- Which gate was wrong and why.
- The fix, and why it does not turn the rule into a no-op.
- Both mutation proofs with real output.
- Real counts for both files, both tsc results, verbatim gate.
