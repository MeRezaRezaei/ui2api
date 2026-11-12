You are child level **L2**. You own ONE artifact: two defects in `/home/me/Documents/projects/ui2api/scripts/install-skills.sh`. Fix them, or prove the report wrong.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`scripts/install-skills.sh`), start time, and that first action's timestamp.

## Context
This file installs the tracked `skills/` family into an agent's skills directory. It already carries one fixed regression: `--list` used to install anyway. An independent verifier just found two more defects. Read the file first.

## DEFECT 1 (HIGH) — `--link` installs nothing usable
`ln -s "$d" "$dest"` runs AFTER `mkdir -p "$dest"`, and `$d` ends in `/` because it comes from the glob `"$SRC"/*/`. So it creates `dest/<name>/<name> -> .../src/<name>/` — a real directory containing a nested symlink. `dest/SKILL.md` does not exist. The script still prints `linked <name>` and counts it, so the failure is silent.

Verified repro the verifier ran: `linked/ui2api` is a **directory**, not a symlink, and `cat linked/ui2api/SKILL.md` → `No such file or directory`.

**Required behaviour:** `--link` must make the destination BE a symlink to the source skill directory (so `<dest>/SKILL.md` resolves), or it must not claim success. Print something accurate. Do not leave a half-made directory behind on failure.

## DEFECT 2 (LOW) — `--help` leaks code
`--help` runs `sed -n '2,16p'` over the script, which reaches past the usage comment and prints `set -euo pipefail`. Print only the usage block, and make it robust to the comment block moving (do not hardcode a fragile line range — extract the block between markers or between the shebang and the first non-comment line).

## Rules
- Fix ONLY `scripts/install-skills.sh`. Do NOT edit anything under `skills/`, `test/`, `docs/`, `.brain/` (except your registry line), or `package.json`.
- Do NOT `git add`, commit, or push.
- Shell must stay `set -euo pipefail` clean and POSIX-ish-bash. No new dependencies.
- Idempotency matters: re-running over an existing symlinked destination must work, not fail or nest.
- Every command carries `timeout -k 5 <secs>`. Scratch under `/tmp/codeg-acp/` only.

## Verify before reporting — run these, keep the output
1. `--list` installs nothing: count entries in a fake `$HOME` before/after; must be equal.
2. `--target <dir with a SPACE in the path>` installs all four skills; all four `SKILL.md` files readable.
3. `--link --target <dir>`: prove with `ls -ld` that each destination is a **symlink** (`l` flag, not `d`), and that `<dest>/<name>/SKILL.md` is readable. Re-run `--link` over the same target and prove it still works (idempotent, no nesting) — check for `dest/<name>/<name>` after the second run.
4. `--help`: output contains usage, contains NO `set -euo`, exits 0.
5. Unknown flag → exit 2. No-arg default → writes only under the three documented targets (use a fake `$HOME` to prove it).
6. `bash -n scripts/install-skills.sh` clean.
7. `timeout -k 5 180 npx tsx --test test/skills-truth.test.ts` still 13/13 (you changed no skill file, but prove you broke nothing).

## Return
Terse: what you changed (with the before/after of the exact lines), each verification command's real output, and any defect you could NOT reproduce (say so plainly — a report that cannot reproduce its own finding is worth little).
