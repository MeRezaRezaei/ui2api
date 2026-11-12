You are child level **L2**. You own ONE artifact: the ACP server surface in `/home/me/Documents/projects/ui2api/src/agent/acp.ts`. Four defects, one file, no collisions with any sibling lane.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`src/agent/acp.ts`: bind host, context close, protocolVersion), start time, and that first action's timestamp.

## MANDATORY WRITE DISCIPLINE
**Five agents have died on nearby slices by building everything in context before writing.**
Write the minimal compiling change first, `npx tsc --noEmit`, then grow. One change at a time.

## THE FOUR DEFECTS (measured; verify, then fix)
1. **BINDS EVERY INTERFACE — the serious one.** `server.listen(port)` with no host. Measured: `LISTEN *:18788` and `* :8788`. This surface exposes **tool EXECUTION** — it drives a real browser. The hub already refuses a non-loopback bind with a named message and a deliberate opt-in (`UI2API_HUB_BIND`, `src/hub/server.ts:14-24`, GOAL 122), so the precedent and the pattern **already exist in this repo**. Apply the same shape: default to loopback, refuse a wider bind unless the operator opts in deliberately, and say so in the refusal. **A gateway that hardened the hub door and left the tool-execution door open has moved the risk, not removed it.**
2. **BROWSER LEAK.** `runServer` never calls `plugin.context.close()`, so **every `tools/call` leaks a browser for the server's lifetime**. Measured: a Chrome survived `pkill` of its own ACP server and had to be killed by hand. Close the context on server shutdown, and confirm the existing close path is the right seam (see `src/plugin/context.ts`).
3. **NO `protocolVersion` NEGOTIATION.** `initialize` returns `"2025-03-26"` unconditionally, ignoring what the client asked for. Implement real negotiation against the versions the repo already supports (find them — `test/acp.test.ts` is the authority), and **refuse a version you cannot speak**, in the JSON-RPC error shape the file already uses.
4. **LOOSE REQUEST HANDLING.** No path check and no method check (any GET/POST on any path with any body is dispatched), errors returned as **HTTP 200** with a JSON-RPC error body, and the error's `id` is always `null`, dropping the request id. Fix the id (echo the request's), and add the path/method checks the hub's own server already does — copy that discipline rather than inventing it.

## Requirements
- **Keep backward compatibility**: `test/acp.test.ts` drives a real JSON-RPC `initialize` + `list_tools` over the emitted file and must still pass. **If a client today sends a version you do not support, refusing is correct — but confirm what the repo's own tests send** before you change negotiation.
- Match the file's existing error shape and the house voice. Every refusal **names the real path forward**.
- No new dependencies.

## OUT OF SCOPE — REPORT ONLY
- `src/hub/runtime.ts` key resolution + the `https://${host}` origin bug — another lane.
- `cmdHubPublish`'s `--data-dir` and write-gate ordering — another lane, and it edits `src/cli.ts`.
- Anything in `test/**`, `docs/**`, `AGENTS.md`, `package.json`.

## RULES
- Fix ONLY `src/agent/acp.ts`. Do NOT edit other `src/**` files without reporting first.
- Do NOT commit or push.
- **NEVER fabricate a round-trip.** Verification: throwaway state under `/tmp/codeg-acp/`, a free high port **proved free first**, servers you start and **kill**, real Chrome **headed under the existing `Xvfb :99`** — **a headless run is a forgery in this repo and will not count**. Never touch `/opt/ui2api`, a systemd unit, or the repo's `data/`.
- Every command carries `timeout -k 5 <secs>`. **Leave the machine clean**: no stray listeners, no leftover Chrome.

## Verify before reporting
1. `timeout -k 5 200 npx tsc --noEmit` clean.
2. **Bind gate proved:** default binds loopback only (paste `ss -ltn`); a wider bind **refuses with a named message and a nonzero exit**; the documented opt-in path works when taken deliberately.
3. **No leak:** run ≥2 `tools/call`s, stop the server, show the Chrome count returns to baseline.
4. **Negotiation:** an `initialize` with a supported version returns it; with an unsupported version returns a JSON-RPC error naming what is supported. Paste both bodies.
5. `id` echoed on an error; a wrong method/path refused.
6. `timeout -k 5 200 npx tsx --test test/acp.test.ts` · `test/acp-call-tool.test.ts` · `test/plugin.test.ts` — all pass, real counts.
7. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` — OK.
8. Machine clean: `ss -ltn` shows nothing of yours.

## Return — terse, lead with the VERDICT
1. **Which of the four are fixed and proved?**
2. Before/after per defect, with the evidence from steps 2–5.
3. Every test result with real counts.
4. **What the bind refusal says verbatim**, and whether you needed an opt-in env var (and if so, its name — it may need a doc row another lane owns).
5. What you deliberately left open.

Do not end mid-sentence.
