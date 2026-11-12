You are an **L2 lane** in the ui2api repo at `/home/me/Documents/projects/ui2api`. **ONE narrow job: make ONE question have ONE owner.** Do exactly this and nothing else. Do NOT dispatch sub-agents.

## HARD RULES

1. **Every command carries a real timeout**: `timeout -k 5 300 <cmd>`. Exit 124 is a NAMED FAILURE you report.
2. **NEVER `git add -A`, never `git commit`.** `git add <one explicit path>` is allowed.
3. **DO NOT touch `package.json` or `README.md`** — registration is at fan-in.
4. **No unit test may read the real machine** — `test/host-independence-gate.test.ts` fails CI on host-binary execs or `os.userInfo()`/`homedir()`. Existing seams and existing tests are your friends here; use them.
5. **Never believe a test until you have watched it fail.** Reuse the discipline below rather than inventing a new one.

## THE DEFECT — measured, two owners of one fact

"Is this process the chrome owner?" currently has **TWO implementations that can disagree**:

- `isChromeOwnerProcess()` — `src/runtime/browser.ts:160`. Private, zero-arg. Resolves the owner uid by reading the user's line in **`/etc/passwd`**, caches it in a module `Map`, and uses the literal sentinel **`"-1"`** when no line matches.
- `resolveChromeOwner().runningAsOwner` — `src/runtime/chrome-owner.ts:126`. Resolves it via **`getent`**, comparing `Number(uid)` vs `Number(entry.uid)`.

**They disagree on a real case:** an account that exists in NSS/LDAP but has no `/etc/passwd` line gets `-1` from the guard (correctly: a real process is NOT the owner) and a real uid from `getent` (so the same process IS reported as the owner). **The readiness gate and the launch guard can state opposite things about the same running process.** That is the class this project keeps hitting: two owners of one fact, drifting.

## YOUR JOB

**One owner, one comparison.** Derive the second site from the first (or both from a single exported resolver) so `getent` and `/etc/passwd` are not two answers to one question.

This is the same fix a sibling goal used successfully for the profile path: compute once, export, have consumers derive instead of re-derive. **Follow whatever shape the repo already uses** — read `src/runtime/chrome-owner.ts` first, it now exports derived helpers and there is an established convention.

## THE HAZARD — read this twice, it is why this job was scoped narrowly

This code decides whether the daemon drives the **dedicated user's** Chrome. The repo's doctrine: the operator's interactive browser CANNOT be driven — "that is a wall, not a bug to engineer around".

- **Fail-OPEN regression:** the guard stops refusing, and the daemon drives whichever profile it finds. The whole `chrome-owner` design exists to prevent exactly this.
- **Fail-CLOSED regression:** the guard refuses to launch at all, on a correctly-configured box.
- **`"-1"` must not become a quiet admission path.** If you consolidate on a single resolver, a missing user must produce a REFUSAL, never a match. Test 4 in the suite below exists precisely because a `-1` uid was indistinguishable from the owner.

## YOUR RED NET ALREADY EXISTS — USE IT

`test/chrome-owner-launch-refusal.test.ts` (landed this session) pins the guard's current behaviour across **eleven mutations**, all red. It reaches the guard hermetically: the env knob, `process.getuid` (a writable own property), and an owner name absent from `/etc/passwd` so the guard's own lookup returns its sentinel.

**That suite is your calibration set. It must be green before and after your change.** If you find yourself unable to keep it green, your consolidation has changed behaviour — that is the signal to stop and report, not to adjust the test to match.

## WHAT "DONE" MEANS

1. One owner of "is this process the chrome owner?" — the `getent`/`/etc/passwd` split is gone or reduced to a single documented decision, and the choice is recorded in a comment **with its reasoning**.
2. **`test/chrome-owner-launch-refusal.test.ts` stays green, unmodified in its assertions.** Say so explicitly. If you had to change an assertion, that is a behaviour change and it must be reported as one.
3. The discriminating cases still hold: owner admitted, non-owner refused, refusal scoped to "a daemon is expected", fail-closed when `getuid` is unavailable, and a missing owner user never admitted.
4. A gate that pins the **single-owner property** — something that fails if a second implementation of the uid comparison reappears — mutation-proven by planting one.
5. `npx tsc --noEmit` and `npm run typecheck` clean, and `test/chrome-point-of-use.test.ts` + `test/host-independence-gate.test.ts` still pass.

## REPORT BACK (concise — this is what survives)

- what the single owner is now, and which site you made derive from it
- the decision you recorded and the reasoning, in one or two sentences
- explicit confirmation that `chrome-owner-launch-refusal` stayed green **without assertion changes**
- your new gate's name, pass count, and the planted-second-implementation mutation numbers
- anything you found that contradicts the facts above — say it plainly rather than working around it
