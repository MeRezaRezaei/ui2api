You are a bounded L2 research child. Read-only. You MUST NOT write or edit any file. Work dir: /home/me/Documents/projects/ui2api. Every command you run MUST be prefixed with `timeout -k 5 N` sized to the command (use 30 for greps/reads, 60 for shell script reads / anything heavier). No open-ended waits.

CONTEXT: I am writing a skill at skills/ui2api-operate/SKILL.md teaching an AI agent to RUN ui2api. I need the EXACT operational facts of the persistent-Chrome daemon and the dedicated-Linux-user point of use. Precision matters more than volume.

TASK — report each precisely with a `path/file.ts` cite and a verbatim quote where the exact string matters:

1. `src/runtime/chrome-daemon.ts`: the exported functions `startChromeDaemon`, `chromeDaemonStatus`, `findOwnerChrome`, `resolveAttachPort`, `stopChromeDaemon` — for each: its signature, what it returns (the shape of the status object: field names), and the EXACT refusal/error message strings, especially (a) the adopt behaviour of `start` when a Chrome for the owner is already running on ANOTHER port, and (b) the refusal of `stop` when the recorded daemon is not ours. Quote those two strings verbatim — I want them accurate.

2. `src/runtime/chrome-owner.ts`: `resolveChromeOwner` and `chromeOwnerStatus` — signatures, returned shape, default owner, how `UI2API_CHROME_USER` is read, and the profile path it resolves to.

3. `src/runtime/browser.ts`: ONLY the `launchBrowser()` seam and its env resolution. Report: the exact env var literals it reads (grep for `UI2API_` in that file and list them with the line numbers), the resolution ORDER (e.g. attach > user_data_dir > chrome > chromium), and how `UI2API_HEADED` decides headed vs headless. I especially need the precise truth about what happens when `UI2API_HEADED=1` but no DISPLAY is set — quote the code that falls back to `--headless=new`.

4. `scripts/ops/provision-ui2api-user.sh`: what it creates (user, profile dir, the two systemd unit NAMES verbatim), the `--no-systemd` flag, the `UI2API_XVFB_DISPLAY` default value, and whether it is idempotent (quote the comment or code that says so).

5. The Xvfb invocation the repo actually documents/uses: grep the repo (`timeout -k 5 40 grep -rn "Xvfb" --include=*.md --include=*.sh --include=*.ts . | head -20`) for the exact display number and screen geometry used, and report every distinct form found. Also report the exact `DISPLAY=:99` + `ui2api chrome start` pairing if it appears anywhere.

6. `src/prompt/posture.ts`: the posture report shape — the EXACT field names (`headful`, `headlessDegraded`, and any others) and how they are computed, plus the value of the Xvfb/display env knob it reads.

7. `src/runtime/ssrf.ts`: what the origin-pinning guard actually does, its exported function names, and the exact refusal/error message strings. Quote the strings.

RETURN FORMAT: compact bulleted report, facts + citations + quoted strings only. No preamble, no advice. If something is unknowable, say `UNKNOWN` explicitly. Under 130 lines.
