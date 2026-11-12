You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: close a MEASURED residual leak class, or prove it cannot be closed honestly. You may nest subagents. Do not work on other goals.

## THE RESIDUAL, AS MEASURED AND HANDED OVER

A previous lane closed the duplicated concept-word list and recorded, verbatim, what it could NOT fix:

> `\b` boundary forms are still holes, unchanged by me. `chromeless`, `headlessly`, `xorgs`, `zodish` survive **both** the old and new rules (the word is inside a longer token). Fixing needs prefix-tolerant matching, which is a widening on a delete rule with unmeasured cost — **out of scope, and a real residual leak class.** Measured, not assumed.

So: a concept word embedded in a LONGER token (`chromeless`, `headlessly`, `xorgs`, `zodish`) is not redacted, because both the prose and error rules anchor on word boundaries.

**Read that lane's commit (`8859f2a`) and the test file it wrote before deciding anything.** The relevant code is `CONCEPT_TERMS` / `mechanismTermsIn()` / `PROSE` in `src/prompt/consumer-surface.ts`, and `ERROR_ONLY_TERMS` / `termPattern` / `INTERNAL_WORD_RE` in `src/prompt/error-redaction.ts`.

## THE DECISION YOU OWN

The previous lane called this "a widening on a delete rule with unmeasured cost". **Measure the cost, then decide.** Widening a DELETE rule to catch `chromeless` risks mangling ordinary English, and this repo has a hard-won, MEASURED precedent: an earlier attempt at "redact any capitalised non-site token" caught 276 real tokens including Answer, Capability, Search, Tool, Image, Response, model, session, and was rejected because **a gate that catches 276 ordinary words catches nothing**.

So your job is to find the NARROWEST rule that closes the class without crying wolf, and to measure its false-positive rate on real consumer prose the way that precedent was measured — not to argue that it is probably fine.

1. **Establish the class precisely.** What exactly escapes today? Enumerate the realistic embedded forms (`chromeless`, `headlessly`, `xorgs`, `zodish`, and any others the code's own vocabulary admits). Is it only these four words, or does the class generalise?
2. **Establish whether the class matters.** These are DELETE rules on an error seam and TRANSLATE rules on a description seam. A consumer seeing "chromeless" learns nothing an attacker could use — the disclosure value of a mangled variant of an already-redacted word is near zero. **Say so if that is your finding.** A residual that is real but worthless should be closed as worthless, not fixed at a cost. That is a legitimate and possibly correct outcome.
3. **If it IS worth closing, find the narrowest honest fix and MEASURE its false-positive rate** against the same kind of ordinary-prose corpus the earlier lane used. Report the number. A fix whose false-positive rate you did not measure is not a fix, it is a hope.
4. **Prefer the option that fails SAFE.** If the narrow rule risks mangling real words, the honest options are: leave it and record why, OR replace the boundary anchor with a rule that can only fire on the KNOWN vocabulary (e.g. a stem match restricted to the declared term list) rather than a general prefix rule. Argue which you chose and why.
5. **Prove red-then-green whichever way you go** — including if the answer is "leave it". If you leave it, add the measurement as a test or a recorded diagnostic so the residual is VISIBLE and cannot be forgotten, and so a future session re-measures rather than re-deciding from scratch. **A residual recorded only in prose is a residual that gets re-litigated every session.**

## CONSTRAINTS (binding — each has bitten this session)

- Do NOT run `git add`, `git commit`, or `git push`. Leave work in the tree; report the file list.
- Do NOT `git checkout`/`git stash` anything you did not write. Other lanes may work in this tree.
- Do NOT edit `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `scripts/ci/**`, `package.json`, or `README.md`. Report the exact edit needed.
- **Prefer extending an EXISTING test file** (`test/error-redaction.test.ts` and `test/probe-leak.test.ts` already own these seams). If you truly need a new `test/*.test.ts`, do NOT edit `package.json` — report the exact line. (A previous lane regex-edited `package.json`, deleted the `node --import tsx --test-concurrency=4 --test-timeout=120000 --test ` prefix, and broke the whole suite with `sh: test/...: Permission denied`.)
- **TWO typescript projects**: `npx tsc --noEmit` AND `npx tsc --noEmit -p tsconfig.test.json` must both be clean.
- **Never widen a redaction rule without a MEASURED false-positive count.** Quote the number.
- **Do not weaken an assertion to make a test pass.**
- **Prove your gates go red by mutation, and name the mutation.** Note: a mutation that does not fire may mean the gate is broken OR that you mutated the wrong thing. BOTH happened three times today, so establish which it was before concluding anything.
- Never print secret material. Every command bounded `timeout -k 5 <secs>`; exit 124 is a NAMED FAILURE to report.

## DELIVER
1. The class, precisely: what escapes today, enumerated.
2. Your verdict on whether the class is worth closing, with the reasoning.
3. If you closed it: the narrowest rule, its MEASURED false-positive rate, and red-then-green with the mutation named.
4. If you left it: the recorded measurement, where it now lives so it cannot be forgotten, and the red-then-green of whatever makes it visible.
5. Real command output: test counts and BOTH tsc runs.
6. Files changed.
7. What you could NOT prove, named plainly.
