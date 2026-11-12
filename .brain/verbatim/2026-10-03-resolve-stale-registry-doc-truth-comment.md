You are child level **L2**. You own ONE artifact: a now-STALE comment in `/home/me/Documents/projects/ui2api/test/registry-doc-truth.test.ts`. Fix it, or prove it is not stale.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`test/registry-doc-truth.test.ts` comment only), start time, and that first action's timestamp.

## The situation
That file previously held a `KNOWN FINDING` comment (around lines 776-786) recording a problem in `src/hub/mirror.ts`: the mirror asserted a false world-fact ("there is NO published community registry") which had to stay unfixed at the time because editing `src/**` was out of scope for the lane that found it.

**Two things have happened since, and both make that comment stale:**
1. `src/hub/mirror.ts` has now been corrected — its claims state the truth in the *published* direction (the registry is real, measured; the real invariant is "NO default WRITE target", not "no registry exists").
2. A sibling then inverted this file's two registry assertions so they now **forbid** `unpublished` claims rather than require them.

**The specific staleness:** the comment predicts that rewording `mirror.ts` will cause `srcClaimFiles()` to **drop** the file from the claim set — while the very next line asserts `files.includes("src/hub/mirror.ts")`. The lane that fixed `mirror.ts` probed the classifier directly and measured: **the mirror still yields exactly 1 claim, direction `published`, `dirs.size === 1`** — so the file is NOT dropped, and the assertion holds. **The comment's prediction is now wrong**, and it sits directly above an assertion it appears to contradict, which is exactly how a future maintainer wastes an hour or "fixes" a working gate.

## Your task
Correct that comment so it describes reality, and check whether any **other** comment in this file is stale in the same way (a prediction that was later falsified, a "KNOWN FINDING" that is now fixed, a described intent that no longer matches the assertion below it).

Guidance:
- Prefer **deleting a resolved finding** over rewriting it into a monument — but the repo values *why* a thing is the way it is, so if the fact is load-bearing (e.g. "the mirror must keep stating its claim in the published direction because an assert below requires the file to stay in the claim set"), keep it as a short accurate note.
- **Comments only.** Do not change a single assertion, regex, or executable line in this file. This is a gate; its behavior must be byte-identical after your edit.
- If the comment turns out to still be accurate, change nothing and say so with evidence.

## Rules
- Fix ONLY comments in `test/registry-doc-truth.test.ts`. Do NOT edit `src/**`, `docs/**`, `skills/**`, `AGENTS.md`, `package.json`, or any other test.
- Do NOT `git add`, commit, or push.
- Every command carries `timeout -k 5 <secs>`. Scratch under `/tmp/codeg-acp/` only.

## Verify before reporting
1. `timeout -k 5 200 npx tsx --test test/registry-doc-truth.test.ts` — must still report the SAME result as before your edit (it was `tests 31 / pass 27 / fail 0 / skipped 4`); prove comments-only by showing `git diff -U0` touches nothing but comment lines.
2. Prove the comment was in fact stale: run the classifier over `src/hub/mirror.ts` (import the file's own helpers, or reproduce its logic in a scratch script) and show it yields 1 claim with direction `published` and `dirs.size === 1`.
3. `timeout -k 5 200 npx tsx --test test/assertions-are-counted.test.ts` · `test/gate-wiring.test.ts` — pass.
4. `timeout -k 5 200 npx tsc --noEmit -p tsconfig.test.json` — clean.
5. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` — OK.
6. `timeout -k 5 30 git diff --stat` — only that one file.

## Return
Terse: what the comment said, what is actually true (with the measured evidence), what you changed it to or deleted, any other stale comment you found, and each verification output.
