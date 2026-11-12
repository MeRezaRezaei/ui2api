Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Two other agents are working in this tree concurrently.

## OWNERSHIP
You own EXACTLY `test/test-timeout-discipline.test.ts` and you may create `test/helpers/strip-comments-and-strings.ts` if a shared helper is the right shape. Do NOT touch any other file — in particular NOT `test/host-independence-gate.test.ts`, and no `src/`, no docs, no `.brain/`.

## THE FAILURE, measured in CI (pipeline 218, job 437, on 29149f3)

The full unit suite ran **1299 tests / 1292 pass / 2 fail**. Both failures are yours:

```
✖ every subprocess/network call in test/ is bounded (timeout or a kill)
    actual: [
      'test/host-independence-gate.test.ts sync-call#1 (needs timeout)',
      'test/host-independence-gate.test.ts sync-call#3 (needs timeout)',
      'test/host-independence-gate.test.ts sync-call#4 (needs timeout)',
      'test/host-independence-gate.test.ts sync-call#5 (needs timeout)',
      'test/host-independence-gate.test.ts sync-call#6 (needs timeout)',
      'test/host-independence-gate.test.ts async-call#1 (needs timeout or signal)'
    ],
    expected: []
✖ GOAL 102: the measuring instrument is itself trustworthy
```

## THE CAUSE — two gates disagree about whether a string is code

`test/host-independence-gate.test.ts` is a meta-gate: it scans every other test file for forbidden shapes (a host-inspection binary, real identity, a relative `"data"` vault, a non-loopback URL, a tautological assertion). To prove its own predicates work it feeds them **synthetic source snippets held as string literals** — e.g. a string containing `execFileSync("ldconfig", ["-p"], { timeout: 5000 })`.

Your gate reads those strings as CODE. So the self-test data of one gate is reported as six unbounded subprocess calls by another. The flagging file is unmodified in git — this is not a regression from the wave, it is a latent conflict that only became visible when that file was added to `test:unit`.

**This exact trap was already discovered and solved elsewhere in this repo, twice, and you should reuse the answers rather than reinvent them:**
- The host-independence gate learned that the repo's own comment-stripping idiom (`replace(/\/\/.*$/gm)`) **eats `page.goto("http://example.com/")` at the `//`**, so it had to become a character state machine. Its scanner also keeps TWO views per line: rules that detect a string need the raw text (the signal IS a string), rules that detect code need comments AND string contents blanked.
- A sibling finding, reported but not yet fixed: `test/assertions-are-counted.test.ts` also holds `assert.equal(1, 1)` inside source fixtures, which is the same shape.

## YOUR TASK
1. **Read `test/host-independence-gate.test.ts`'s scanner** and see whether its helper is exported and reusable. If it is, import it — one scanner, one definition of "what is code" — and say so. If importing would couple two gates that must stay independent (a real risk: one gate's bug then silently disables the other), then implement your own and say why you chose independence over deduplication. **That trade-off is a judgement call and I want your reasoning, not a default.**
2. **Fix the false positive at its root**: a call shape that exists only inside a string literal is DATA, not a call. Decide the correct rule — blank string contents, or detect that the match index falls inside a literal — and implement it so a REAL unbounded call is still caught. Verify both directions; a gate that stops flagging real violations is worse than the bug you are fixing.
3. **Keep the gate's teeth.** Read what "GOAL 102: the measuring instrument is itself trustworthy" asserts and make sure your fix does not blunt it. If that test exists to prove the instrument is not vacuous, your change must leave it able to fail.
4. **PROVE IT.** Mutation, on a real file, with real red output: (a) add a genuine unbounded `execSync` call to a scratch test file and show your gate still flags it; (b) confirm the synthetic-string case is now correctly ignored; (c) restore everything and show `git status --short` clean for what you touched.

## RULES
- Do NOT weaken the gate's scope to make it pass. The forbidden shape must still be caught; only the DATA/CODE confusion is fixed.
- Do NOT add a `skip`, an allow-list entry for the specific file, or an exclusion for `host-independence-gate.test.ts` — an exclusion would hide the whole class, and this repo's own rule is that a gate which stops gating is a deleted gate in disguise.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages. A shorthand stage once swept four in-flight agents' files into my commit.

## VERIFY — report REAL numbers
- `npx tsx --test --test-timeout=120000 test/test-timeout-discipline.test.ts` → real `tests`/`pass`/`fail`; it must be green.
- `npx tsx --test --test-timeout=120000 test/host-independence-gate.test.ts` → must still be 9/9 (it is the file that was false-flagged; do not break it).
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- Your mutation red output for a REAL unbounded call, and confirmation the string case is ignored.

## REPORT BACK
- The root cause in one paragraph, with file:line.
- Whether you reused the other gate's scanner or wrote your own, and **why** — the dedup-vs-independence trade-off, argued.
- What rule you implemented, and the evidence that a real violation is still caught.
- How you kept "the measuring instrument is itself trustworthy" able to fail.
- The mutation evidence both ways, and restoration proof.
- Real counts, both tsc results.
- Anything that contradicts this brief.
