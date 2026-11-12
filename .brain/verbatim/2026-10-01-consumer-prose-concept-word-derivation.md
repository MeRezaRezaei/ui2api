You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: close the concept-word gap in the consumer-prose gate. You may nest subagents (depth cap 5). Do not work on other goals.

## THE DEFECT (runner-up #3 in `.brain/verbatim-goals.md`, verbatim)

> `#3 concept words (Chrome, Xvfb, CDP, headless) cannot be derived, so the consumer-prose gate's leverage is bounded`

Read the full runner-up line in the goals index first — it is the specification.

## THE PROBLEM, as I understand it — verify it before acting

There is a consumer-prose gate in this repo that checks the words a consumer-facing surface may use, so that internal/technical vocabulary does not leak into user-facing messages. Some vocabulary is DERIVABLE: the gate can look at the code and know that the project is a TypeScript/Playwright/browser-automation tool, so terms like "browser" or "TypeScript" are legitimately derivable facts about the system and a consumer message may mention them.

The claim is that a specific set — `Chrome`, `Xvfb`, `CDP`, `headless` — CANNOT be derived, so the gate has to hard-code them, and hard-coding bounds the gate's leverage: the next non-derivable term someone invents will not be caught.

## YOUR JOB

1. **Verify the claim before fixing it.** Find the gate, find the hard-coded list, and establish precisely WHY each of those four cannot be derived. "Cannot be derived" should mean something checkable — e.g. the term names a specific third-party product or a specific local display server rather than a property of this codebase. If the claim is wrong for some of the four, say so; that is a finding.
2. **Decide the honest disposition for each of the four, separately.** The options are not equivalent and you should not treat them as one decision: (a) it IS derivable and the hard-coding is unnecessary, (b) it is genuinely non-derivable and the right fix is to make the DERIVATION smarter so it catches the class rather than the instance, or (c) it is genuinely non-derivable, is a deliberate accepted exception, and the fix is to make that exception SELF-DOCUMENTING and pinned so the list cannot rot. Choose per term and justify each.
3. **Prefer (b) over (c) wherever it is honestly achievable.** A gate that hard-codes four words has bounded leverage; a gate that derives "names a specific external product not referenced by this codebase" catches the whole class. If you can implement the class-level derivation honestly, that is the better outcome — but only if you can prove it does not produce false positives on the many legitimate words the gate already allows. **Do not widen a gate until it cries wolf; a gate that is loosened until it catches nothing is worse than one that is narrow and honest.**
4. **Prove red-then-green**, including the anti-vacuity half: a term that SHOULD be flagged must be flagged, and terms the gate legitimately allows must NOT become flagged. Both directions, quoted.
5. Report the resulting leverage honestly: after your change, what class of leak does the gate now catch that it did not before? If the honest answer is "the same, but the list is now derived rather than typed", say that instead of overclaiming an improvement.

## CONSTRAINTS (binding — each has bitten this session)

- Do NOT run `git add`, `git commit`, or `git push`. Leave work in the tree; report the file list.
- Do NOT `git checkout`/`git stash` anything you did not write. Other lanes share this tree.
- Do NOT edit `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `scripts/ci/**`, `package.json`, or `README.md`. Report the exact edit needed and I will apply it.
- **Prefer extending an EXISTING test file over adding a new one.** If you truly need a new `test/*.test.ts`, do NOT edit `package.json` yourself — report the exact line and I will apply it. (A previous lane regex-edited `package.json` and deleted the `node --import tsx --test-concurrency=4 --test-timeout=120000 --test ` prefix, breaking the whole suite with `sh: test/...: Permission denied`.)
- **TWO typescript projects**: `npx tsc --noEmit` AND `npx tsc --noEmit -p tsconfig.test.json` must both be clean.
- Do not weaken an assertion to make a test pass.
- Never print secret material. Every command bounded `timeout -k 5 <secs>`; exit 124 is a NAMED FAILURE to report.
- **A test that cannot fail on the change it exists to catch is a decoration.** This session found one by MUTATION: changing a fallback from `null` to a plausible string left all 12 tests green because no case reached the line. Check at least one of your own assertions by deliberately breaking the code and confirming it goes red. Report which mutation you tried and that it worked.

## DELIVER
1. Per-term disposition (a/b/c) with evidence, for each of the four separately.
2. The change, and the red-then-green proof quoted in BOTH directions.
3. The anti-vacuity check you ran, and which mutation you used to prove the gate can fail.
4. Honest statement of the gate's leverage before vs after.
5. Real command output: test counts and BOTH tsc runs.
6. Files changed.
7. What you could NOT prove, named plainly.
