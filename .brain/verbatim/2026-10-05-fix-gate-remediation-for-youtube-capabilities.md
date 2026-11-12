You are lane `l1-gate-guidance-wrong`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: the gate's remediation advice must be executable. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE DEFECT — a gate that tells you to run a command that cannot work
`test/round-trip-record-truth.test.ts` prints remediation advice derived from the site it is
reporting on. For `youtube` it produced:

> Close it by running `node scripts/audit/record-roundtrip.mjs --site youtube --capability chat`

**`youtube` has no chat.** `capabilities/youtube/manifest.json` says *"No chat composer exists; no
chat capability is registered"*; `builtinProfile: "none"`; 7 tools, **zero** chat; its `profile.json`
has `composer:[] answer:[]`; and live `GET /sites` has youtube **absent** from 22 chat models. The
lane that found this **refused to run the command the gate told it to run** — the correct call, and
the reason this is now a defect rather than a curiosity.

**Why this matters more than a wrong string:** a remediation message is the one part of a gate a
human (or an agent) acts on. If the gate's own advice is unexecutable, then following it correctly
still fails, and the failure looks like the tool being broken. That is the gate class this whole
round has been dismantling — **a checker that cannot express what the code does** — arriving in its
most actionable form.

## WHAT TO DO
1. **Read `test/round-trip-record-truth.test.ts` and `src/prompt/registry.ts` first** and establish
   where the advice string is built and what it is derived from.
2. **Derive the advice from the site, not from a template.** A chat surface is probed as chat; a
   capability-only package is probed with `--capability <cap> --args '<json>'` and the capability must
   be **one the package actually declares**. The advice must be **copy-pasteable and correct for the
   site named**. Check the harness's real CLI contract (`scripts/audit/record-roundtrip.mjs`'s
   `--site/--capability/--args/--dry-run`) and match it exactly — including whether `args` is
   required.
3. **Then CHECK the advice you generate.** A remediation string that is not verified is prose. Make
   the gate **derive** the capability list and the argument shape from the package manifest, so it
   cannot name a capability the site does not have or omit one it does.
4. **Prefer deriving the whole command from the manifest**, and if two sites genuinely need different
   command shapes, say so. Do not invent a third form.
5. **Do NOT have the gate execute anything.** Reading the manifest and formatting a string is the
   scope. **Never launch a browser and never run a live probe from inside a gate.**

## HARD CONSTRAINTS
- You may edit `test/round-trip-record-truth.test.ts` and `src/prompt/registry.ts` (if the advice
  genuinely belongs on the registry side rather than the gate side — decide and say why).
- **DO NOT edit `package.json`** (contested — I own registration).
- DO NOT edit `scripts/audit/record-roundtrip.mjs` unless the advice cannot be correct without a real
  change there — and if so, make it a **pure** change (better CLI validation), not a new capability.
- DO NOT edit `src/prompt/pool.ts` (dirty, foreign residue), `src/prompt/http.ts`,
  `src/prompt/driver.ts`, `src/prompt/verification-class.ts` (a lane owns it right now — read it),
  `src/cli.ts`, `src/runtime/*`, `src/capabilities/*`, `README.md`, `capabilities/README.md`,
  `capabilities/roundtrip.json` (written only by the harness),
  `test/error-redaction.test.ts` (mid-edit by another lane; 2 pre-existing `tsc` errors),
  `test/no-internal-error-echo.test.ts` (ARMED security gate), `test/verification-class.test.ts`,
  `test/pool-refusal-truth.test.ts`, `test/error-contract.test.ts`,
  `test/helpers/error-contract-measure.ts`, `test/site-status-truth.test.ts`, `test/gate-wiring.test.ts`,
  `test/credential-leak-gate.test.ts`.
- **Do NOT redeploy or restart the daemon. Never launch a browser. Never touch `data/**`.**
- Stage explicit paths; re-check `git status --short` before committing; never `git add -A`.

## VERIFICATION — quote the REAL output
Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit` and `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` (`error-redaction` has 2 PRE-EXISTING errors — say so and continue if those and only those appear).
2. **The before/after advice, quoted.** Before: the `--capability chat` string for youtube. After: the exact string the gate now prints for youtube, and for at least one genuine **chat** site (so you prove both shapes, not just the exception).
3. **Every declared capability of every reported site must appear in that site's advice**, and **no capability a site does not declare may appear.** Assert that as a real test, over the whole universe the gate reports on — not a spot check.
4. **THE FALSIFIERS.** On byte-identical copies, then restore:
   (a) remove a capability from a manifest in a scratch copy → the advice must stop naming it. Quote.
   (b) make the advice template hardcode `chat` again → RED naming it. Quote.
   (c) a site with **zero** chat and **zero** capabilities, if one exists, must produce advice that says so honestly rather than emitting an empty or wrong command. Quote it.
5. `timeout -k 5 500 node --import tsx --test test/round-trip-record-truth.test.ts test/site-status-truth.test.ts test/registry.test.ts`
   **`round-trip-record-truth` is RED by design on three sites whose own measurement CONTRADICTS a published `verified` claim** (deepseek, kimi, tencent-aistudio). That red is not yours — confirm your change did not add to it and say so. youtube currently measures healthy (`RETURNS-DATA`), so youtube must **not** appear as a gap; if it does, you changed the gate's verdict rather than its advice, which would be a defect — report it loudly.
6. Anti-vacuity: reverting must turn a pin red. Prove it, restore.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-gate-guidance-wrong`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `test/round-trip-record-truth.test.ts` (+ `src/prompt/registry.ts` if the advice belongs there), start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `test: the gate's remediation command is derived from the manifest — it stopped telling youtube to be probed as a chat site`.

## REPORT BACK (≤250 words)
- where the advice is built, and what it was derived from before
- the derivation you chose, and why advice belongs on the gate side (or the registry side)
- the before/after strings for youtube AND for a real chat site, quoted
- the whole-universe assertion: every declared capability present, no undeclared one present
- falsifiers (a)(b)(c), quoted
- confirmation the intended CONTRADICTED red did not grow and youtube stayed healthy
- anti-vacuity, quoted
- tsc + all suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
