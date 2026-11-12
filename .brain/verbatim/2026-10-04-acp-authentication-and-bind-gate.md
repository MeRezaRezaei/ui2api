You are child level **L2**. You own ONE goal — **the ACP surface's trust posture** — in two tightly-coupled parts of `/home/me/Documents/projects/ui2api/src/agent/acp.ts` (plus the one call site in `src/hub/serve.ts`). Both parts are the same blast radius: a surface that executes tools with the user's logged-in browser session.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`src/agent/acp.ts` auth gate + bind plumbing), start time, and that first action's timestamp.

## MANDATORY WRITE DISCIPLINE
**Seven agents have died on nearby slices by building everything in context before writing.** Write the minimal compiling change first, `npx tsc --noEmit`, then grow. One change at a time.

## PART 1 — THE SURFACE HAS NO AUTH (the real gap)
`src/agent/acp.ts` answers JSON-RPC on a port that **executes tools**: `tools/call` drives a real
Chrome with the user's **logged-in** session. Its own refusal text admits it: *"with no auth on
this surface, no credential to stop them."* The bind gate now defaults to loopback, which
limits reach to this machine — **but every local process, every tunnel, and every reverse proxy
is inside that boundary, and on a shared box so is every other user.**

**The repo has already solved this exact problem twice, so the fix is derivable — do not invent
a scheme:**
- The **daemon** has a bearer gate: `UI2API_PROMPTD_TOKEN` (`src/prompt/http.ts`), unset =
  localhost-only posture. **Read how it is done and mirror that shape exactly.**
- The **hub** has `UI2API_HUB_TOKEN` with a **401 on failure** (`src/hub/server.ts`).
Apply the established pattern: a token gate, **defaulting to the safe posture when unset**, a
**named 401/403 refusal naming the remedy**, and **nothing executed** when it fails.
**Decide and record what "unset" means by following what the daemon already does** — do not invent a
stricter or looser default than the sibling surface, and say which sibling you mirrored.

## PART 2 — THE BIND KNOB IS SILENTLY INERT ON ONE PATH (the silent-no-op class again)
`UI2API_ACP_BIND` was added with a bind gate, but **`serveInstanceAcp` (`src/hub/serve.ts:9`)
passes no `bindHost`**, so `ui2api hub run <host> --acp` **always binds loopback** and the knob
does nothing on that path. An operator exports it, sees no change, and concludes the knob is
broken — **the exact defect class this arc has been closing for ten rounds.**
Thread the knob through so the **same resolution** applies on every caller, and if a caller
genuinely cannot widen, say so in the refusal rather than ignoring the value.

## HARD CONSTRAINTS
- **`test/acp.test.ts` and `test/acp-call-tool.test.ts` drive a real JSON-RPC `initialize` + `tools/list`/`tools/call` and MUST still pass.** If a token gate would break them, the fix is that the **tests' harness supplies the token** (or the unset-posture is genuinely permissive-by-default as the daemon's is) — **read what the daemon's unset posture actually is before deciding.** Do not break a passing gate to satisfy a new requirement.
- **A token must never be logged, echoed, or included in an error message.** Follow the daemon's redaction (`test/error-redaction.test.ts` exists — read it).
- The refusal must name the remedy (which env var, and that loopback + tunnel is the alternative), in the house voice.
- **A new env knob needs an `AGENTS.md` row** — a sibling lane owns `AGENTS.md`, so **report the row you need** (name + purpose + default + read site) rather than editing it. `test/knob-effect-truth.test.ts` will demand it, so a lane WILL be dispatched for it.
- If `test:ci-contract-knob-cites.test.ts` has an expectation about this, **report rather than edit** unless it asserts something now-false, and say so explicitly.

## OUT OF SCOPE — REPORT ONLY
- The `https://<manifest.host>` fallback origin (a separate gap, another lane).
- `skills/**`, `test/**`, `docs/**`, `AGENTS.md`, `package.json`, `src/prompt/http.ts`, `src/hub/server.ts`.

## RULES
- Fix ONLY `src/agent/acp.ts` and, only if required for Part 2, `src/hub/serve.ts`. **Re-read `acp.ts` immediately before editing** in case a sibling is in it.
- Do NOT commit or push.
- **NEVER fabricate a round trip.** Verification: throwaway state under `/tmp/codeg-acp/`, a free high port **proved free first**, servers you start and **kill**, real Chrome **headed under the existing `Xvfb :99`** (a headless run is a forgery here). **Never touch `/opt/ui2api`, a systemd unit, or the repo's `data/`.**
- **Prove the gate both ways:** a request WITHOUT the token is refused and **executes nothing**; a request WITH it works. **An auth gate that only rejects is half a proof.**
- **Leave the machine clean** — no stray listeners, no leftover Chrome, no scratch outside `/tmp/codeg-acp/`.
- Every command carries `timeout -k 5 <secs>`.

## Verify before reporting
1. `timeout -k 5 200 npx tsc --noEmit` clean.
2. **Auth, both ways, with evidence:** no token → named refusal + **no tool ran**; correct token → `initialize` + `tools/list` answer. Show both bodies.
3. **Unset posture** — state exactly what happens with the token UNSET, and which sibling surface you mirrored.
4. **Part 2 proved:** the bind knob resolves the same on `hub run --acp` as on the direct path — show both binds.
5. `timeout -k 5 200 npx tsx --test test/acp.test.ts` · `test/acp-call-tool.test.ts` · `test/plugin.test.ts` · `test/error-redaction.test.ts` · `test/registry-contract-hub-truth.test.ts` — all pass, real counts.
6. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` — OK.
7. Machine clean: `ss -ltn` shows nothing of yours; Chrome back to baseline.

## Return — lead with the VERDICT
1. **Is the surface authenticated now, and what is the unset posture?**
2. Part 1 before/after + the two-way evidence.
3. Part 2 before/after + both binds.
4. **The exact `AGENTS.md` row you need** (if any), written out ready to paste.
5. Whether you had to touch anything outside `acp.ts`/`serve.ts`, and why.
6. Each verification output.

Do not end mid-sentence. If you run short, deliver working code plus an honest statement of what is unfinished.
