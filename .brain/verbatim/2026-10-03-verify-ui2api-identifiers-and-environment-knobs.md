You are a child agent at LEVEL L2 (read-only research slice). You own NO files. You must not create, edit, or write ANY file. You only read and report.

Working directory: /home/me/Documents/projects/ui2api

TASK: Establish which identifiers are REAL, so a documentation file never names a nonexistent one. Produce three exact, verified lists.

Every command you run MUST be bounded with `timeout -k 5 <secs>`, e.g. `timeout -k 5 30 bash -c '...'`.

LIST A — site ids backed by a package directory:
Run something equivalent to: `ls -1 capabilities/`.
For each directory name, report whether it contains a `manifest.json`. Return ONLY the ids that HAVE a manifest.json (these are real installed capability packages). Note: the repo deliberately contains at least one legacy directory with NO manifest.json — exclude it and name it separately as "legacy dir, no manifest".

LIST B — builtin chat profile keys:
Find the `BUILTIN_PROFILES` map in `src/profile/profile.ts` and report every key exactly as spelled. Do not count them, do not comment on how many there are — just list the exact key strings.

LIST C — knobs that genuinely exist as a literal string:
These exact `UI2API_*` names are the candidates to verify. For EACH one, run `grep -rl "<NAME>" src/ scripts/` and report the first matching file path, or "ABSENT" if no file matches:
UI2API_HEADED, UI2API_PROMPTD_TOKEN, UI2API_PROMPTD_PORT, UI2API_CHROME, UI2API_CHROME_PATH, UI2API_CHROME_USER, UI2API_ATTACH_PORT, UI2API_DATA_DIR, UI2API_POOL_MIN, UI2API_DEFAULT_MIN_INTERVAL_MS, UI2API_XVFB_DISPLAY, UI2API_DEBUG, UI2API_REQUEST_TIMEOUT_MS, UI2API_WIGOLO_ALLOW_REMOTE, UI2API_SINGLE_PROCESS, UI2API_CHROME_NO_SANDBOX, UI2API_USER_DATA_DIR, UI2API_ACCOUNT, UI2API_LIGHT
Do NOT include UI2API_VERSION in the list (it is documented as a local const, not an env knob — just confirm in one line whether the literal exists anywhere in src/ or scripts/).

Return three clearly separated sections (LIST A, LIST B, LIST C) in plain text, no commentary. For LIST A and B, exact spellings only. For LIST C, one line per name as `NAME -> file/path` or `NAME -> ABSENT`.
