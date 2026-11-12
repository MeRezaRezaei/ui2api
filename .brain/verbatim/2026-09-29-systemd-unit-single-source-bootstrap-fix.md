Repo: /home/me/Documents/projects/ui2api. You MAY spawn your own subagents (depth limit: you are the only level below me, so any child you spawn is depth 3 — allowed). Do NOT commit, do NOT `git add`. Do NOT run deploy.sh, install-services.sh, provision-ui2api-user.sh, or restart any service. Do NOT write to data/. Every command must carry a real timeout: prefix with `timeout -k 5 <secs>` sized to the command (e.g. `timeout -k 5 20 bash -n script.sh`). Exit 124 is a named failure you report, never a silent retry.

## CHILD LEVEL AND DUTIES
You are an L1 goal agent. You own ONE goal: making scripts/ops/units/ the single source of truth for the systemd units. You MAY edit exactly ONE file: `scripts/ops/provision-ui2api-user.sh`. You may also create exactly ONE new file: `test/prod-bootstrap-single-source.test.ts`. You own NO other file — do not edit tsconfig, do not edit package.json, do not edit the units in scripts/ops/units/, do not edit scripts/ops/install-services.sh, do not edit docs/. Another agent is concurrently auditing the rest of the repo read-only; do not duplicate its work and do not touch anything it reports on.

## THE BUG (measured)
There are TWO definitions of the ui2api systemd units:
- `scripts/ops/units/ui2api-{xvfb,chrome,api}.service` — the correct, shipped definitions. `ui2api-api.service` runs `ExecStart=/usr/bin/node /opt/ui2api/dist/cli.js promptd` with `User=ui2api` and `Environment=UI2API_DATA_DIR=/home/me/Documents/projects/ui2api/data`. This is what the GitLab deploy job installs via scripts/ops/install-services.sh.
- `scripts/ops/provision-ui2api-user.sh` — around lines 100, 122, 160 it still does `cat > "$UNIT_DIR/ui2api-xvfb.service" <<EOF` / `ui2api-chrome.service` / `ui2api-api.service` with its OWN inline heredocs. Its inline ui2api-api.service has `WorkingDirectory=$REPO_DIR` and `ExecStart=/usr/bin/env npx tsx $REPO_DIR/src/cli.ts promptd`.

So anyone running the documented first-time bootstrap (`docs/DEPLOY.md` step 1 is exactly this script) SILENTLY REVERTS the service to running out of a git checkout — the precise stale-daemon failure the deploy lane exists to eliminate, reintroduced by the very script the docs tell a new operator to run first.

## WHAT TO DO

### Part 1 — fix the script (you own `scripts/ops/provision-ui2api-user.sh`)
1. Read the whole file first. Read `scripts/ops/install-services.sh` and all three files in `scripts/ops/units/`.
2. DELETE the three inline unit heredocs (the `cat > "$UNIT_DIR/ui2api-*.service" <<EOF ... EOF` blocks) entirely. Do NOT "fix" them to match the units — that would keep a second definition alive. They must be GONE.
3. Replace the unit-installing part of the systemd block with a DELEGATION to `scripts/ops/install-services.sh`, which is the one installer and reads from `scripts/ops/units/`. Note `install-services.sh` hardcodes `id -u ui2api` and the units hardcode `User=ui2api` / ports 9222 / 9797 / DISPLAY=:99 / `UI2API_CHROME_USER=ui2api`. Handle this honestly: the shipped units are for the production user `ui2api`. Think about what to do when `CHROME_USER` is a throwaway test user (the script supports `${CHROME_USER:-ui2api}` for testing without touching the real point of use) — the right answer is that the units are NOT parameterized by CHROME_USER, so delegating installs the production units. Make the script SAY that plainly (a clear `say` line) rather than silently ignoring `$CHROME_USER`, and make `--no-systemd` still skip delegation entirely. Keep it idempotent and safe to re-run: `install-services.sh` is itself idempotent, so calling it is fine, but do not make the provision script itself write or mutate any unit file.
4. PRESERVE everything the provision script legitimately does — this is its real job and it is not duplicated anywhere:
   - creating the `ui2api` system user (the `id -u` / `useradd` / `adduser` ladder),
   - the home-dir safety refusals (empty home, non-absolute home, nonexistent home),
   - creating/seeding the Chrome profile dirs (`$USER_HOME/.config/ui2api-chrome` and its `Default` marker) with the right ownership and NEVER touching a live profile,
   - the `${CHROME_USER:-${UI2API_CHROME_USER:-ui2api}}` throwaway-user test path,
   - the Chrome binary discovery ladder,
   - `--no-systemd`,
   - the final `say "--- verify ---"` report block at the end.
   Removing the heredocs must not remove any of those. Note `CHROME_BIN` and `CHROME_DIR` are currently used only by the deleted heredocs and by the final report — check after deleting whether they are still referenced, and keep them if the report still needs them; do not leave obviously-dead variables behind, but do not delete something the report uses.
5. `timeout -k 5 20 bash -n scripts/ops/provision-ui2api-user.sh` must be CLEAN. Also run `shellcheck` if available (`command -v shellcheck`) and report its output; do not install it.

### Part 2 — the gate (you own the new `test/prod-bootstrap-single-source.test.ts`)
Create `test/prod-bootstrap-single-source.test.ts`. It MUST be:
- STATIC/text only — no root, no systemctl, no browser, no subprocess, no network. It must run on CI as an ordinary node:test file.
- Written in the SAME style as the repo's existing test files. READ `test/doc-rot-truth.test.ts` and `test/capability-dispatch.test.ts` FIRST and match their conventions (imports, `node:test`, `node:assert/strict`, how they locate the repo root, how they read files, how they name tests, how they emit diagnostics). Do not invent a new house style.
- Included by the repo's `test:unit` script if that script globs `test/*.test.ts` — CHECK `package.json` and report whether your new file is picked up automatically or whether wiring is needed. YOU MAY NOT EDIT package.json. Just report the answer; I will wire it.

The gate MUST assert all of:
1. **One definition only.** No file anywhere in the repo (excluding node_modules, .git, graphify-out, data/, and the archive dirs .brain/parked-gates + dated evidence/verbatim archives — those record history and are not instructions) writes a `ui2api-*.service` unit by heredoc/inline write (`cat >`/`cat >>`/`tee`/`printf` targeting a `.service` path, or a heredoc whose body contains a `[Service]`+`ExecStart=` unit). The ONLY definition lives in `scripts/ops/units/`. Also assert positively that exactly the three expected unit files exist in `scripts/ops/units/` and that `scripts/ops/install-services.sh` installs from that directory.
2. **No git-checkout daemon.** No `ExecStart` anywhere in the repo runs `npx tsx` or points at a git checkout for the daemon. The single permitted daemon ExecStart is the compiled `/opt/ui2api/dist/cli.js`. Be careful to scope this to real `ExecStart=` unit lines, not prose in post-mortem docs (docs/TROUBLESHOOTING.md quotes an ExecStart inside a narrative — that is not a definition). Say in a comment why the scope is what it is.
3. **Delegation.** `scripts/ops/provision-ui2api-user.sh` delegates to `scripts/ops/units/` (via install-services.sh or by installing from that dir), and no longer contains any inline unit heredoc.
4. **ANTI-VACUITY — this is the most important part.** The gate must FAIL, not pass, if the bug is reintroduced. Write TWO real mutation tests, and for EACH one:
   - assert the mutation is LOAD-BEARING first: the mutated text MUST actually differ from the original (assert `mutated !== original` / a length or content delta), so a mutation that silently no-ops cannot fake a green;
   - then feed the mutated text through the real predicate used in assertions 1–3 and assert the predicate REJECTS it, with the named reason visible.
   - Mutation A: re-insert the inline heredoc into `provision-ui2api-user.sh` (reconstruct a realistic `cat > "$UNIT_DIR/ui2api-api.service" <<EOF` block with the bad `ExecStart=/usr/bin/env npx tsx $REPO_DIR/src/cli.ts promptd`) and prove the predicate catches it.
   - Mutation B: change the api unit's ExecStart to an `npx tsx` / git-checkout daemon line and prove the predicate catches it.
   - Also assert a positive control: the REAL shipped units PASS the predicate, so the gate is not simply always-red.
   Structure this so the predicates are pure functions over TEXT (taking file content as an argument), not predicates that read the filesystem — otherwise a mutation test cannot feed a mutated string. That means the file-reading happens once, the predicates are pure, and both the real-tree assertions and the mutation assertions call the SAME pure predicates. Say so in a comment.

Report the exact node:test `tests`/`pass`/`fail` counts your file prints.

## VERIFY BEFORE REPORTING (all bounded)
- `timeout -k 5 20 bash -n scripts/ops/provision-ui2api-user.sh` → clean
- `timeout -k 5 20 bash -n scripts/ops/install-services.sh` → clean (you did not edit it, but prove it)
- Run ONLY your new test file, bounded: `cd /home/me/Documents/projects/ui2api && timeout -k 5 120 npx tsx --test test/prod-bootstrap-single-source.test.ts` (check how the repo actually runs a single node:test file first — look at package.json's test:unit script and match its invocation flags, e.g. `--test-concurrency=4 --test-timeout=120000`). Report tests/pass/fail.
- `timeout -k 5 300 npm run typecheck` → 0. YOU MAY NOT EDIT ANY TSCONFIG. If your test file breaks typecheck, fix the test file.
- You may run OTHER existing test files individually (bounded, one at a time) to prove you broke nothing — especially `test/doc-rot-truth.test.ts` which also gates ExecStart paths, and any test that reads `scripts/ops/`. Do NOT run the full suite.

## REPORT BACK
- Lead with: after your change, can the documented bootstrap still silently revert the service? YES or NO, and how you know.
- Exactly what you removed from provision-ui2api-user.sh and what it delegates to now (quote the new delegation block).
- What you preserved (confirm each preserved item by name).
- Your test file name and the `tests`/`pass`/`fail` counts, plus BOTH mutation reds with the actual assertion failure messages quoted.
- Whether package.json globs test/*.test.ts (i.e. whether wiring is needed) — I need this to wire it.
- Any OTHER duplicate-definition you personally noticed while working (brief).
Real counts. Evidence, not assertions.
