You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: establish whether `ui2api vault tighten` is SAFE to run against the real vault, and produce its dry-run report. You must NOT actually tighten anything. Do NOT spawn subagents.

## THE FINDING THAT PROMPTED THIS

A sibling lane measured the real session vault on this box:

    755 ui2api:ui2api data
    755 ui2api:ui2api data/sessions
    700 ui2api:ui2api data/sessions/chat.deepseek.com     <- already hardened

    123 readable vault-scope files are world-readable 0644
      state.json    x64
      accounts.json x59
    inside 124 of 133 directories at 0755

These are REAL captured browser sessions — cookies, localStorage, Bearer tokens. Readable by any local user. Zero recurrences: every one predates the hardening commit `cef7af1`, so it is residue rather than an active regression. The suite records this in `test/vault-permission-census.test.ts` and the project's existing remedy is a `ui2api vault tighten` subcommand (`src/cli.ts` around line 1103, documented as dry-run by default).

The vault is owned by a service user `ui2api`; the test runner and probably your shell run as a different user, so 9 vault-scope subtrees are not readable by you at all. That is the hardening working, not an obstacle.

## YOUR JOB — SAFETY ESTABLISHMENT, NOT EXECUTION

1. **Read the implementation.** Find `vault tighten` in `src/cli.ts` and whatever it calls in `src/runtime/`. Determine EXACTLY what it changes. Specifically, answer:
   - Does it only change permission BITS (chmod), or does it ever move, rewrite, delete, re-serialize, or re-encrypt a file?
   - What modes does it apply to files, and to directories? Are directories tightened too, and does that risk making the vault unreadable to the service that needs it?
   - What is the DEFAULT (dry-run vs apply)? Is there a flag required to actually apply?
   - Does it need to run as the owner (`ui2api`)? Does it need sudo?
   - Is it idempotent? Is it reversible — i.e. if it over-tightens and breaks the running service, is there a documented way back?
   - Does anything else in the codebase depend on the current modes (e.g. a systemd unit, a deploy script, the daemon reading the vault as a specific user)?

2. **Run the DRY RUN for real**, bounded, and capture its output. Something like:

       timeout -k 5 120 npx tsx src/cli.ts vault tighten --dry-run
       # or whatever the real flag is — READ the source to find the true flag; do not guess

   If it must run as `ui2api` and you cannot sudo, say so plainly and report what you could learn from the source plus a run as your own user if that is safe and meaningful. **Do not use sudo.** If sudo appears necessary, stop and report that it is — do not attempt privilege escalation.

3. **Identify the blast radius precisely.** How many files and directories would change mode? Are any of them OUTSIDE the vault (e.g. would it touch `capabilities/`, `.opencode/`, or the repo itself)? A permissions tool that walks too broadly is a much bigger problem than the leak it fixes.

4. **Flag anything that would BREAK the running service.** This box runs a real daemon: `ui2api-api.service` (`promptd`) and `ui2api-chrome.service`, both running AS the `ui2api` user (see `scripts/ops/provision-ui2api-user.sh` and any systemd unit files). If tightening modes would stop either from reading the vault, that is a hard blocker and you must say so loudly. Check whether the service user is the vault owner (then it is fine) and whether any group-read access is currently load-bearing.

5. **Give a clear recommendation**: is this safe to apply, safe with caveats, or unsafe? Name the caveats.

## HARD CONSTRAINTS (binding)

- **NEVER print secret material.** No cookie values, no tokens, no `state.json` contents, no Authorization headers. Paths, owners, and modes ONLY. If you must show that a value exists, show its length or a hash prefix.
- **Do NOT modify any file's permissions.** You are establishing safety, not applying the fix. Do not run `chmod`, `chown`, or the tighten command without its dry-run flag. If a command you run turns out to APPLY rather than preview, stop immediately and report exactly what it did.
- Do NOT edit any file in the repo, and do not run `git add`/`commit`/`checkout`/`stash`. Other lanes share this tree.
- Do not use `sudo`.
- Every command bounded with `timeout -k 5 <secs>`. Exit 124 is a NAMED FAILURE to report.
- Reading file modes across the vault is fine and encouraged (`stat`, `find -printf`); reading file CONTENTS is not.

## DELIVER
1. Exactly what `vault tighten` changes, and confirmation that it is chmod-only (or the contrary, if it is not).
2. Modes applied to files and to directories.
3. Default dry-run or apply; the true flag; whether sudo/owner is required.
4. Idempotent? Reversible? How to undo if it over-tightens.
5. The real dry-run output, quoted.
6. Blast radius: exact counts, and confirmation of what is OUTSIDE the vault.
7. Whether the running `ui2api` services would break. This is the most important question in the report — answer it explicitly and first.
8. Your recommendation: safe / safe-with-caveats / unsafe, with the caveats named.
9. Commands + real output.
10. What you could NOT determine, named plainly.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
