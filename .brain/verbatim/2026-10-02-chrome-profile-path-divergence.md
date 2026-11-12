You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: settle a LIVE divergence in the Chrome profile path, where the readiness gate probes a directory nothing provisions or launches. You may nest subagents. Do not work on other goals.

## THE DEFECT, AS MEASURED AND HANDED OVER

A repo-wide duplicate-ownership sweep found this and ranked it **highest blast radius remaining**:

> **Chrome-owner profile path** — `.config/ui2api-chrome` vs `.ui2api-chrome`
> `chrome-owner.ts:91` (`join(home,".config",cand)`) + systemd unit + provision
> script + 5 docs **versus** `requirements.ts:240` (`join(home,".ui2api-chrome")`)
> **LIVE.** The readiness gate probes a path nothing provisions or launches.
> `ui2api requirements`/`smoke` can go green on a profile no Chrome holds. Two
> tests hard-code *each* spelling, so they are green *because* they disagree —
> the exact "pin exists, gap remains" shape.

It also reported, and this is the part that makes it a decision rather than a typo:
> there is a real 5.4 MB live profile at `.ui2api-chrome` on this box
> (`.config/ui2api-chrome` is 0700/unreadable), so **code may be right and docs +
> unit + provision script wrong**. Resolving needs `sudo`/knowledge of which
> Chrome is actually live.

## YOUR JOB

1. **Establish which profile is ACTUALLY LIVE, by measurement.** This box has `sudo` available passwordlessly. Do NOT guess and do NOT read session or credential data — you are establishing a DIRECTORY PATH, nothing else.
   - `sudo ls -ld` both candidate paths, and `sudo du -sh` each.
   - Determine which one a real Chrome actually uses RIGHT NOW. Evidence to gather: the running `ui2api-chrome.service` unit's `ExecStart` and any `--user-data-dir=`; the Chromium/Chrome process command line (`ps` / `/proc/<pid>/cmdline`); the `chrome-owner` resolution the runtime actually performs at launch.
   - **Establish which one the code ACTUALLY uses at launch**, by following `resolveChromeOwner` / `userChromeProfile` in `src/runtime/` rather than by reading a comment. A comment is evidence about a comment.
   - Report: live path, launch path, readiness-probe path — three facts, each with the command that produced it.

2. **Then decide, and justify.** Possibilities, and they are genuinely different:
   - the runtime is right and `requirements.ts` probes a path that does not exist, so the readiness gate is measuring nothing (a gate measuring nothing is the failure this repo keeps fighting);
   - the docs and provision script are right and the runtime is wrong, meaning live Chrome is launched against a profile nothing provisions;
   - BOTH are legitimate for different users and the real defect is that the two spellings are the SAME concept expressed twice.
   **If it is the third, that is the finding**, and the fix is to derive one from the other rather than to pick a winner. Say which it is and why, and say what the consequences are in each case.

3. **Fix it by DERIVING, not by picking.** One owner for the profile directory; every other site consumes it. If the two spellings are genuinely different things, say so and rename them so the difference is legible rather than accidental.

4. **Close the "green because they disagree" hole.** Two tests hard-code each spelling and are therefore green while the paths diverge. Whatever the decision, the tests must now assert the SAME fact the code uses, so they can no longer both pass on a divergence. **Prove this with a mutation**: make the two paths disagree again and show a test goes red. A gate that is green on the bug is worse than no gate.

5. **Check the provision script and the systemd unit agree with your decision**, and report any place they do not.

## CONSTRAINTS (binding — each has bitten this session)

- **NEVER print secret material, and never read any file INSIDE a Chrome profile.** Cookies, localStorage, tokens, and the profile's own databases are off limits — you are establishing a path and a size. Use `ls -ld`, `du -sh`, `ps`, `/proc/*/cmdline`, and the code. If any command would dump file CONTENTS, do not run it.
- `sudo` is permitted for **read-only path/size/process inspection only**. Do NOT create, move, chmod, or delete anything. Do NOT start or stop any service or browser.
- Do NOT run `git add`, `git commit`, or `git push`. Leave work in the tree; report the file list.
- **Do NOT `git checkout`, `git stash`, or `git reset` ANYTHING.** An earlier `git reset --hard` in this worktree destroyed a running lane's in-flight work. Every file you did not write is sacred.
- Do NOT edit `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `scripts/ci/**`, `package.json`, or `README.md`. Report exact edits — for a systemd unit or provision script, quote the exact lines.
- **Prefer extending EXISTING test files.** If you truly need a new `test/*.test.ts`, do NOT edit `package.json` — report the exact line. (A previous lane regex-edited `package.json`, deleted the `node --import tsx --test-concurrency=4 --test-timeout=120000 --test ` prefix, and broke the whole suite with `sh: test/...: Permission denied`.)
- **TWO typescript projects**: `npx tsc --noEmit` AND `npx tsc --noEmit -p tsconfig.test.json` both clean.
- **Every subprocess/network call in a test MUST carry a timeout or kill** — `test/test-timeout-discipline.test.ts` enforces it.
- **Prove gates go red by mutation and name the mutation.** If it does not fire, establish whether the gate is broken or you mutated the wrong thing — that happened three times today, including mutating a prose sentence when the gate pinned an HTML anchor.
- Every command bounded `timeout -k 5 <secs>`; exit 124 is a NAMED FAILURE to report.

## DELIVER
1. The three facts: live path, launch path, readiness-probe path — each with the command that produced it, and the size evidence.
2. Your verdict: runtime right / docs right / two legitimate different things — with the reasoning and the consequence of each.
3. The change, and the derivation that makes the second copy impossible.
4. The red-then-green for the "green because they disagree" hole, with the mutation named.
5. Every site that does NOT agree with your decision, quoted.
6. Real command output: test counts and BOTH tsc runs.
7. What you could NOT determine, named plainly — especially anything that would need you to read inside a profile, which you must not do.
