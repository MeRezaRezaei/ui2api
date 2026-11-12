You are lane `l1-registry-stale-counts`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm, Markdown).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: the agent registry must not carry bare test counts that rot. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL — a live gate failure, reproduce it first
`test/doc-unverifiable-counts.test.ts` is **RED right now** on four hits, all in **`docs/agent-registry.md`** (a COMMITTED file, not a foreign untracked one):

```
docs/agent-registry.md:27  [per-file-count] "skills-truth 18"
docs/agent-registry.md:29  [per-file-count] "gate-wiring 52"
docs/agent-registry.md:49  [suite-ratio]   "105/105"
docs/agent-registry.md:58  [per-file-count] "test/wire-layer-overhead-truth.test.ts 96"
```

The defect class: `docs/agent-registry.md` is an **append-only historical ledger** — every row records what a lane measured *on the day it ran*. Those numbers were true then and are false now, and they will be false again after every future change. So a bare `18` or `105/105` in a ledger is **structurally unverifiable**: it can never be kept true, because its truth is a function of a repo that has since moved on.

`AGENTS.md` already states the rule this violates, in its own words: *"No suite total is claimed here, and that is deliberate (GOAL 110) … A hand-typed '(28/28)'-style total is unverifiable and can only rot silently … Get the truth from the run, never from prose."*

**Fix the CLASS, not the four strings.** Read `test/doc-unverifiable-counts.test.ts` first to learn exactly what it forbids and why, then decide the honest shape for a historical ledger row. The right answer is almost certainly one of:
- reword the ledger rows so a measurement is **labelled as a dated observation** ("18 tests as of 2026-09-14, this run") rather than a present-tense fact, so the claim is honestly scoped and the gate is satisfied by construction; or
- if the gate has an allow-list mechanism for exactly this case (read it — it may already distinguish "a doc asserting a current number" from "a dated log entry"), use it **only if the exemption is semantically right**, and say why it is right rather than convenient.

**Do not simply delete the numbers** if that loses the evidence the row exists to carry — the point of the ledger is that a crash-resume reader can see what was proved. Scope them, do not erase them. And do NOT weaken or delete the gate's rule to make it pass.

Also check: are there OTHER bare counts elsewhere in `docs/agent-registry.md` (and `.brain/agent-registry.md`) that the gate does not currently catch but would rot the same way? Fix the class in the file, not just the four lines, and report how many you found versus how many the gate named.

## HARD CONSTRAINTS
- You may edit `docs/agent-registry.md`, and `test/doc-unverifiable-counts.test.ts` ONLY if the fix genuinely requires a rule clarification (say why). Prefer fixing the doc.
- DO NOT edit `package.json`, `src/**`, `.brain/verbatim*`, `data/**`, `README.md`, `capabilities/README.md`, `AGENTS.md`.
- **`.brain/agent-registry.md` is CONTENDED — append-only, never rewrite or sed it, and prefer not to edit it at all.** Other lanes are appending right now. If you must touch it, APPEND only.
- DO NOT edit `test/site-status-truth.test.ts` (closed in `858e87b`), `test/capability-untested-critical-path.test.ts`, `test/no-internal-error-echo.test.ts`, `test/capability-output-truth.test.ts`, `test/gate-wiring.test.ts`, `test/production-readiness-gate.test.ts`, `test/credential-leak-gate.test.ts`, `test/error-redaction.test.ts` (mid-edit by another lane; 2 pre-existing `tsc` errors).
- DO NOT `git add -A`. Stage explicit paths; re-check `git status --short` immediately before committing.

## VERIFICATION — run these and quote the REAL output
Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` — `test/error-redaction.test.ts` has 2 PRE-EXISTING errors. If your run reports those and ONLY those, say so and continue.
3. `timeout -k 5 420 node --import tsx --test test/doc-unverifiable-counts.test.ts` — must be GREEN. Quote the before (4 named hits, named above) and the after.
4. The sibling doc gates, which read the same docs and are the ones your edit could break: `timeout -k 5 500 node --import tsx --test test/doc-numbers-truth.test.ts test/doc-allow-list-liveness.test.ts test/site-status-truth.test.ts`
   NOTE `doc-numbers-truth` has a **pre-existing red on 4 UNTRACKED test files from other lanes** — identical with your change stashed. Prove that: run it, stash your change, run it again, and quote that both give the SAME failure set. That is how you show your edit did not cause it.
5. `timeout -k 5 420 node --import tsx --test test/audit-transcript-gate.test.ts` — it also reads the registry; must stay green.
6. **ANTI-VACUITY CHECK, and this is the part that matters:** prove your fix did not simply make the gate stop looking. Show that the gate still catches a **freshly introduced** bare count — add a bogus `test 42` line to a scratch copy of the registry (or re-add the original wording temporarily), confirm the gate goes RED naming it, then restore. Quote both. A gate that passes because it stopped reading is worse than the red you started with.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-registry-stale-counts`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `docs/agent-registry.md`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `docs: scope the registry's test counts as dated observations — a ledger cannot hold a present-tense number`.

## REPORT BACK (≤250 words)
- what the gate forbids and why, in one line each for the two categories it names
- which fix shape you chose for the ledger rows and why it is honest rather than convenient
- how many bare counts you found in the two registry files versus the 4 the gate named
- the before/after gate run quoted, plus the anti-vacuity red
- the doc-numbers-truth stashed-vs-unstashed proof that your edit did not cause it
- tsc + all suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
