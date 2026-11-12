You are an L2 investigation lane (child level L2) in /home/me/Documents/projects/ui2api. Your job is EXACTLY ONE thing: find and characterise the 1 surviving measured-infra-address leak in the sanitized public copy. You produce an ANSWER, not a refactor. Do NOT edit any file. Do NOT spawn subagents.

## CONTEXT

This repo (`ui2api`) turns any website into an API driven by the user's own real logged-in browser session. It therefore contains real operator infrastructure detail: private IP addresses, hostnames, ports, internal service names. Publishing a private address in a public repository is a real disclosure even with no credentials attached — it maps someone's internal network for a scanner.

GitLab CI measured the sanitized public copy and found:

    measured infra addresses    priv=58     pub=1      FAIL

The private full copy has 58 such addresses (expected — it is private and meant to be complete). The PUBLIC copy must have ZERO. It has 1. That single survivor is your target.

A previous lane's analysis of this area was wrong and over-claimed cleanliness, so trust these CI numbers over any prior prose.

## WHAT COUNTS AS A "MEASURED INFRA ADDRESS"

Read `scripts/ci/make-public-repo.sh` to find the exact detector — the script holds the pattern list that produced the `pub=1`. Look for the class/function that counts "measured infra addresses" and reproduce its patterns exactly. It is almost certainly private RFC1918 addresses and/or internal host:port pairs, possibly with a nearby label word that makes the hit unambiguous (e.g. a line that reads like `<label> 10.x.x.x:port`).

Be aware the detector may deliberately EXCLUDE loopback (127.0.0.1 / ::1) and public addresses, since those are not disclosures — only genuinely private/internal ones count. Confirm which by reading the code, and report what the detector's intent is.

## METHOD

1. Read the detector in `scripts/ci/make-public-repo.sh` and extract its exact address patterns.
2. Build or locate the SANITIZED public copy. The full `scripts/ci/make-public-repo.sh` run takes ~10 minutes (bound it: `timeout -k 5 900`), but the expensive part is scanning BOTH columns. The path-stripping step itself (`git filter-repo --invert-paths --paths-from-file scripts/ci/public-repo-paths.txt`) takes seconds. Fastest valid route: build only the sanitized copy, then apply the detector's own patterns across its FULL history (all commits, all blobs), because the leak may sit in a commit the tip no longer shows. Bound the whole scan.
   Useful: `git -C <copy> rev-list --all | while read c; do git grep -nE '<patterns>' $c --; done` for per-commit reach, and `git -C <copy> rev-list --objects --all` + `git cat-file` for a full blob sweep. Use whichever is faster; bound it.
3. Locate the single survivor. Report the FILE PATH, the COMMIT SHA, the QUOTED line (redact nothing — this stays inside the repo and the report is internal), and whether it is still present at the sanitized copy's TIP or only in history.

## THE CRITICAL QUESTION I NEED ANSWERED

Is this survivor removable by PATH-STRIPPING (i.e. the file it lives in can simply be added to `scripts/ci/public-repo-paths.txt`), or is it EMBEDDED inside a file that must otherwise survive (a handoff doc, a CI log excerpt, a test fixture, a README) so that deleting the path would remove legitimate content and a content-scrub is required instead?

That distinction decides the fix, and it is the whole reason this lane exists. State it explicitly.

Also state: is the address a LIVE, currently-reachable host, or a historical/decommissioned one? Check the repo (docs, systemd units, scripts, deploy config) for evidence either way. If it is live, say so plainly and treat it as higher severity.

## DELIVER — an ANSWER, not a patch

1. The single leak: path, commit SHA, quoted line, present-at-tip or history-only.
2. The detector's exact patterns and its stated intent (what it excludes and why).
3. Is it live or historical, with the evidence you based that on.
4. PATH-FIX vs CONTENT-FIX (see the critical question), with a concrete minimal diff proposal. I will review it; do not apply it.
5. Whether the other 57 private-only addresses are correctly absent from the public copy, or whether some of them are ALSO leaking and the count of 1 is a detector artefact. Spot-check a sample and say what you found — a detector that under-reports is worse than one that over-reports.
6. Commands run and real output. A timeout (exit 124) is a NAMED FAILURE to report, not a silent retry.
7. What you could NOT determine, named plainly.

CONSTRAINTS: every command bounded with `timeout -k 5 <secs>`. Read-only — do not modify the repo, and do not run `git checkout`, `git stash`, `git add`, or `git commit`. Other lanes are working in this tree concurrently.
