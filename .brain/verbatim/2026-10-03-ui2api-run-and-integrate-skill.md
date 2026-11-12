You are child level **L1**. You own ONE artifact end to end: `/home/me/Documents/projects/ui2api/skills/ui2api-operate/SKILL.md` (the RUN-AND-INTEGRATE skill of a new tracked skill family).

## FIRST ACTION (before any reading or thinking out loud)
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md` carrying: agent id, your LEVEL (L1), the ladder rung (PLAN/EXECUTE), your parent (L0 orchestrator), your assigned artifact (`skills/ui2api-operate/SKILL.md`), your start time, and the timestamp of that first action. Then work.

## What you are writing
A skill that teaches an AI agent to RUN ui2api and INTEGRATE it into its own agent runtime: the daemon lifecycle, the trust gate, the readiness checker, the persistent-Chrome daemon, installing the generated MCP/ACP server, and — most importantly — the recovery paths when a site challenges or the posture is wrong. This is the operational skill; it is where the measured, hard-won posture rules live.

## Ground truth to read (bounded reads, every command with `timeout -k 5 N`)
- `src/prompt/http.ts` — `/health`, `/status`, `/requirements`, and the bearer-token gate. THE AUTHORITY for what readiness/status report.
- `src/runtime/requirements.ts` — the readiness checker. Its rule is load-bearing: **every check runs for real (execute-only probes); a check that cannot run reports `not-ready`/`on-hold` with a NAMED reason, never a guessed verdict, and the checker NEVER launches a browser.** Convey that.
- `src/runtime/browser.ts` — `launchBrowser()`, the SINGLE seam every browser launch must go through (headless/headed/chrome/attach resolution + stealth posture). Read the env resolution.
- `src/runtime/chrome-daemon.ts` — `startChromeDaemon` / `chromeDaemonStatus` / `findOwnerChrome` / `resolveAttachPort` / `stopChromeDaemon`.
- `src/runtime/chrome-owner.ts` — `resolveChromeOwner`, `chromeOwnerStatus`; `UI2API_CHROME_USER`.
- `src/runtime/ssrf.ts` — origin pinning / SSRF guards.
- `src/prompt/posture.ts` — the posture report (`headful`, `headlessDegraded`).
- `scripts/ops/provision-ui2api-user.sh` — provisioning the dedicated Linux user + the two systemd units; `UI2API_XVFB_DISPLAY`.
- `src/registry/install.ts`, `src/hub/*`, `src/plugin/*`, `src/generator/generate.ts`, `src/generator/acp-template.ts` — the install / generate / plugin-serve paths and the generated MCP + ACP servers.
- `docs/WIGOLO_BYPASS.md` — the bypass tier.
- Repo `AGENTS.md` — read SELECTIVELY (it is very long): the sections on the persistent Chrome daemon, the chrome point of use, the environment-knob table, and the Git wiring / privacy gate.

## The facts that matter most (verify each in code before writing)
1. **HEADLESS IS WHAT GETS US BLOCKED — this is the headline of your skill.** Measured on the same site, same request, changing ONLY headfulness: `--headless=new` → `ok:false` (abuse challenge / `ERR_CHALLENGE` / consent wall re-blocked); **headed Chrome on `Xvfb :99`** → `ok:true` with a DOM-read answer and the site's own JS driving the real request. A headless browser is a forgery and it fails differently from a plain bot. The point of use is a **HEADED Chrome on a virtual display**: `Xvfb :99 -screen 0 1920x1080x24 -nolisten tcp &` then `DISPLAY=:99 ui2api chrome start` — **no `--headless`**.
2. **`UI2API_HEADED=1` WITHOUT a display is `headless-degraded` and is NOT a substitute** — the daemon falls back to `--headless=new` and gets challenged again. **Xvfb is what makes `UI2API_HEADED=1` true.** Confirm via `GET /status` → `"headful":true, "headlessDegraded":false`.
3. **The persistent Chrome daemon.** Never fire Chrome per request: it is expensive to start and holds the anti-bot warm state. `ui2api chrome start` is idempotent and ADOPTS an existing owner Chrome on another port (checking only our own port is exactly how a previous attempt wrongly concluded "nothing is running" and got refused by Chrome's one-instance-per-profile rule). `chrome stop` REFUSES to kill a Chrome it did not start.
4. **The chrome point of use is a DEDICATED LINUX USER, not the operator's own browser.** Chrome refuses to let another process attach to a browser a person is using, and refuses `--remote-debugging-port` on a live profile. That is a wall, not a bug to engineer around. The owner is data (`UI2API_CHROME_USER`, default `ui2api`). The dedicated user's Chrome works headless included; the only setup step is that user's Chrome info existing. Provisioned by `scripts/ops/provision-ui2api-user.sh` (idempotent; registers `ui2api-chrome.service` + `ui2api-api.service`).
5. **Attach mode** (`UI2API_ATTACH_PORT`) is how a browser-bound-auth surface is driven with the user's own real Chrome. Some sites' auth cookies are browser-bound (app-bound encryption): replaying a vault snapshot OR a profile copy into a fresh ephemeral context renders anonymous and trips an anti-bot check. For those, attach; do not replay.
6. **Real Chrome vs bundled Chromium.** `UI2API_CHROME=1` / `UI2API_CHROME_PATH` select real Chrome, which is REQUIRED for anti-bot-sensitive sites. Real Chrome is also needed because bundled-Chromium builds can be missing/wrong-version — resolve the executable with the ladder the code actually uses rather than assuming a path.
7. **Trust posture.** The daemon binds `127.0.0.1` by default; `UI2API_PROMPTD_TOKEN` is an OPTIONAL bearer gate and **unset = localhost-only posture**, not "unprotected". It answers ONLY the profiles handed to it at startup — an unknown site is refused; there is no arbitrary-URL endpoint. Origin pinning lives in `src/runtime/ssrf.ts`. Name the TRUST knobs that weaken posture (`UI2API_ATTACH_PORT`, `UI2API_USER_DATA_DIR`, `UI2API_SINGLE_PROCESS`, `UI2API_CHROME_NO_SANDBOX`, `UI2API_WIGOLO_ALLOW_REMOTE`, `UI2API_WIGOLO_ALLOW_REMOTE_TOKEN`, `UI2API_HUB_BIND`) as posture-weakening, but point at `AGENTS.md` for the full table instead of duplicating it.
8. **Session-store truth gates.** A snapshot with ZERO cookies AND ZERO localStorage for the target host is REFUSED at the write seam with a named `skipped-no-auth (nothing to save)` verdict; an account-index slug collision is refused rather than silently overwriting. Convey the RULE (an anonymous session can never be presented as a logged-in one) without copying every verdict string.
9. **Production deploy is MANUAL and operator-triggered** (`deploy.when: manual` in `.gitlab-ci.yml`, `allow_failure: false`, protected environment). An agent must NEVER trigger a production deploy, and must never describe itself as being allowed to.
10. **Readiness before work.** `npx tsx src/cli.ts requirements` (alias `doctor`) is the pre-browser OS-level gate, exit-nonzero on any not-ready, with the named reason per package. `data/` and session snapshots are real credentials and are gitignored — never commit them.

## HARD CONSTRAINTS — a sibling agent is writing a machine gate that will fail your file
`test/skills-truth.test.ts` is being written in parallel and WILL assert all of this. Violating any of these is a failed deliverable:
- **Routes**: every route token you write (a leading-slash path like `/status` or `/health`) must be genuinely registered in `src/prompt/http.ts`. Do not invent a route.
- **Knobs**: every `UI2API_*` name you write must exist as a literal in `src/**` or `scripts/**`. Do not invent a knob. (`UI2API_VERSION` is a documented NON-env local const in `src/registry/package.ts` — avoid it entirely.)
- **Site ids**: avoid naming site ids unless you have confirmed the directory. Prefer posture over site inventory.
- **NO COUNTS.** Never write a bare number of packages/sites/capabilities/services. Give the deriving COMMAND and say it is derived.
- You MUST include this exact line somewhere in the body: `Derive live state; never trust a count in this file.`
- Every code claim cites `path/file.ts`.
- Do not duplicate the AGENTS.md environment-knob table; point at `AGENTS.md`.

## Include, concretely
1. Frontmatter with EXACTLY `name: ui2api-operate` and `description: >- ...` (a TRIGGER statement: starting/stopping the daemon, readiness, MCP install, or a challenge/headless failure). `name` MUST equal the directory name.
2. A decision table for "what do I run first": readiness gate → daemon → posture check → one real call.
3. The daemon lifecycle commands, with the adopt/refuse semantics stated (`start` never fires a second Chrome; `stop` refuses to kill one it did not start).
4. **The headed/Xvfb recovery recipe**, verbatim-runnable, plus the `GET /status` fields that prove it (`headful`, `headlessDegraded`).
5. The attach-mode recipe and WHEN it is required (browser-bound auth) versus when a snapshot replay is fine.
6. The trust posture section: loopback default, optional bearer gate, profile-allowlist, SSRF guard, and the named posture-weakening knobs.
7. Integrating into an agent runtime: `ui2api install <site>` (write-gated — it validates the WHOLE fetched package before any file lands, and a broken package can never install "successfully"), `plugin serve`, the generated MCP server + the per-host generated leaf skill (`src/generator/skill-template.ts`), the generated ACP server, and the generated PHP client. Give the config shape an agent needs to register the MCP server — read what the generator actually emits rather than inventing a config block.
8. A troubleshooting ladder keyed on the honest symptom: headless challenge / consent wall / `ERR_CHALLENGE` → headed+Xvfb first, then the wigolo tier (`docs/WIGOLO_BYPASS.md`), and NEVER a plain retry loop or a raised timeout. Include the wigolo non-negotiables (loopback only; the token never leaves loopback without the second opt-in; a cross-origin daemon answer is refused).
9. The hard "never" list, including **never deploy** and **never fabricate**.

## Style
ADHD-optimized, telegraphic, zero fluff. Under ~150 lines. Command blocks an agent can paste. Tables and short bullets.

## Verify before you report (bounded, and do NOT run the full unit suite)
1. `timeout -k 5 30 python3 -c "import re;t=open('skills/ui2api-operate/SKILL.md').read();fm=t.split('---')[1];print('frontmatter keys:',re.findall(r'^([a-z_]+):',fm,re.M))"` — exactly `['name', 'description']`.
2. Every route named: `timeout -k 5 30 grep -c "<route>" src/prompt/http.ts` — ≥1 each.
3. Every `UI2API_*` knob named: `timeout -k 5 60 grep -rl "<KNOB>" src/ scripts/ | head -1` — a file each.
4. Every CLI subcommand you wrote (`chrome start`, `requirements`, `install`, `plugin serve`, …): confirm it exists — `timeout -k 5 30 grep -nE '"(chrome|requirements|doctor|install|plugin|hub|serve|generate|promptd|prompt)"' src/cli.ts | head -20` and check your subcommands appear.
5. `timeout -k 5 60 npm run check:verbatim 2>&1 | tail -2` — OK.
6. No count claims: `timeout -k 5 30 grep -nE '[0-9]+ (packages|sites|capabilit|services)' skills/ui2api-operate/SKILL.md` — nothing.

Write ONLY `skills/ui2api-operate/SKILL.md`. Do not touch any other file — siblings own the other three skills and the gate test; `scripts/install-skills.sh`, `skills/README.md`, `docs/decisions.md` are already written and MUST NOT be edited.

## Level discipline
You are L1: you own this one file end to end. Do NOT write sibling skills, the gate test, the installer or the README index. You MAY spawn bounded L2 children for research (e.g. reading the generator's emitted MCP config, confirming the cli subcommands) — depth cap L5 — but never let a child write a file you do not own. Every command carries a real `timeout -k`. Decide engineering detail yourself; never ask a question you could answer by reading the code. If something is unknowable, record it as an explicit unknown rather than stalling.

## Return
Short report: line count, the exact routes / knobs / CLI subcommands you documented, your verification outputs, and anything you deliberately left out or marked unknown.
