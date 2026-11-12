You are an **L2 lane** in the ui2api repo at `/home/me/Documents/projects/ui2api`. **ONE narrow job: decide whether a fourth passwd lookup should be folded into the one that now owns that database.** Do exactly this and nothing else. Do NOT dispatch sub-agents.

## HARD RULES

1. **Every command carries a real timeout**: `timeout -k 5 300 <cmd>`. Exit 124 is a NAMED FAILURE you report.
2. **NEVER `git add -A`, never `git commit`.** `git add <one explicit path>` is allowed.
3. **DO NOT touch `package.json` or `README.md`** — registration is at fan-in.
4. **No unit test may read the real machine** — `test/host-independence-gate.test.ts` fails CI on host-binary execs or `os.userInfo()`/`homedir()`.
5. **Never believe a test until you have watched it fail.**

## CONTEXT — this is the third time this class has been handled, and the first time it was NOT folded

A sibling goal just consolidated three implementations of "is this process the chrome owner?" into one exported comparison (`isUidTheChromeOwner`), because they could **disagree**: a guard reading `/etc/passwd` got a `-1` sentinel for an NSS/LDAP owner while a site reading `getent` got a real uid, so the readiness gate and the launch guard could state opposite things about the same running process. The decision is recorded in `src/runtime/chrome-owner.ts`'s `passwdEntry()` doc block: **NSS (`getent passwd`) is the source, `/etc/passwd` is not** — it is only the first file of the passwd *database*.

## THE ITEM YOU OWN

`userExists()` in `src/runtime/xhost-capture.ts` (~line 128) runs **its own `getent passwd`** to answer a *different* question: **does this user exist**, not what is their uid. It was deliberately left alone when the three were folded, for two stated reasons:

1. it is not a drifted duplicate of the same fact;
2. it is an **injectable dependency already exercised by the provisioning tests**.

**So the real question you must answer is not "should this be folded" but "does it belong to the same owner?"** If `passwdEntry()` is now the single reader of the passwd database, then existence is `passwdEntry(user) !== null` — one reader, two questions.

## THE CONSTRAINT THAT ACTUALLY DECIDES IT

The injectable dep the provisioning tests rely on. **Establish it before changing anything**: find every consumer of that dep, every test that injects it, and what each asserts. If the dep is what makes `userExists` testable, then folding it means **the folded version must still be injectable** — otherwise you have traded a duplicate lookup for an untestable function, which is strictly worse. Work out how `passwdEntry()` is (or could be) injectable in the same shape, or say plainly that it is not and that is a blocker.

## WHAT "DONE" MEANS

1. **The question answered with evidence**, not preference: does this lookup belong to the same owner? Support it by reading the actual consumers.
2. **If YES** — fold it, keeping the injectable seam working, and add a gate pinning the single-reader property for the *passwd database* (not just the uid question). **Mutation-proven**: re-plant a second `getent passwd` reader and show the gate goes red.
3. **If NO** — write down the concrete reason, in the code, at the site, so the next maintainer reads a decision rather than an oversight. **A lookup that exists because nobody folded it is latent drift**, so "we left it" must be a defended position, not an accident.
4. Either way: `npx tsc --noEmit` and `npm run typecheck` clean, and the provisioning tests that exercise the dep still pass.

**A considered NO is an accepted result.** Do not manufacture a change to look productive.

## REPORT BACK (concise — this is what survives)

- your verdict, first line: FOLD or KEEP, with the evidence
- the injectable dep: what it is, who injects it, and whether folding preserves it
- if you folded: the gate's name, pass count, and the planted-second-reader mutation numbers
- if you kept: the reason recorded in the code, and what would change your mind later
