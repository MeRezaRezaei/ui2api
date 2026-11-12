You are child level **L2**. You own ONE artifact: `/home/me/Documents/projects/ui2api/test/knob-effect-truth.test.ts`. A previous agent at this exact task **died twice mid-work and wrote nothing** — so this brief is deliberately narrower, and the write discipline below is mandatory.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`test/knob-effect-truth.test.ts`), start time, and that first action's timestamp. Note that you are the re-dispatch of an agent that terminated without writing.

## MANDATORY WRITE DISCIPLINE — this is why the last two died
Two predecessors built the entire gate in context and were killed before emitting a file. **Therefore:**
1. **Within your first ~10 tool calls, create the file on disk with a valid, minimal, PASSING shape** — frontmatter-free plain TS, the imports, and one trivial passing `test(...)`. Then `git add` it. A file that exists and passes beats a perfect design in your head.
2. **Then grow it in passes**, running the file after each pass. After every pass the file on disk must compile and pass.
3. Never hold more than one pass in context before writing. If you find yourself planning a large block of code, write the smaller piece first.

A predecessor that died had already validated its derivation. You should not need to redo that from scratch — see "reuse" below.

## The defect class — already proven twice in this repo, both found BY HAND
1. **`vault tighten --dry-run`** was parsed and read NOWHERE: an operator passing
   `--apply --dry-run` **silently APPLIED** permission changes to files holding real cookies
   and Bearer tokens.
2. **Three systemd knobs are READ and INERT**: `UI2API_XVFB_DISPLAY`,
   `UI2API_DAEMON_PORT`, `UI2API_PROMPTD_PORT` are read into shell locals in
   `scripts/ops/provision-ui2api-user.sh` and consumed **only inside printed messages**,
   while the units are copied verbatim and hardcode the values.

Nobody caught either with a gate. This gate is the answer.

## SCOPE — do these three assertions. Do NOT attempt more.
The full design (five categories: LIVE / INERT / NAME-CONSTANT / TRUST / DORMANT) is recorded
in `.brain/verbatim-goals.md` under GOAL 213. **You are not required to close all five.**
Closing three well is worth more than five half-done. If you have budget left after the
three, add the INERT-category assertion as a fourth; if not, report it as remaining.

**A1 — DOCUMENTATION COVERAGE (the highest-value assertion; do this first).**
Every `UI2API_*` read anywhere in `src/` or `scripts/` must have a row in `AGENTS.md`'s
environment-knob table. A new undocumented knob **FAILS**, naming the knob and the read
site. This is the failure mode that actually ships, and the only cheap time to catch it is
before it has users.
Report the **two-way difference**: documented-but-never-read, and read-but-undocumented.
Known expected: `UI2API_VERSION` is declared a NON-env local const in
`src/registry/package.ts` and is documented as exactly that — it is legitimately documented
and legitimately never read from `process.env`. Handle it deliberately, do not let it be the
thing that fails.

**A2 — NAME-CONSTANT RESOLUTION.** Some knobs are declared as
`export const X_ENV = "UI2API_Y"` and read back as `process.env[X_ENV]`, so **a literal
grep is blind to the read site** — the declaration is the only place the literal appears.
For those, resolve the constant and assert the `process.env[...]` read-back exists. Without
this the gate silently skips a whole shape. Note `test/skills-truth.test.ts` already
implements comment-stripping and this derivation — **read it and reuse its approach rather
than reinventing it.**

**A3 — INERT STAYS INERT.** For the three knobs already known INERT (and any other you can
prove by reading), assert their read sites are still **only** messages — so the day someone
wires one for real, the gate says "reclassify" instead of leaving a stale INERT record.

## Rules
- **Derive, never hand-type.** The knob set, read sites, and `AGENTS.md`'s table are all computed from the repo at test time.
- Do NOT edit `AGENTS.md`, `src/**`, `scripts/**`, or any existing test. Mis-categorizations and missing doc rows are **reported**, not fixed.
- Do NOT commit or push. You MAY `git add` **only your new file** — `test/gate-wiring.test.ts` R4 reads the git INDEX and a file named in `test:unit` but untracked reads as a contradiction. Say so in your report.
- `package.json`'s `test:unit` **ENUMERATES**; you will likely need to add your file in alphabetical position. Report that you did.
- Assert inside real top-level `test(...)` calls, never a bare `describe` body (`test/assertions-are-counted.test.ts` enforces this).
- **A gate that misfires gets skipped, and a skipped gate is worse than none.** Prefer asserting something narrow and true over something broad and clever. House precedent (`test/ci-contract-knob-cites.test.ts`): narrow the check, keep the gate.
- Every command carries `timeout -k 5 <secs>`. Scratch under `/tmp/codeg-acp/` only.

## Verify before reporting
1. `timeout -k 5 200 npx tsx --test test/knob-effect-truth.test.ts` — all pass; report the count.
2. **Mutation proof per assertion**, real failure output: plant a fake undocumented `UI2API_*` read → A1 fails; delete a name-constant declaration → A2 fails; turn an INERT knob's message read into a real effect → A3 fails.
3. **False-positive check**: the gate must be SILENT on the whole current repo. Report how many knobs it examined. Anything it fires on that you believe is legitimate is a **HIGH finding about your own gate** — narrow it.
4. `timeout -k 5 200 npx tsx --test test/ci-contract-knob-cites.test.ts` · `test/doc-numbers-truth.test.ts` · `test/skills-truth.test.ts` · `test/assertions-are-counted.test.ts` · `test/gate-wiring.test.ts` — all pass, real counts.
5. `timeout -k 5 200 npx tsc --noEmit` and `-p tsconfig.test.json` — clean.
6. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` and `check:verbatim:goals 2>&1 | tail -1` — OK.

## Return
Terse and structured:
1. The file's test count and the three (or four) assertions, one line each.
2. The two-way difference: documented-but-unread, read-but-undocumented (with the `UI2API_VERSION` handling stated).
3. Your mutation proof per assertion, with real failure output.
4. How many knobs were examined, and the category counts you assigned.
5. Every miscategorization or missing doc row found (reported, not fixed).
6. What you deliberately left open.
7. Each verification output.

**Do not end mid-thought.** If you run short, report what you FINISHED first and what you did not. A partial report with an honest boundary is required; a mid-sentence fragment is a failure that costs another round.
