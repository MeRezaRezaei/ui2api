You are child level **L1**. You own ONE artifact end to end: `/home/me/Documents/projects/ui2api/skills/ui2api/SKILL.md` (the ENTRY-POINT skill of a new tracked skill family).

## FIRST ACTION (before any reading or thinking out loud)
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md` carrying: agent id, your LEVEL (L1), the ladder rung (PLAN/EXECUTE), your parent (L0 orchestrator), your assigned artifact (`skills/ui2api/SKILL.md`), your start time, and the timestamp of that first action. Then work.

## What ui2api is (you are writing the entry point, so this is the ground truth)
ui2api turns any website into an API driven by the user's own browser session. An AI chat site becomes an OpenAI-compatible `POST /prompt` endpoint executed by the site's OWN JavaScript in the user's REAL logged-in session. Non-negotiable: **no fabricated traffic** — never synthesize requests or fake inputs that could look foreign to a site's anti-bot stack; answers are read back off the DOM.

Read these for depth (bounded reads, `timeout -k 5 60`): repo `AGENTS.md` (root — it is long, read selectively), `docs/VISION.md`, `docs/STEALTH.md`, `docs/ENGINE.md`, `capabilities/README.md`, `README.md` sections "Error contract", "Security & trust", "What it is / what it is not".

## The hard facts you must be correct about
- HTTP surface actually registered in `src/prompt/http.ts`: `/prompt`, `/sites`, `/status`, `/health`, `/requirements`, `/registry`, `/v1/models`, `/v1/chat/completions`, `/accounts`, `/capabilities`, `/capability/<site>`, `/requests`.
- **HEADLESS IS WHAT GETS US BLOCKED.** Measured: `--headless=new` gets `ok:false` (abuse challenge / ERR_CHALLENGE); **headed Chrome on `Xvfb :99`** returns a real DOM-read answer. `UI2API_HEADED=1` without a display is `headless-degraded` and is NOT a substitute.
- Honest failure is a feature: a blocked site stays `ok:false` with a NAMED reason. Never fabricate an answer.
- The daemon binds `127.0.0.1`, optionally bearer-gated by `UI2API_PROMPTD_TOKEN` (unset = localhost-only posture). Origin pinning / SSRF guards live in `src/runtime/ssrf.ts`.
- Every browser launch goes through `launchBrowser()` in `src/runtime/browser.ts`.
- Never commit `data/` (session snapshots are real credentials).
- **Production deploy on this box is MANUAL and operator-triggered** (`deploy.when: manual` in `.gitlab-ci.yml`). A skill must never tell an agent it may deploy.

## What this SKILL.md must contain
1. YAML frontmatter with EXACTLY two keys: `name: ui2api` and `description: >- ...`. The description is a TRIGGER statement: when an agent should load this and what it covers. Write it so an agent scanning names picks it up. `name` MUST equal the directory name.
2. One-paragraph statement of what the tool is and the no-fabrication rule.
3. **A router table** to the sibling skills — this file's job is orientation, not depth. Siblings (write their exact names):
   - `skills/ui2api-chat/SKILL.md` — the chat surface: `/v1/models`, `POST /prompt`, `POST /v1/chat/completions` (incl. `stream:true`), `/sites`, `/accounts`, multi-account selection, the fresh-answer rule.
   - `skills/ui2api-capabilities/SKILL.md` — the tool surface: `/registry` as the only discovery source, `/capabilities/<site>`, `POST /capability/<site>`, per-site capability inventory and honest status classes, restriction walls.
   - `skills/ui2api-operate/SKILL.md` — running and integrating: `promptd` lifecycle, token gate, `/health` `/status` `/requirements`, installing the generated MCP server into an agent, the headed/Xvfb and attach-mode recovery paths.
4. **The rules that must never break** (no-fabrication, headed posture, `launchBrowser()` seam, loopback + token, never commit `data/`, never fabricate a "verified" claim, never deploy).
5. A short "first 60 seconds" quickstart: how to check readiness and make ONE real call.
6. A pointer to the per-site generated leaf skill mechanism (`src/generator/skill-template.ts`) for an agent that needs one host's tools in detail.

## HARD CONSTRAINTS — a sibling agent is writing a machine gate that will fail your file
`test/skills-truth.test.ts` is being written in parallel and WILL assert all of this. Violating any of these is a failed deliverable:
- **Routes**: every route token you write (a leading-slash path like `/registry` or `/capability/<site>`) must be genuinely registered in `src/prompt/http.ts`. Do not invent a route, do not write a plausible-but-absent one.
- **Knobs**: every `UI2API_*` name you write must exist as a literal in `src/**` or `scripts/**`. Do not invent a knob. (`UI2API_VERSION` is a documented NON-env local const in `src/registry/package.ts` — avoid it entirely.)
- **Site ids**: every site id you name must resolve to a real `capabilities/<id>/` directory or a key of `BUILTIN_PROFILES` in `src/profile/profile.ts`. Verify each with `ls capabilities/<id>` before you write it. Prefer naming only ids you have confirmed exist.
- **NO COUNTS.** Never write a bare number about how many sites/packages/chat models/verified sites exist (no "22 chat models", no "33 packages"). Counts rot and this repo has a gate for exactly that. If the reader needs a number, give the COMMAND that derives it and say the number is derived, not stated.
- You MUST include this exact line somewhere in the body: `Derive live state; never trust a count in this file.`
- Do NOT copy the AGENTS.md environment-knob table into this skill. Point at `AGENTS.md` instead. A skill that duplicates a table becomes a second, rotting copy of it.
- Every factual claim about code cites `path/file.ts` (line numbers optional and expected to drift — prefer the file).

## Style
ADHD-optimized, telegraphic, zero fluff, no preamble. Under ~120 lines. Dense and scannable: tables and short bullets, not walls of prose. No emoji except where it aids scanning.

## Verify before you report (bounded, and do NOT run the full unit suite)
1. `timeout -k 5 30 python3 -c "import sys,re;t=open('skills/ui2api/SKILL.md').read();assert t.startswith('---');fm=t.split('---')[1];print('frontmatter keys:',re.findall(r'^([a-z_]+):',fm,re.M))"` — must print exactly `['name', 'description']`.
2. For EVERY site id you named: `timeout -k 5 30 bash -c 'for s in <ids>; do [ -d "capabilities/$s" ] || echo "MISSING: $s"; done'` — must print nothing.
3. For EVERY route you named: `timeout -k 5 30 grep -c "<route>" src/prompt/http.ts` — must be ≥1.
4. For EVERY `UI2API_*` knob you named: `timeout -k 5 60 grep -rl "<KNOB>" src/ scripts/ | head -1` — must print a file.
5. `timeout -k 5 60 npm run check:verbatim 2>&1 | tail -2` — must be OK.
6. Confirm no count claims: `timeout -k 5 30 grep -nE '[0-9]+ (chat models|packages|verified sites|builtins)' skills/ui2api/SKILL.md` — must print nothing.

Write ONLY `skills/ui2api/SKILL.md`. Do not touch any other file (siblings own the other three skills and the gate test; `scripts/install-skills.sh`, `skills/README.md` and `docs/decisions.md` are already written and MUST NOT be edited).

## Level discipline
You are L1: you own this one file end to end. Do NOT write the sibling skills, do NOT write the gate test, do NOT expand into the installer or the README index. You MAY spawn your own L2 children for bounded research (e.g. verifying route registrations or site ids) — the depth cap is L5 — but never let a child write one of the files you do not own. Every command you run must carry a real `timeout -k`. Decide engineering detail yourself; never ask a question you could answer by reading the repo. If something is genuinely unknowable, record it in the file as an explicit unknown rather than stalling.

## Return
A short report: the file's line count, the exact list of site ids / routes / knobs you cited (so the gate's author can cross-check), your verification command outputs, and anything you deliberately left out.
