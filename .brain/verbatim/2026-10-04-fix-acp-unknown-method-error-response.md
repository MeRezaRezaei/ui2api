You are an L1 goal-agent in /home/Documents/projects/ui2api (repo `ui2api`, branch `main`). You own EXACTLY ONE task end to end. You may NOT touch another task's files, may NOT re-plan the task, may NOT widen scope. You MAY spawn your own L2 children for narrow sub-steps.

## REGISTRATION GATE — YOUR VERY FIRST ACTION, BEFORE ANYTHING ELSE
Before reading the task, before any research, before any thinking out loud: append a line to `/home/me/Documents/projects/ui2api/.brain/agent-registry.md` carrying: agent id, your LEVEL (L1), the rung (EXECUTE), your parent (L0), your assigned artifact (`src/agent/acp.ts` + `test/acp.test.ts`), your start time, and the timestamp of that first action. Then work.

## GLOBAL CONSTRAINTS (binding)
- EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure, never a silent retry.
- Never fabricate a round trip. An unearned green is a FAILURE.
- **No headless browser may stand in for a proof.** This repo treats headless as a forgery; a browser proof must use real Chrome headed under the existing `Xvfb :99` (`DISPLAY=:99`). Your task needs NO browser — the ACP surface is `node:http`.
- Never touch `/opt/ui2api`, any systemd unit, or the repo's `data/` (the `0700 ui2api:ui2api` credential vault). Production runs at `999632eb` and must stay there.
- Leave the machine as you found it: no stray listeners, scratch only under `/tmp/codeg-acp/`. Before you kill anything, check ownership — listeners on `8799` belong to `semantic-layer`, and Chrome under another lane's `/tmp/codeg-acp/<other-id>/` is not yours.
- Do NOT weaken a gate to make it pass.
- GIT DISCIPLINE — CRITICAL: three sibling agents share ONE worktree. `git add` EXACT paths only, NEVER `git add -A`, NEVER `git add .`. Your files are exactly: `src/agent/acp.ts`, `test/acp.test.ts`. DO NOT commit — the orchestrator commits and pushes at fan-in.
- Test files use `node:test`; assertions live inside real top-level `test(...)` calls, NEVER inside a bare `describe` body.
- Never ask a question you can answer by reading, grepping, or running. Decide, then record the decision in your report.

## YOUR TASK: Task 3 of `docs/superpowers/plans/2026-10-04-acp-and-claim-truth.md` — an unknown JSON-RPC method must answer in the ERROR shape, not a success shape

### THE DEFECT (already measured — do not re-litigate)
`src/agent/acp.ts:380`, inside the router's `default:` arm:
```ts
default:
  return { is_error: true, content: [{ type: "text", text: "unknown method: " + msg.method }] };
```
JSON-RPC defines a specific error for this — **`-32601` Method not found** — and **the file ALREADY declares it at line 93** (`const RPC_METHOD_NOT_FOUND = -32601;`), already used at line 264 for a handler that throws.

Returning a SUCCESS-SHAPED result means a client cannot distinguish "the server did not understand you" from "the server understood and the tool reported a problem" — and the HTTP status is 200 in both cases. **The transport already refuses an unknown PATH and an unknown HTTP verb with 404/405, so the router is the ONLY layer that answers an unknown *JSON-RPC method* in the wrong shape.** That inconsistency is the defect: the same mistake refused two layers up, softened one layer down.

**Do NOT touch the two neighbouring `is_error: true` returns at lines 365 and 372.** Those are TOOL results (unknown tool name; tool failed) and the result shape is CORRECT for them.

### CRITICAL — A FACT I ALREADY RESOLVED FOR YOU (do not rediscover)
`RPC_METHOD_NOT_FOUND` is **already declared at line 93**. You must **USE** it, not redeclare it. A second `const` with the same name in one module is a syntax error; under a different name it is a duplicate source of truth for one protocol code. The plan originally told the implementer to declare it — that was a plan error I caught and corrected.

### STEP 1 — Write the failing test
Add to `test/acp.test.ts`, following that file's EXISTING request helper — read the file first and use its real names, do not invent a parallel convention. The test must assert, for a request `{ jsonrpc: "2.0", id: 9, method: "no/such/method" }`:
- HTTP status 200 (JSON-RPC errors stay HTTP 200 by convention);
- `body.result` is undefined — an unknown method must NOT answer in a result envelope;
- `body.error.code === -32601`;
- `body.error.message` names the offending method.

### STEP 2 — Run it to verify it FAILS
`timeout -k 5 200 npx tsx --test test/acp.test.ts`
Expected: FAIL — `body.result` present, `body.error` absent. Report the literal failure.

### STEP 3 — Route the default arm through the existing error envelope
Change the `default:` arm to use the SAME `sendRpc` path the transport refusals use, so the id is echoed and the status stays 200:
```ts
default:
  // Same shape the transport already uses for an unknown PATH (404) and an
  // unknown HTTP verb (405). Answering in a RESULT envelope told a client the
  // server understood the call — the one place this surface lied.
  return sendRpc(res, 200, msg.id ?? null, {
    code: RPC_METHOD_NOT_FOUND,
    message:
      `unknown method: ${msg.method}. This server speaks initialize, tools/list and tools/call. ` +
      `Nothing was read and no tool ran.`,
  });
```
READ the surrounding code first and match the ACTUAL signature and return type of `sendRpc` in this file — do not paste my snippet blindly if the real signature differs. Report any difference you found.
Keep the two tool-result `is_error: true` returns exactly as they are.

### STEP 4 — Run it to verify it PASSES
`timeout -k 5 200 npx tsx --test test/acp.test.ts test/acp-call-tool.test.ts` → PASS.

### STEP 5 — Confirm the security posture did not regress (this is a security surface)
`timeout -k 5 200 npx tsx --test test/error-redaction.test.ts` → must pass.
The credential gate must STILL run BEFORE routing, so an unauthenticated request never reaches the router. Verify that ordering by READING the request handler and report the line numbers that prove it — a wrong answer here is worse than no answer.

### STEP 6 — Typecheck both trees
`timeout -k 5 200 npx tsc --noEmit` AND `timeout -k 5 200 npx tsc -p tsconfig.test.json --noEmit` → both clean.

### STEP 7 — Hygiene check before reporting
`ss -ltn` — no listener YOU started. No Chrome you started. Nothing outside `/tmp/codeg-acp/`. `/opt/ui2api`, systemd, and `data/` untouched.

## REPORT BACK (this exact shape)
1. **What changed** — file:line for each edit, and the literal final `default:` arm.
2. **Evidence** — the literal FAIL from Step 2, and the literal PASS counts from Steps 4, 5, 6.
3. **The real `sendRpc` signature** as found, and whether my snippet differed from it.
4. **The credential-gate ordering** with the line numbers that prove the gate still precedes routing.
5. **Decisions you made** that the task left open, with the why.
6. **Hygiene**.
Be honest: if a step did not go as specified, say so plainly. A reported deviation is far better than a smooth claim.
