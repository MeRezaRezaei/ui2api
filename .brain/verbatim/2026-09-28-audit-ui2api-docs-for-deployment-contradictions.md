You are an L2 read-only auditor in /home/me/Documents/projects/ui2api. Do NOT edit any file. Do NOT run git add/commit. Do NOT run the full test suite. Wrap every shell command in `timeout -k 5 <secs>`.

TASK: produce a VERIFIED inventory of **port / data-dir / install-target contradictions** in this repo's documentation, against the code.

GROUND TRUTH (read these files, derive truth from them, do not trust my summary):
- scripts/ops/units/ui2api-api.service  (Environment= lines, WorkingDirectory, User)
- scripts/ops/units/ui2api-chrome.service
- scripts/ops/units/ui2api-xvfb.service
- scripts/ops/deploy.sh  (TARGET_DIR, API_PORT default, DATA dir handling, rsync args, health probe port, restart target)
- scripts/ops/install-services.sh
- scripts/ops/provision-ui2api-user.sh (UI2API_XVFB_DISPLAY, UI2API_CHROME_USER, profile dir)
- src/prompt/http.ts (the real default port if any)
- src/runtime/chrome-daemon.ts (UI2API_DAEMON_PORT default)
- src/prompt/driver.ts (resolveDataDir / UI2API_DATA_DIR)

DOC SURFACE to audit: README.md, AGENTS.md, and every docs/*.md. Grep for literal claims about: 9797, 9222, :99, /opt/ui2api, UI2API_DATA_DIR, data/sessions, the install target, the health-check port, the attach port, the CDP port.

RULES
- Every finding must be VERIFIED against the code. Quote the doc line (`file:line`), the exact stale text, and the code file:line that proves it wrong. If you cannot prove it stale, label it `unverified` and say why.
- Rank worst-first: a doc that sends an operator to the wrong place during an incident beats a doc that is merely stale prose. For each, give the CORRECTED replacement text, derived from the code (not invented).
- Also report which files you checked and found CORRECT, with the specific claim + the code line that makes it correct.

RETURN: a compact markdown report. Section 1: ranked defects (`file:line` | stale text | proof | corrected text). Section 2: verified-correct claims. Section 3: unverified. Section 4: the real counts (how many docs scanned, how many literal port/dir claims checked). No preamble.
