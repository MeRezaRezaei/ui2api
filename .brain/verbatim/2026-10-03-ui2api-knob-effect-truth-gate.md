You are child level **L2**. You own ONE artifact: a new gate at `/home/me/Documents/projects/ui2api/test/knob-effect-truth.test.ts` that proves every documented `UI2API_*` knob's read actually HAS AN EFFECT.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`test/knob-effect-truth.test.ts`), start time, and that first action's timestamp.

## The defect class — already proven twice in this repo, both by hand
1. **`vault tighten --dry-run`** was parsed and read NOWHERE: an operator passing
   `--apply --dry-run` **silently APPLIED** permission changes to files holding real
   cookies and Bearer tokens. Fixed + tested.
2. **Three systemd knobs are READ and INERT**: `UI2API_XVFB_DISPLAY`,
   `UI2API_DAEMON_PORT`, `UI2API_PROMPTD_PORT` are read into shell locals inside
   `scripts/ops/provision-ui2api-user.sh` and consumed **only inside printed messages**,
   while the units are copied verbatim and hardcode the values. Documented as
   configurable; they cannot configure anything.

Nobody caught either by a gate. This gate is the answer to that.

## THE QUESTION YOUR GATE MUST ANSWER — not the easier one
A count of occurrences proves a string appears. That is **not** the question. The question
is: **does the read have a BEHAVIORAL CONSEQUENCE?** A knob read three times may wire a
real effect, or feed a `say`. Only a per-knob judgment separates them.

## The five categories — every documented knob gets exactly one, recorded in the test
- **LIVE** — the read feeds a conditional, a default, or an argument that is actually used.
- **INERT** — every read lands in a message / log line / nowhere. (Three are already known;
  they must be recorded as INERT with the reason, not "fixed" by editing them again.)
- **NAME-CONSTANT** — the literal appears ONLY at its `export const X_ENV = "UI2API_Y"`
  declaration and is read back as `process.env[X_ENV]`. **Resolve through the constant** —
  a literal grep is blind to these by construction, and several real knobs are shaped this
  way. A gate that cannot resolve these is a gate that skips them silently.
- **TRUST** — weakens the daemon's posture (e.g. `UI2API_ATTACH_PORT`,
  `UI2API_SINGLE_PROCESS`, `UI2API_CHROME_NO_SANDBOX`, `UI2API_WIGOLO_ALLOW_REMOTE*`). Must
  stay labelled as such.
- **DORMANT** — declared, documented, wired to nothing, and **honestly marked**. Precedent:
  `UI2API_AI_PROFILE`, which `AGENTS.md` already documents as DEAD with the comment that
  records its death. A DORMANT knob may appear in `AGENTS.md` only with that honesty.

## The three assertions each knob's record must be able to make
1. **The knob is documented.** Every `UI2API_*` read anywhere in `src/` or `scripts/` has a
   row in `AGENTS.md`'s table. A new undocumented knob **FAILS** — this is the single most
   valuable assertion, because it is the failure mode that actually ships.
2. **The category still holds.** For INERT knobs, assert the read sites are still only
   messages — so the day someone wires it for real, the gate tells them to reclassify
   instead of leaving a stale INERT. For NAME-CONSTANT, assert the constant is still read
   back through `process.env[...]`.
3. **The documented claim is not stronger than the code.** Where `AGENTS.md` says INERT,
   the code must still be inert. **Do not** attempt to re-derive arbitrary prose — that is
   how gates cry wolf. Assert only the specific, falsifiable claims: the presence of the
   honesty marker for DORMANT, the absence of an effect for INERT.

## Rules and honesty constraints — read carefully, this is where this gate can go wrong
- **A gate that misfires gets skipped, and a skipped gate is worse than no gate.** Every
  assertion must be mutation-proven: prove it FAILS when you break the thing it protects,
  in a scratch copy under `/tmp/codeg-acp/`. The house precedent
  (`test/ci-contract-knob-cites.test.ts`) softened a line-exact pin into a file pin plus a
  disclosed, non-regressing drift count **rather than removing the pin** — narrow, never
  delete.
- **Derive, never hand-type.** The knob set, the read sites, and `AGENTS.md`'s table must all
  be computed from the repo at test time.
- **Start from `AGENTS.md`'s own table** as the spine (it is the documented surface) and
  cross-check it against what the code actually reads, reporting the **difference in both
  directions**: documented-but-never-read, and read-but-undocumented.
- Do NOT edit `AGENTS.md`, any `src/**`, `scripts/**`, or any existing test. If you find a
  mis-categorization or a missing doc row, **report it** — do not fix it.
- Do NOT `git add`, commit, or push — EXCEPT you may `git add` **only your new test file** if
  a gate requires it tracked (`test/gate-wiring.test.ts` R4 reads the git INDEX, and a file
  named in `test:unit` but untracked reads as a contradiction). If you do, say so.
- `package.json`'s `test:unit` **ENUMERATES** rather than globbing — you will likely need to
  add your file, in alphabetical position. Report that you did.
- Assert inside real top-level `test(...)` calls, never a bare `describe` body
  (`test/assertions-are-counted.test.ts` enforces this).
- Every command carries `timeout -k 5 <secs>`.

## Verify before reporting
1. `timeout -k 5 200 npx tsx --test test/knob-effect-truth.test.ts` — all pass; report the count.
2. **Mutation proof per assertion class**, with real failure output: add a fake undocumented `UI2API_*` read → the documentation assertion fails; flip an INERT knob's read site to a conditional → the category assertion fails; remove a NAME-CONSTANT declaration → the constant-resolution assertion fails.
3. **False-positive check**: confirm the gate is silent on every knob currently in the repo, and report how many knobs it actually examined. If it fires on something you believe is legitimate, that is a **HIGH-severity finding about your own gate** — narrow the check, do not ship a gate that misfires.
4. `timeout -k 5 200 npx tsx --test test/ci-contract-knob-cites.test.ts` · `test/doc-numbers-truth.test.ts` · `test/skills-truth.test.ts` · `test/assertions-are-counted.test.ts` · `test/gate-wiring.test.ts` — all pass, real counts.
5. `timeout -k 5 200 npx tsc --noEmit` and `-p tsconfig.test.json` — clean.
6. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` and `check:verbatim:goals 2>&1 | tail -1` — OK.

## Return
Terse and structured:
1. **The category table** — every knob: name, category, the read site(s) that justify it.
2. **The two-way difference** — documented-but-unread, and read-but-undocumented.
3. **Your assertions**, one line each, and the mutation proof for each with real output.
4. **Every miscategorization or missing doc row you found** (reported, not fixed).
5. Any limit you could not close, stated plainly.
6. Each verification output.
