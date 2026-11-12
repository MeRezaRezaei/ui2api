READ-ONLY AUDIT. Repo: /home/me/Documents/projects/ui2api. Do NOT modify, create, or delete ANY file. Do NOT run git add/commit. Do not run npm install. Every command must be bounded: prefix with `timeout -k 5 <secs>` (e.g. `timeout -k 5 30 grep -rn ...`). Never run scripts/ops/provision-ui2api-user.sh, deploy.sh, install-services.sh, or restart anything. Never write to data/.

GOAL: I am fixing a duplicate-definition bug where scripts/ops/provision-ui2api-user.sh wrote its own inline systemd unit heredocs that contradicted the shipped units in scripts/ops/units/ (specifically ui2api-api.service running `npx tsx $REPO/src/cli.ts promptd` with WorkingDirectory=<git checkout> instead of `/usr/bin/node /opt/ui2api/dist/cli.js` with WorkingDirectory=/opt/ui2api).

YOUR TASK: find OTHER instances of the SAME class of bug — anywhere in the repo, a second/duplicate definition of a value that scripts/ops/units/*.service or scripts/ops/deploy.sh owns, that could silently disagree with it. Concretely, hunt for:
1. Any other file (script, doc, markdown, test, .brain/, docs/, systemd-ish snippet) that defines or restates a systemd unit for ui2api-xvfb / ui2api-chrome / ui2api-api.
2. Any place restating the daemon's ExecStart / WorkingDirectory for promptd or ui2api-api.
3. Any place restating the ports 9222 (UI2API_DAEMON_PORT / UI2API_ATTACH_PORT) or 9797 (UI2API_PROMPTD_PORT) as a unit-level value, where it could drift from scripts/ops/units/*.service.
4. Any place restating UI2API_DATA_DIR, UI2API_XVFB_DISPLAY (`:99`), UI2API_CHROME_USER, the `/opt/ui2api` deploy target, or `/home/ui2api/.config/ui2api-chrome` profile path in a way that is a SYSTEMD/service definition rather than ordinary documentation prose.
5. Any other shell script that writes a *.service file by heredoc or inline write (`cat > ... .service`, `tee ... .service`, printf into a .service).

METHOD: use grep -rn with excludes for node_modules, .git, graphify-out, data/. Also read scripts/ops/deploy.sh fully and docs/DEPLOY.md fully — I need to know exactly what docs/DEPLOY.md tells a new operator to run, in order, and whether any documented step still leads to a stale service.

IMPORTANT DISTINCTION I need you to make: a doc that merely PROSES about a unit or port is not necessarily drift (docs/TROUBLESHOOTING.md quoting an ExecStart line inside a post-mortem is fine). What matters is (a) something that EXECUTES and installs/writes a service definition, or (b) a doc that instructs a human to run a command that would install a divergent service. Report those separately from harmless prose.

ALSO: note that test/doc-rot-truth.test.ts and .brain/parked-gates/doc-rot-truth.test.ts already assert things about ExecStart paths and /dist/ — tell me exactly what they already cover so I do not duplicate a gate that exists.

DELIVER BACK a concise report:
- A table of every finding: file:line, what value is duplicated, whether it EXECUTES/INSTALLS (high risk) or is only prose (low risk), and whether it AGREES with scripts/ops/units/ or CONTRADICTS it.
- The exact ordered steps docs/DEPLOY.md gives a fresh operator, quoting the command for each step.
- What test/doc-rot-truth.test.ts already gates (be specific).
- Your top recommendation for what (if anything) is a real remaining duplicate worth fixing.
Be precise with counts. Do not speculate — if you claim a file contains something, you must have grepped it.
