You are child level **L1**. You own ONE artifact end to end: `/home/me/Documents/projects/ui2api/skills/ui2api-capabilities/SKILL.md` (the CAPABILITY/TOOL-SURFACE skill of a new tracked skill family).

## FIRST ACTION (before any reading or thinking out loud)
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md` carrying: agent id, your LEVEL (L1), the ladder rung (PLAN/EXECUTE), your parent (L0 orchestrator), your assigned artifact (`skills/ui2api-capabilities/SKILL.md`), your start time, and the timestamp of that first action. Then work.

## What you are writing
A skill that teaches an AI agent to use ui2api's NON-CHAT tool surface: the `/registry` discovery contract, the per-site capability surface, `/capability/<site>` calls, multi-account selection, and the honest-status discipline that is the whole point of this repo.

## Ground truth to read (bounded reads, every command with `timeout -k 5 N`)
- `src/prompt/http.ts` — `/registry`, `/capabilities/<site>`, `/capability/<site>`, `/accounts`, `/status`. THE AUTHORITY for shapes. Read those handlers; quote what the code emits.
- `src/prompt/registry.ts` — how `packages[]` is BUILT, and the `defaultChatSurface()` gate.
- `capabilities/README.md` — the walled / scaffold / dead-end inventory with honest statuses.
- `capabilities/<id>/manifest.json` for several real packages — the shape of `capabilities[]`, `auth`, `transport`, `permissions`, and any `status` field.
- `src/capabilities/*.ts` — the runners, including how an honest login-gated capability returns `ok:false` with `loginGated:true`.
- `src/runtime/capability-probe.ts` — the per-account fingerprint, and how `restrictions[]` is fed.
- `src/prompt/driver.ts` `readRestrictions()` — `doneReason:"restricted"` plus the named matched markers.
- `test/capability-dispatch.test.ts` — the manifest↔dispatch sync gate, and `test/restriction-markers.test.ts`.
- `src/generator/skill-template.ts` — the PER-HOST generated leaf skill (a `SKILL.md` + `skill-loader.mjs` emitted per site). Your skill points at it; it does not replace it.

## The facts that matter most (verify each in code before writing)
1. **`GET /registry` is the ONLY discovery source. No site knowledge may live in a consumer.** A consumer materializes one provider per ACTIVE package and one tool per capability. `tool.name` is `<site>_<capability>`. State this as a contract, not a convenience.
2. **`chat.model` appears ONLY on driveable chat packages** — the same `defaultChatSurface()` gate `/v1/chat/completions` serves. A capability-only / url-less / dormant / dead-end package is absent from chat, still fully served on `/registry` and `/capability/<id>`. Consumers must key on `pkg.chat?.model` and treat absence as "no chat", never as an error.
3. **Honest status is the core discipline.** Status values are `verified` / `unverified-candidate` (and packages carry honest metadata status). **A capability is "verified" ONLY after a live round-trip. Never claim verified without one.** The repo's rule: never fabricate a capability as verified without a live round-trip.
4. **Restriction walls are reported, never blind-empty.** Every builtin chat profile and every chat-shaped packaged profile declares `capability.restrictionMarkers` (kind ⊆ {upgrade,limit,login} + patterns). The driver scans in-band and answers `doneReason:"restricted"` with the named hits instead of an empty answer. A blind empty answer is a BUG, not a wall.
5. **Login-gated capabilities return honestly**: `ok:false`, `loginGated:true`, no browser launched — never a fabricated post. Posting surfaces on some sites need the user's OWN real Chrome attached (the dedicated Chrome owner's live profile, or `UI2API_ATTACH_PORT`) because their auth cookies are browser-bound; replaying a vault snapshot renders anonymous and trips an anti-bot check. This is a real, measured constraint — convey it as "attach, do not replay" for those surfaces.
6. **Multi-account** on `POST /capability/<site>`: optional `"account":"<slug|email>"`, validated against the vault BEFORE any browser launches; unknown → 400 naming the available slugs. `GET /accounts?site=<id>` lists them; each `/registry` package carries `accounts: [{slug, identity, host, source, capturedAt}]`.
7. **Wigolo is the bypass tier, not a retry loop.** On an abuse challenge / consent wall / `ERR_CHALLENGE`, do NOT retry the plain path or raise a timeout — that deepens the rate-limit signal. The wigolo tier exists for exactly this; its own rules are NOT to be weakened (loopback only, token never leaves loopback without a second opt-in, a cross-origin daemon answer is refused). If wigolo cannot get a real answer either, the result stays `ok:false` with the named reason.
8. Google-auth-bound cookies (browser-bound / app-bound encryption) are why a vault snapshot alone can render signed-out. Say it as: an `ok:true` from a replayed snapshot means "input accepted", NOT a live authenticated action.

## HARD CONSTRAINTS — a sibling agent is writing a machine gate that will fail your file
`test/skills-truth.test.ts` is being written in parallel and WILL assert all of this. Violating any of these is a failed deliverable:
- **Routes**: every route token you write (a leading-slash path like `/registry` or `/capability/<site>`) must be genuinely registered in `src/prompt/http.ts`. Do not invent a route.
- **Knobs**: every `UI2API_*` name you write must exist as a literal in `src/**` or `scripts/**`. Do not invent a knob. (`UI2API_VERSION` is a documented NON-env local const — avoid it. The `UI2API_WIGOLO_*` family is real; cite only members you have confirmed exist in `src/runtime/wigolo.ts` or `src/plugin/wigolo-context.ts`.)
- **Site ids**: every site id you name must resolve to a real `capabilities/<id>/` directory. Verify `ls capabilities/<id>` before writing. Prefer a SMALL, confirmed set — the family is large and a skill that lists everything is a list that rots.
- **NO COUNTS.** Never write a bare number of packages/sites/capabilities. Give the deriving COMMAND (`curl -s http://127.0.0.1:9797/registry | jq ...`) and say it is derived.
- You MUST include this exact line somewhere in the body: `Derive live state; never trust a count in this file.`
- Every code claim cites `path/file.ts`.
- Do not duplicate the AGENTS.md environment-knob table; point at `AGENTS.md`.

## Include, concretely
1. Frontmatter with EXACTLY `name: ui2api-capabilities` and `description: >- ...` (a TRIGGER statement). `name` MUST equal the directory name.
2. The discovery contract: `GET /registry` → what a consumer materializes, the `packages[]` field list, `tool.name` shape, and the `pkg.chat?.model` rule.
3. Per-capability introspection: `GET /capabilities/<site>` → what it returns (the `inputSchema`, the probed fingerprint, `probed:false` + named reason when no fingerprint is stored) and how to read it.
4. `POST /capability/<site>` — the real request shape from `http.ts`, the `account` field, and the response shape including `ok` / `loginGated` / `restrictions`.
5. **A status-and-truth table**: what an agent may claim per status value, with the rule "no live round-trip, no verified claim" stated once and unambiguously.
6. The failure ladder: restriction wall → challenge → wigolo tier → honest `ok:false`. With the explicit "never fabricate, never retry-loop a challenge" rule.
7. The attach-vs-replay rule for browser-bound auth, and what `UI2API_ATTACH_PORT` is for.
8. Point to the sibling skills by exact name: `ui2api` (entry point), `ui2api-chat` (chat surface), `ui2api-operate` (daemon, MCP install, headed-posture recovery). And point at the per-host generated leaf skill from `src/generator/skill-template.ts`.

## Style
ADHD-optimized, telegraphic, zero fluff. Under ~140 lines. Tables and short bullets. Dense enough that an agent can call a capability correctly after reading only this file.

## Verify before you report (bounded, and do NOT run the full unit suite)
1. `timeout -k 5 30 python3 -c "import re;t=open('skills/ui2api-capabilities/SKILL.md').read();fm=t.split('---')[1];print('frontmatter keys:',re.findall(r'^([a-z_]+):',fm,re.M))"` — exactly `['name', 'description']`.
2. Every site id named: `timeout -k 5 30 bash -c 'for s in <ids>; do [ -d "capabilities/$s" ] || echo "MISSING: $s"; done'` — nothing.
3. Every route named: `timeout -k 5 30 grep -c "<route>" src/prompt/http.ts` — ≥1 each.
4. Every `UI2API_*` knob named: `timeout -k 5 60 grep -rl "<KNOB>" src/ scripts/ | head -1` — a file each.
5. Every JSON field name documented: re-confirm it appears in `src/prompt/http.ts` or `capabilities/*/manifest.json`. Report any you were unsure about.
6. `timeout -k 5 60 npm run check:verbatim 2>&1 | tail -2` — OK.
7. No count claims: `timeout -k 5 30 grep -nE '[0-9]+ (packages|sites|capabilit)' skills/ui2api-capabilities/SKILL.md` — nothing.

Write ONLY `skills/ui2api-capabilities/SKILL.md`. Do not touch any other file — siblings own the other three skills and the gate test; `scripts/install-skills.sh`, `skills/README.md`, `docs/decisions.md` are already written and MUST NOT be edited.

## Level discipline
You are L1: you own this one file end to end. Do NOT write sibling skills, the gate test, the installer or the README index. You MAY spawn bounded L2 children for research (e.g. enumerating confirmed package ids, extracting the registry payload shape) — depth cap L5 — but never let a child write a file you do not own. Every command carries a real `timeout -k`. Decide engineering detail yourself; never ask a question you could answer by reading the code. If something is unknowable, record it as an explicit unknown rather than stalling.

## Return
Short report: line count, the exact site ids / routes / knobs / JSON field names you documented, your verification outputs, and anything you deliberately left out or marked unknown.
