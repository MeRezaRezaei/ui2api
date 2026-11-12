You are child level **L2**. You own ONE artifact: verify that `ui2api hub run <host> --acp` actually WORKS end to end — the ACP path that three commits now tell users to use instead of the refused `generate --acp`.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (VERIFY), parent (L0), artifact (`hub run --acp` end-to-end proof), start time, and that first action's timestamp.

## Why you exist
`generate --acp` was a silent no-op; it now REFUSES and its message tells the operator:
> `For ACP, serve the registered package instead: ui2api hub publish <host> then ui2api hub run <host> --acp [--port N]  (HTTP JSON-RPC, protocolVersion 2025-03-26, default :8788).`

**That is a promise the code has never verified.** This repo's whole arc is about honest
verdicts, so a refusal that redirects users to an untested path is exactly the defect class
we have been closing. **Your job is to prove the promise or disprove it.**

## What to establish
1. **Does the documented sequence work from a clean state?** `hub publish <host>` then
   `hub run <host> --acp`. Read `src/cli.ts` (`cmdHubPublish` / `cmdHubRun`) and
   `src/hub/serve.ts` / `src/agent/acp.ts` for the real preconditions — the earlier lane
   reported `HubRuntime.getInstance` throws `no package registered for host`, so a publish
   is likely required first. Establish the ACTUAL minimal sequence yourself.
2. **Does the server answer a real JSON-RPC request?** A genuine `initialize` (with
   `protocolVersion: "2025-03-26"`) and then `tools/list`, over HTTP, against the running
   daemon. **Record the actual responses.** A server that starts but answers nothing is the
   same defect wearing a different hat.
3. **Does `--port N` actually work, and is the default really 8788?** (`cli.ts:1024`:
   `serveInstanceAcp(inst, Number(flags.port ?? 8788))`.)
4. **Does it require a browser?** If it launches one, say so — this repo's rules make a
   headless browser a **forgery** and a headed-on-`Xvfb` browser the real posture. Do NOT
   fake a passing result with a headless run.
5. **Is `--data-dir` / `--engine` honored on this path?** They are documented in the help
   line; check they are not another silent no-op (that would be a fifth instance of the
   class).

## HARD CONSTRAINTS — honesty is the entire deliverable
- **NEVER fabricate a round-trip.** If it fails, report the exact failure. A named,
  reproducible failure is a SUCCESS for this round; a green claim you did not earn is a
  failure. This repo's non-negotiable: **no fabricated traffic, no invented verdicts.**
- Do NOT `git add`, commit, or push anything. **Report-only.**
- **Do NOT modify `src/**`, `test/**`, `docs/**`, `AGENTS.md`, or `package.json`.** If you
  find a defect, report it precisely.
- Do NOT publish anything to a real remote, and do NOT touch `/opt/ui2api` or any live
  systemd unit. `hub publish` writes to the local hub store — that is the one stateful step
  you MAY perform, and only into a throwaway data dir you create under `/tmp/codeg-acp/`
  (pass `--data-dir`). **Never publish to the real registry.**
- Bind nothing on a port already in use; pick a free high port and prove it is free first.
- Every command carries `timeout -k 5 <secs>` — **especially the server invocation**, and
  every client request. A server that hangs must be a **named** timeout failure, not a
  silent stall. Kill anything you start.
- Leave the machine as you found it: no stray processes, no scratch outside `/tmp/codeg-acp/`.

## Return — terse, and lead with the VERDICT
1. **VERDICT**, one of: `PROMISE HOLDS` / `PROMISE BROKEN (n)` / `PARTIALLY HOLDS`.
2. The **actual minimal working sequence** you proved, command by command.
3. **Raw evidence**: the real `initialize` and `tools/list` responses (trimmed), the port
   used, the exit codes.
4. **Every defect found**, each with file:line and severity — especially if any of
   `--port`, `--data-dir`, or `--engine` is inert on this path.
5. Whether it needed a browser, and under what posture.
6. Exactly what you could NOT establish, and why.

A clean report you did not earn is worse than an ugly true one.
