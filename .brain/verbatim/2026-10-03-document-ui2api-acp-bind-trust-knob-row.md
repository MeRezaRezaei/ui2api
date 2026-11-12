You are child level **L2**. You own ONE artifact: the `UI2API_ACP_BIND` row in the environment-knob table of `/home/me/Documents/projects/ui2api/AGENTS.md`. A new knob landed yesterday with no doc row and the repo's own gate is now RED because of it — you are the fix.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`AGENTS.md`: `UI2API_ACP_BIND` row), start time, and that first action's timestamp.

## The situation, measured by me just now
`src/agent/acp.ts:27` declares `export const ACP_BIND_ENV = "UI2API_ACP_BIND"` and reads it. **`test/knob-effect-truth.test.ts` is now 23/26 — A1 and A2 fail** because an env-read knob has no row in `AGENTS.md`'s table. The gate did exactly what it was built to do; nobody had to notice by hand.

## What the row must say
Read `src/agent/acp.ts` and `resolveAcpBindHost` first. The row must make an operator's decision safe:
- it is a **TRUST** knob — it widens the bind of a surface that **executes tools, i.e. drives a real browser with the user's logged-in session**, and that surface has **no auth**. The refusal text in `acp.ts` already says this; the row should say it too, in the table's own voice.
- the **default is loopback** (`127.0.0.1`), matching `ACP_BIND_HOST`;
- the value must **equal the requested host** to opt in — it is not a free-form "bind anywhere" switch; read the code and state the rule precisely;
- the honest alternative: keep loopback and reach it through a tunnel.

**Match the existing TRUST rows' structure.** Read several (`UI2API_HUB_BIND`, `UI2API_ATTACH_PORT`, `UI2API_SINGLE_PROCESS`) and mirror their shape — the `knob-effect-truth` A4 assertion keys on the literal `**TRUST**` marker, so **the marker must be present in the purpose cell**.

## Rules
- Fix ONLY `AGENTS.md`, ONLY by adding the one row (plus nothing else). Do NOT edit `src/**`, `test/**`, `docs/**`, `package.json`, `scripts/**`, or `.brain/**` (except your registry line).
- Do NOT `git add`, commit, or push.
- **Read `test/ci-contract-knob-cites.test.ts` first** — it parses this table. The row's `read at` must resolve to a file that really contains the knob; the read is behind the `ACP_BIND_ENV` name constant, so a **bare-path cell** is likely the honest shape (a `file:line` would be a lie the moment the constant moves). Confirm what the gate expects rather than guessing.
- Every command carries `timeout -k 5 <secs>`. Scratch under `/tmp/codeg-acp/` only.

## Verify before reporting — the gate MUST go green
1. `timeout -k 5 200 npx tsx --test test/knob-effect-truth.test.ts` — **all pass** (it is 23/26 now); report the new count.
2. `timeout -k 5 200 npx tsx --test test/ci-contract-knob-cites.test.ts` — pass; report the real count AND the disclosed figures (rows parsed, file-correct, bare-path cell count, drift count). **The bare-path figure is pinned in prose elsewhere — if your row changes it, say so loudly.**
3. `timeout -k 5 200 npx tsx --test test/doc-numbers-truth.test.ts` · `test/env-knob-truth.test.ts` — pass, real counts.
4. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` and `check:verbatim:goals 2>&1 | tail -1` — OK.
5. Confirm the row parses: it must have the same field count as its neighbours and carry the `**TRUST**` marker.

## Return
Terse: the exact row you added; the evidence for each claim (default host, the equal-host rule, why TRUST); the gate results before → after; the disclosed knob-cites figures and whether any moved; each verification output.
