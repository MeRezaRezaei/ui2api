You are an L2 search lane in /home/me/Documents/projects/ui2api. Your job is ONE narrow SEARCH, then a report. Do NOT fix anything. Do NOT edit any file.

## CONTEXT

This repo has a defect class where a single FACT is asserted in more than one place and the copies drift. Several already found: a `mkdir` step missing from one copy site of a script; a duplicated refusal sentence; a duplicated vocabulary.

## YOUR NARROW SLICE (yours alone)

**Two `scripts/` (or `src/`) code sites that implement the SAME procedure and must stay in step — shell/JS/TS multi-site or duplicated-step duplication.** This is the "same logic, written twice" class, distinct from the message/list classes other lanes are covering.

## METHOD

1. Enumerate `scripts/` (recursively) and note what each script does (one line each). Look for:
   - the SAME procedure implemented in two scripts (e.g. mkdir/backup/rollback/deploy/assert logic appearing in both a `.sh` and a `.mjs`, or in two `.sh` files)
   - a shell script and a TS module that must agree on an argument order, a flag set, a directory name, or a sequence of steps
   - a step present in one copy but MISSING from another (a known real instance: a `mkdir` that made a fix loud was missing from one of two copy sites — hunt for more of this shape)
2. For each pair of near-duplicate implementations, diff them conceptually and report:
   - the two `file:line` sites
   - what they share (the fact under duplication)
   - the CONCRETE edit to one site that leaves the other wrong (name the edit + the wrong resulting behaviour)
3. Specifically inspect, because they are known to encode shared facts:
   - `scripts/ci/make-public-repo.sh` — DO NOT propose editing its scan logic (forbidden). But you MAY report if a fact it implements is ALSO asserted in another file (e.g. a forbidden-path list, a redaction rule, an infra-address rule) that could drift from it.
   - `scripts/ops/provision-ui2api-user.sh` and `scripts/ops/launch-ui2api-chrome.sh` — the service units, the chrome-owner user, the Xvfb display, the profile path. Compare each against the systemd units and against `src/runtime/chrome-owner.ts` / `chrome-daemon.ts` / `browser.ts` constants. A username, a port, a profile path, or a display number written in the shell script AND in TS is a candidate.
   - any deploy/rollback script vs `docs/DEPLOY.md` and vs the code that serves.
4. For each candidate, note whether an existing test already pins it (grep `test/` for the shared fact). If a test derives from the code owner, the class is owned; if the test hard-codes the literal, that is a real candidate.

## DELIVERABLE — final message, plain text:

Ranked list of REAL duplicated facts. For each:
- FACT: the shared procedure/fact, quoted or precisely described
- OWNERS: every `file:line` (2+ required; say "single owner" and drop otherwise)
- DRIFT: one CONCRETE edit to one site that leaves the other wrong. Name the edit + the wrong resulting behaviour. "Could differ" is NOT acceptable.
- ALREADY-PINNED? yes/no + pinning test
- RANK 1..N by blast radius (can a wrong value here break a deployment, weaken a publication/redaction guarantee, or point a browser at the wrong profile?) × likelihood of drift
- VERDICT REAL or WEAK + why

Negative results are valuable — if `scripts/` is clean, say so plainly. Do not manufacture candidates. Every command `timeout -k 5 <secs> <cmd>`. Do not edit anything (especially not scripts/ci/make-public-repo.sh). Do not run the test suite. Do not read .brain/**.
