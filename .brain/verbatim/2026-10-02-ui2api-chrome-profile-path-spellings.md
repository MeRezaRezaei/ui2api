You are an L3 read-only audit lane in the git repo /home/me/Documents/projects/ui2api. You may NOT edit any file. You may NOT run git add/commit/push/checkout/stash/reset. Every command must be bounded with `timeout -k 5 <secs>`. NEVER read any file INSIDE a Chrome profile directory (no /home/ui2api/.ui2api-chrome/** or /home/ui2api/.config/ui2api-chrome/** contents — cookies/tokens/databases are forbidden). You may run `ls -ld`/`du -sh`/`stat` on those directories as wholes, and `git` history commands.

GOAL: determine whether the two profile path spellings in this repo are/were ever TWO GENUINELY DIFFERENT CONCEPTS, or the SAME concept spelled twice.

The two spellings:
- `/home/ui2api/.config/ui2api-chrome`  — used by src/runtime/chrome-owner.ts (PROFILE_CANDIDATES[0] under join(home,".config")), the systemd unit scripts/ops/units/ui2api-chrome.service, the provision script scripts/ops/provision-ui2api-user.sh (CHROME_DIR=".config/ui2api-chrome"), and several docs. This is what the LIVE chrome daemon actually runs with.
- `/home/ui2api/.ui2api-chrome` — used ONLY by src/runtime/requirements.ts (defaultCopiedProfileProbe at line 240, plus message strings at 397/401/410). Its comment at 235-236 calls it "the machine-owned browser home: the ui2api user's copied Chrome profile (wave-19 seam)".

ANSWER THESE FOUR QUESTIONS, each with the exact command output that produced it:

Q1. GIT HISTORY of the dot spelling. Run something like:
   `git log --oneline -S'.ui2api-chrome' -- src/ scripts/ | head -40`
   and `git log --oneline -S'".ui2api-chrome"' -- src/runtime/requirements.ts | head -20`
   and `git log --oneline -S'CHROME_DIR' -- scripts/ops/provision-ui2api-user.sh | head -20`
   Report: when was `.ui2api-chrome` introduced, and was there EVER a commit where the provision script or the systemd unit pointed at the dot spelling (i.e. did it migrate FROM dot TO .config, or was the dot spelling born already wrong)?

Q2. WAS IT EVER A DIFFERENT CONCEPT? Find any commit, doc, or script that describes a "copy" of a Chrome profile — search git log and the tree for `copy-of-official-Chrome`, `copied Chrome profile`, `machine-owned browser home`, `cp -r` near chrome, `rsync` near chrome. Determine whether ".ui2api-chrome" ever had a provisioning step of its own, or whether it was always just a path literal in the readiness probe with nothing creating it.

Q3. FULL SITE SWEEP. List EVERY file in the working tree (exclude .git, node_modules, dist, graphify-out, .brain, capabilities/model-verification.json) that mentions EITHER spelling. For each, quote the exact line(s) and classify each site as AGREEING-WITH-LIVE (`.config/ui2api-chrome`), DISAGREEING (dot spelling), or INDIRECT (mentions `ui2api-chrome` as a service/unit NAME, or as a /tmp temp-dir prefix like `ui2api-chrome-XXXX`, which are NOT profile paths). Include docs/*.md, AGENTS.md, scripts/**, src/**, test/**. Be exhaustive and precise — I need every disagreeing site quoted verbatim with file:line.

Q4. Check specifically whether `scripts/ops/launch-ui2api-chrome.sh` and `scripts/ops/units/ui2api-xvfb.service` and `scripts/ops/units/ui2api-api.service` contain a `--user-data-dir` at all, and what it says.

DELIVER a compact report:
- Q1 answer with the git log output
- Q2 answer with evidence
- Q3 as a table: file:line | exact quoted line | AGREE/DISAGREE/INDIRECT
- Q4 verbatim
- A final one-line verdict: "same concept expressed twice" vs "two genuinely different things", with the single strongest piece of evidence for that verdict.
Do not editorialize beyond the evidence. Quote real command output only — never invent output.
