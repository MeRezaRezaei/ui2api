You are child level **L2**. You own ONE artifact: the `UI2API_ACP_TOKEN` row in the environment-knob table of `/home/me/Documents/projects/ui2api/AGENTS.md`. A security knob landed with no doc row and the repo's own gate is RED because of it — measured just now: `knob-effect-truth` is **23/26**, A1 and A2 failing, and `AGENTS.md` mentions the knob **0 times**. You are the fix.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`AGENTS.md`: `UI2API_ACP_TOKEN` row), start time, and that first action's timestamp.

## What the knob is — read the code, then write the row
`src/agent/acp.ts` gates **every** request on `UI2API_ACP_TOKEN`. Read `resolveAcpToken`, the
gate itself (`if (token && req.headers.authorization !== \`Bearer ${token}\`)`), and
`resolveAcpBindHost`. The row must make an operator's decision safe:
- it is a **TRUST** knob — it is the only credential on a surface that **executes tools**, i.e. drives a real Chrome with the user's **logged-in** session.
- **Unset means NO credential is demanded.** That is the point to get right: unset is not "broken", it is the same posture the daemon uses (`auth: "token" | "localhost-only"`, `src/prompt/posture.ts`) — safe **only while the bind stays on loopback**.
- **A wider bind requires BOTH this token AND `UI2API_ACP_BIND` naming the host.** Cross-reference `UI2API_ACP_BIND` rather than restating it.
- the refusal is **`unauthorized:`** and it names the env var — **never the token value**.
- the honest alternative: keep `127.0.0.1` and reach the port through a tunnel.

**Match the existing TRUST rows' structure.** Read `UI2API_ACP_BIND` (added last round), `UI2API_PROMPTD_TOKEN`, `UI2API_HUB_BIND` and mirror their shape. `knob-effect-truth` A4 keys on the literal `**TRUST**` marker, and **A4.2 will then demand you register the new name in `EXPECTED_TRUST` inside `test/knob-effect-truth.test.ts`** — that is a one-line addition to a **declared record**, and adding it is part of this task. Do that too (it is the gate's own declared list, documented as such in that file's header).

## Rules
- Fix ONLY `AGENTS.md`, plus the single name in `test/knob-effect-truth.test.ts`'s `EXPECTED_TRUST` (and nothing else in that file).
- Do NOT edit `src/**`, `skills/**`, `docs/**`, `package.json`, or any other test.
- Do NOT `git add`, commit, or push.
- Read `test/ci-contract-knob-cites.test.ts` first — it parses this table. The read is behind the `ACP_TOKEN_ENV` name constant, so a **bare-path cell** is likely the honest shape (a `file:line` would be a lie the moment the constant moves). Confirm what the gate expects rather than guessing.
- Keep the table byte-compatible — the gate parses it.
- Every command carries `timeout -k 5 <secs>`.

## Verify before reporting — the gates MUST go green
1. `timeout -k 5 200 npx tsx --test test/knob-effect-truth.test.ts` — **all pass** (currently 23/26); report the count.
2. `timeout -k 5 200 npx tsx --test test/skills-refusal-truth.test.ts` — must still pass; **if a skill names this knob without the `unauthorized:` anchor, report it** (another lane owns `skills/**`).
3. `timeout -k 5 200 npx tsx --test test/ci-contract-knob-cites.test.ts` — pass; report the real count AND the disclosed figures (rows, file-correct, bare-path cells, drift). **If your row changes the bare-path figure, say so loudly** — it is pinned in prose elsewhere.
4. `timeout -k 5 200 npx tsx --test test/env-knob-truth.test.ts` · `test/doc-numbers-truth.test.ts` — pass, real counts.
5. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` and `check:verbatim:goals 2>&1 | tail -1` — OK.
6. Confirm the row parses: same field count as neighbours, `**TRUST**` present.

## Return — terse
1. The exact row you added, and the `EXPECTED_TRUST` line.
2. Evidence for each claim (unset posture, the two-key widen, where the refusal is thrown).
3. Gate results before → after.
4. The knob-cites disclosed figures and whether any moved.
5. Whether any skill now needs the `unauthorized:` anchor.
6. Each verification output.
