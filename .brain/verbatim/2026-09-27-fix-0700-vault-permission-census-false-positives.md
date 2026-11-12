Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Two other agents work in this tree concurrently.

## FILE OWNERSHIP — YOU OWN EXACTLY ONE FILE
`test/vault-permission-census.test.ts`. That is your ONLY writable file.
Do NOT touch `src/**`, any other `test/**` file, any `.brain/` file, `docs/**`, `AGENTS.md`, `README.md`, `package.json`, or CI config. `package.json` is mine — report the test name you used. Another agent owns `src/runtime/session-store.ts`; do not edit it.

## THE BUG — a gate I shipped is a permanent false positive, and it fired on its first real run

I committed `test/vault-permission-census.test.ts` (6 tests) in `cfc8fab`. After the operator re-captured their sessions, it went **5/6**. The failure:

```
✖ real vault: a 0600 snapshot is not merely inside a 0755 dir (dirs are tight too)
  AssertionError: RECURRENCE: a group/other-accessible vault DIRECTORY was created
  or touched AFTER the mkdirVaultDir 0700 enforcement landed. Every credential dir must be 0700.
  + [ 'sessions (mode 755, mtime 2026-09-27T17:33:09.566Z)' ]
```

**It is a false positive, and here is the proof — do not take my word for it, re-measure it yourself:**

```
$ stat -c '%n mode=%a mtime=%y btime=%w' data/sessions data/sessions/gemini.google.com data/sessions/youtube.com
data/sessions                mode=755 mtime=2026-09-27 19:33:09 btime=2026-09-27 13:07:05
data/sessions/gemini.google.com mode=700 mtime=2026-09-22 14:46:12 btime=2026-09-27 13:07:05
data/sessions/youtube.com       mode=700 mtime=2026-09-16 20:20:55 btime=2026-09-27 13:07:05
```

Read that carefully, because it settles three things at once:

1. **The credential dirs are `700`.** `mkdirVaultDir`'s enforcement is WORKING. The re-capture sealed every account dir it created. There is no recurrence.
2. **`btime` is useless here** — all three report the same `13:07:05` even though one has a 2026-09-16 mtime. It is not tracking real creation; do not reach for it as the "created after" signal.
3. **The parent's mtime MOVED (`19:33`) while its mode stayed `755`.** `data/sessions` is a legacy container, and its mtime bumps **every time any account dir is created inside it**. So `mtime >= HARDENED_AFTER` is not a creation signal for a PARENT directory — it is a signal that "someone wrote a directory somewhere beneath this one, at any point since". The gate will therefore fire on **every future run where any capture happens, forever.** That is the permanently-red gate I explicitly told the previous agent to avoid, and it is the exact failure mode this repository keeps hitting: **a check that cannot distinguish "the seam is broken" from "an old parent got touched by a correct write" is not a gate, it is a tripwire.**

## YOUR TASK

1. **Fix the unsound signal.** Find every place this file infers "created/touched by the new build" from a timestamp, and correct it. For a parent container directory, a bumped mtime carries no information about the mode. Decide, and DEFEND, what the right signal is — my suggestion is that **the mode itself is the evidence for a dir** (a `0700` dir is a positive proof the seam sealed it) and that the "did the seam regress?" question is answered BEHAVIOURALLY, not by inspecting historical artifacts.
2. **Make the dir class as strong as it can honestly be.** The genuinely valuable property is not "no 0755 dir exists" (legacy ones do, and that is not a defect) — it is "**a credential dir created through the public API today is 0700**". That is a real behavioural pin, it goes red the moment someone drops the `mode:`/chmod, and it needs no `data/` at all so it works on CI. If you build that, the historical census becomes a non-blocking dated SENSOR for the leftover state, which is what the file was already designed to do for files. Say plainly which parts are hard gates and which are sensors, and why.
3. **Keep the file's existing good properties intact** — do not regress these:
   - it is READ-ONLY and proves it with a before/after fingerprint over the real tree, plus a source scan for mutating fs calls. Keep both.
   - it degrades honestly (not vacuously-successfully) when `data/` is absent, as on clean CI.
   - it has a synthetic-tree non-vacuity proof. Keep it.
4. **Separate the real, still-open finding.** There IS a genuine residual exposure here and you must keep reporting it: the top-level `data/sessions` container is `0755`, so it enumerates every account slug to any local user even though the dirs beneath it are `0700`. That is real and the operator should see it. Report it as a named, dated sensor — do NOT hide it to make the test green, and do NOT let it be the thing that goes hard-red either.
5. **The permanent-red test.** Prove the new file is NOT permanently red and NOT permanently green: it must be **red** if you break the seam's dir enforcement (mutate a copy in a temp root — do NOT edit `src/`, and do NOT touch `data/`), and **green** against the real tree as it stands, today, with the 0755 parent present. Report both real outputs.

## RULES
- **Never write to, chmod, move, or rewrite anything under `data/`.** Read only.
- Do NOT edit `src/**` — another agent owns `session-store.ts`. If the dir enforcement itself needs a fix, REPORT it precisely instead.
- Do not weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Assert inside real top-level `test(...)`, never in a bare `describe` body.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages.

## VERIFY — report REAL numbers
- The corrected file: real `tests`/`pass`/`fail`, green against the REAL tree today.
- The seam-break mutation: real red output.
- Confirmation the read-only property still holds (fingerprint + source scan).
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- A clear statement of which assertions are HARD GATES and which are SENSORS, and the residual 0755-container finding in one line.

## REPORT BACK
- Lead with: why mtime is unsound here, and what the correct signal is.
- The hard-gate vs sensor split, defended.
- Both mutation outputs (red on broken seam, green on real tree).
- The residual 0755 container finding, stated plainly.
- Real counts, both tsc results.
- Anything that contradicts this brief — if you think my proof above is wrong, say so and show the measurement.
