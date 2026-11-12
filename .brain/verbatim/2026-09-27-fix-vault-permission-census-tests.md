Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Other agents work in this tree concurrently. Be efficient: 2-3 measurement commands, then implement, then verify. Do not spend many turns exploring.

## FILE OWNERSHIP — YOU OWN EXACTLY ONE FILE
`test/vault-permission-census.test.ts` (committed, 6 tests, currently 5 pass / 1 fail). Your ONLY writable file.
Do NOT touch `src/**`, any other `test/**` file, `.brain/**`, `docs/**`, `AGENTS.md`, `README.md`, `package.json`, or CI config. Another agent owns `src/runtime/session-store.ts`. `package.json` is mine.

## TWO REAL DEFECTS — both confirmed by real runs, not speculation

### DEFECT 1 — an unsound signal makes the test a permanent false positive (fires locally on every run)
Currently 5/6. The failure:
```
✖ real vault: a 0600 snapshot is not merely inside a 0755 dir (dirs are tight too)
  AssertionError: RECURRENCE: a group/other-accessible vault DIRECTORY was created
  or touched AFTER the mkdirVaultDir 0700 enforcement landed. Every credential dir must be 0700.
  + [ 'sessions (mode 755, mtime 2026-09-27T17:33:09.566Z)' ]
```
This is a FALSE POSITIVE. Proof from `stat -c '%n mode=%a mtime=%y btime=%w' data/sessions data/sessions/gemini.google.com data/sessions/youtube.com`:
```
data/sessions                  mode=755 mtime=2026-09-27 19:33:09
data/sessions/gemini.google.com mode=700 mtime=2026-09-22 14:46:12
data/sessions/youtube.com       mode=700 mtime=2026-09-16 20:20:55
```
The credential dirs are `700` — `mkdirVaultDir`'s enforcement WORKS, there is no recurrence. The container's mtime moved to 19:33 only because a legitimate capture created a directory INSIDE it. **`mtime >= HARDENED_AFTER` is not a creation signal for a parent directory** — it only means "something was written beneath this at some point since". `btime` is equally useless: all three report the same 13:07:05 despite mtimes spanning 11 days.

The fix: for a directory, **the mode itself is the evidence** (a `0700` dir is positive proof the seam sealed it), and "did the seam regress?" is answered BEHAVIOURALLY — create a credential dir through the public API in a TEMP dir and assert it comes out `0700`. That is a true hard gate, it goes red the instant someone drops the `mode:`/chmod, and it needs no `data/` at all. The leftover 0755 state then belongs in a non-blocking dated SENSOR, which is what this file already does for files. **Defend the hard-gate vs sensor split in your report.**

### DEFECT 2 — it does not degrade honestly when `data/` is absent (CI, CONFIRMED RED)
Real GitLab pipeline 292, job 639, commit `2da080c`:
```
✖ censusing the real data/ tree changes nothing under it (before == after)
  AssertionError: precondition: a real data/ tree has entries to fingerprint
```
On a clean CI checkout there is no `data/`, and rather than degrading honestly the test fails its own precondition — contradicting this file's stated design. Fix it so the read-only property is still PROVEN when a tree exists, and reported honestly (not as success) when none does.

## PROPERTIES YOU MUST NOT REGRESS — the file already does these well
- READ-ONLY, proven twice: a before/after fingerprint of the real tree, and a source scan asserting its own source has no mutating fs call. Keep both.
- Synthetic-tree non-vacuity proof. Keep it, and confirm it still proves the classifier works.
- The genuine residual must stay visible: `data/sessions` is `0755`, enumerating every account slug to any local user even though the dirs beneath are `0700`. That is a REAL finding — report it as a named dated sensor. Do NOT hide it to go green, and do NOT make it the hard-red thing.
- Re-measure and report the real numbers: 130 of 147 vault-scope files world-readable (0644), 127 of 144 vault dirs 0755 — legacy residue from before commit `cef7af1` (2026-09-26T13:56:22+02:00). Do NOT hardcode those as an equality: a gate pinned to an exact count is red-today and red-after-the-operator-fixes-it, and a permanently-red gate gets skipped.

## RULES
- **Never write to, chmod, move, or rewrite anything under the real `data/`.** Read-only. All test writes go to a temp dir.
- Do NOT edit `src/**` — another agent owns `session-store.ts`. If the dir enforcement needs a change, REPORT it precisely instead.
- Do not weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Assert inside real top-level `test(...)`, never in a bare `describe` body.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — I stage. A shorthand stage once swept four in-flight agents' files into my commit.

## VERIFY — report REAL numbers
- Corrected file GREEN against the real tree as it stands today, with the 0755 parent present.
- Seam-break mutation → real RED output. Mutate a COPY in a temp root; never edit `src/`, never touch `data/`.
- The no-`data/` behaviour → real output showing honest degradation.
- `npx tsc --noEmit` and `npm run typecheck` → clean.

## REPORT BACK
- Lead with: why mtime is unsound here, and what the correct signal is.
- The hard-gate vs sensor split, defended.
- The three real outputs (green on real tree, red on broken seam, honest with no data/).
- The residual 0755-container finding in one line.
- Real counts, both tsc results.
- Anything that contradicts this brief.
