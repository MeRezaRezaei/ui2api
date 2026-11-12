You are child level **L1**. You own ONE artifact end to end: `/home/me/Documents/projects/ui2api/skills/ui2api-chat/SKILL.md` (the CHAT-SURFACE skill of a new tracked skill family).

## FIRST ACTION (before any reading or thinking out loud)
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md` carrying: agent id, your LEVEL (L1), the ladder rung (PLAN/EXECUTE), your parent (L0 orchestrator), your assigned artifact (`skills/ui2api-chat/SKILL.md`), your start time, and the timestamp of that first action. Then work.

## What you are writing
A skill that teaches an AI agent to USE ui2api's chat surface: pick a model, send a prompt, read the answer, pick an account. It is a CONSUMER skill — the agent is on the other side of an HTTP API and has never seen this repo.

## Ground truth to read (bounded reads, every command with `timeout -k 5 N`)
- `src/prompt/http.ts` — the actual request/response shapes. THIS IS THE AUTHORITY. Read the handlers for `/prompt`, `/v1/chat/completions`, `/v1/models`, `/sites`, `/accounts`, `/status`, and the bearer-token gate. Do not guess a payload shape: quote what the code parses.
- `src/prompt/driver.ts` — the ChatDriver: composer/send/answer selectors, `awaitAnswer`, `newChat`.
- `src/prompt/registry.ts` — `defaultChatProfiles()`, the gate that decides which packages are driveable.
- `src/profile/profile.ts` — `BUILTIN_PROFILES`, `--profile FILE` override, `UI2API_AI_SITE`.
- `src/prompt/pool.ts` — warm pool + per-site pacing floor (`UI2API_DEFAULT_MIN_INTERVAL_MS` default 1500ms, `UI2API_SITE_MIN_INTERVAL_MS` per-site overrides). An agent hammering an endpoint is the exact caller that gets a real account challenged, and a challenge on a real account is unrecoverable — this belongs in the skill.
- `README.md` — sections "Error contract — the named failures", "promptd is a stand-by daemon", "Identity-keyed multi-account sessions".
- `test/readback-freshness.test.ts` — the stale-echo guard.

## The facts that matter most (verify each in code before you write it)
1. **The fresh-answer rule.** The warm daemon pool REUSES pages. `awaitAnswer` snapshots the pre-ask answer region as a baseline and judges only NEW text, so a reused page never echoes the previous prompt's still-mounted answer. An agent must know a returned answer is the new one, and must not add its own "wait for it to change" logic that fights this.
2. **Model selection is verified, never assumed.** Selecting a model verifies it took (exact-row click, selected-state check) — there is no silent wrong-model prompt. An agent should not paper over a failed selection.
3. **`stream:true` on `/v1/chat/completions` replays the FINISHED DOM-RENDERED answer as SSE.** It is honest — ChatDriver reads the page, it does not synthesize traffic — but it is NOT token-by-token live. Say exactly that, so an agent does not promise a user a live stream.
4. **Multi-account.** `POST /prompt` and `POST /capability/<site>` accept an optional `"account":"<slug|email>"`. The account is validated against the vault BEFORE any browser launches; unknown account → 400 with a named message listing available slugs. `GET /accounts?site=<id>` lists them. Vault path is `data/sessions/<host>/<slug>/state.json`; `"default"` is the legacy flat session. Account resolution is EXACT — no slugify folding, no "first account" fallback.
5. **Honest failure.** A restricted wall, a challenge, or a missing answer returns `ok:false` with a NAMED reason (`doneReason:"restricted"` plus the matched markers, etc.). Never retry a challenge in a loop and never fabricate an answer — report the named reason.
6. `chat.model` is advertised on `/registry` ONLY for driveable chat packages. A package can be served on `/registry` and `/capability/<id>` yet be absent from the chat surface; treat absence of chat as "no chat", never as an error.

## HARD CONSTRAINTS — a sibling agent is writing a machine gate that will fail your file
`test/skills-truth.test.ts` is being written in parallel and WILL assert all of this. Violating any of these is a failed deliverable:
- **Routes**: every route token you write (a leading-slash path like `/prompt` or `/v1/models`) must be genuinely registered in `src/prompt/http.ts`. Do not invent a route.
- **Knobs**: every `UI2API_*` name you write must exist as a literal in `src/**` or `scripts/**`. Do not invent a knob. (`UI2API_VERSION` is a documented NON-env local const — avoid it.)
- **Site ids**: every site id you name must resolve to a real `capabilities/<id>/` directory or a key of `BUILTIN_PROFILES`. Verify with `ls capabilities/<id>` before writing. Prefer only ids you confirmed. If you name a site, say something TRUE and checkable about it from its manifest or profile — never claim "verified" unless the manifest or a recorded live proof supports it, and prefer not to claim verification at all.
- **NO COUNTS.** Never write a bare number about how many sites/packages/chat models exist. Give the COMMAND that derives it (`npx tsx src/cli.ts prompt --sites`, or `curl -s http://127.0.0.1:9797/v1/models | jq -r '.data[].id'`) and say it is derived.
- You MUST include this exact line somewhere in the body: `Derive live state; never trust a count in this file.`
- Every code claim cites `path/file.ts`.
- Do not duplicate the AGENTS.md environment-knob table; point at `AGENTS.md`.

## Include, concretely
1. Frontmatter with EXACTLY `name: ui2api-chat` and `description: >- ...` (a TRIGGER statement: when to load this). `name` MUST equal the directory name.
2. A copy-paste-ready call sequence: readiness check → discover models → one real prompt → read the answer. Use the real ports/paths (`127.0.0.1:9797` for the daemon; `npx tsx src/cli.ts prompt "..." --site <id>` for one-shot).
3. A request/response cheat table per endpoint, taken from `http.ts` — field names must be the code's, not invented.
4. The multi-account section, including the exact 400 shape on an unknown account.
5. The pacing floor and why hammering gets an account challenged.
6. The named-failure table: what an agent sees, what it must do, and what it must NEVER do (fabricate, retry-loop a challenge, silently accept a wrong model).
7. The fresh-answer / stale-echo rule in two sentences an agent cannot misread.
8. Point to the sibling skills by exact name: `ui2api` (entry point), `ui2api-capabilities` (non-chat tools), `ui2api-operate` (daemon, MCP install, headed-posture recovery).

## Style
ADHD-optimized, telegraphic, zero fluff. Under ~130 lines. Tables and short bullets. An agent must be able to make a correct call after reading only this file.

## Verify before you report (bounded, and do NOT run the full unit suite)
1. `timeout -k 5 30 python3 -c "import re;t=open('skills/ui2api-chat/SKILL.md').read();fm=t.split('---')[1];print('frontmatter keys:',re.findall(r'^([a-z_]+):',fm,re.M))"` — must print exactly `['name', 'description']`.
2. Every site id named: `timeout -k 5 30 bash -c 'for s in <ids>; do [ -d "capabilities/$s" ] || echo "MISSING: $s"; done'` — nothing.
3. Every route named: `timeout -k 5 30 grep -c "<route>" src/prompt/http.ts` — ≥1 each.
4. Every `UI2API_*` knob named: `timeout -k 5 60 grep -rl "<KNOB>" src/ scripts/ | head -1` — a file each.
5. Every JSON field name you documented: re-check it appears in `src/prompt/http.ts`. Report the ones you were unsure about.
6. `timeout -k 5 60 npm run check:verbatim 2>&1 | tail -2` — OK.
7. No count claims: `timeout -k 5 30 grep -nE '[0-9]+ (chat models|packages|verified sites|builtins)' skills/ui2api-chat/SKILL.md` — nothing.

Write ONLY `skills/ui2api-chat/SKILL.md`. Do not touch any other file — siblings own the other three skills and the gate test; `scripts/install-skills.sh`, `skills/README.md`, `docs/decisions.md` are already written and MUST NOT be edited.

## Level discipline
You are L1: you own this one file end to end. Do NOT write sibling skills, the gate test, the installer or the README index. You MAY spawn bounded L2 children for research (e.g. extracting exact payload shapes from `http.ts`, verifying knobs) — depth cap L5 — but never let a child write a file you do not own. Every command carries a real `timeout -k`. Decide engineering detail yourself; never ask a question you could answer by reading the code. If something is unknowable, record it as an explicit unknown rather than stalling.

## Return
Short report: line count, the exact site ids / routes / knobs / JSON field names you documented, your verification outputs, and anything you deliberately left out or marked unknown.
