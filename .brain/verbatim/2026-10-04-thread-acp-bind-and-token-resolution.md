You are child level **L2**. You own ONE artifact: `serveInstanceAcp` in `/home/me/Documents/projects/ui2api/src/hub/serve.ts` — it does not thread `bindHost`, so `UI2API_ACP_BIND` is **silently inert** on the `hub run --acp` path.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`src/hub/serve.ts` bind threading), start time, and that first action's timestamp.

## THE DEFECT, MEASURED
`src/hub/serve.ts:9-11` is, in full:
```ts
export async function serveInstanceAcp(inst: ManagedInstance, port: number): Promise<void> {
  await runServer({ plugin: inst.plugin, port });
}
```
**No `bindHost`, no `token`.** So on `ui2api hub run <host> --acp`:
- `UI2API_ACP_BIND` **does nothing** — the surface always binds loopback. An operator exports it, sees no change, and concludes the knob is broken. **This is the silent-no-op class, and it is the FIRST time it has appeared on a knob this repo had just documented AND gated.**
- `UI2API_ACP_TOKEN` **does nothing** either, if `runServer` reads it from `opts` only — **verify which**. If it falls back to `process.env`, say so; if it needs threading, thread it.

## Your task
Thread the same resolution through this caller so **every** path to the ACP surface resolves `bindHost` and `token` identically. Options are yours to weigh, but the constraint is:
- **One resolution, not two.** If `runServer` already resolves from env when `opts` is absent, the honest fix may be as small as passing nothing and documenting that env is the single source — **but only if that is actually true.** Read `runServer`'s signature and body first and determine which case you are in; do not assume.
- If it needs threading, add the parameter and pass it from the environment the same way `runServer` does, so there is one code path.
- **Do not add a `--bind` CLI flag** — out of scope, and it would need a doc row another lane owns.

## HARD CONSTRAINTS
- `test/registry-contract-hub-truth.test.ts` (7 tests) and `test/hub.test.ts` (11) must still pass — they may assert on this function's signature. **If one pins the current signature, report it rather than editing the test.**
- Do NOT edit `src/agent/acp.ts` **unless you find a genuine bug there** — report instead. Another lane is in `AGENTS.md` and the next may be in the test tree; keep your blast radius to `serve.ts`.
- Do NOT edit `test/**`, `skills/**`, `docs/**`, `AGENTS.md`, `package.json`.
- Do NOT `git add`, commit, or push.
- **NEVER fabricate a round trip.** If you verify by running the ACP surface: throwaway `--data-dir` under `/tmp/codeg-acp/`, a free high port **proved free first** (`ss -ltn`), servers you start and **kill**, real Chrome **headed under the existing `Xvfb :99`** (a headless run is a forgery here and will not count). **Never touch `/opt/ui2api`, a systemd unit, or the repo's `data/`.**
- **Leave the machine clean: no stray listeners, no leftover Chrome of yours, no scratch outside `/tmp/codeg-acp/`.** Three lanes in this arc have claimed a clean box and left orphans — **yours will be checked, so check it yourself before reporting.**
- Every command carries `timeout -k 5 <secs>`.

## Verify before reporting
1. `timeout -k 5 200 npx tsc --noEmit` clean.
2. **State which case you found:** does `runServer` fall back to env, or does it need threading? Quote the signature and the relevant lines.
3. **Proved:** the same `UI2API_ACP_BIND` value produces the same resolution through `hub run --acp` as through the direct path. If you can prove it cheaply, do; if it needs a browser, **say it is verified-by-reading and be explicit** — a named unknown beats a fabricated green.
4. `timeout -k 5 200 npx tsx --test test/registry-contract-hub-truth.test.ts` · `test/hub.test.ts` · `test/hub-runtime.test.ts` · `test/acp.test.ts` — all pass, real counts.
5. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` — OK.
6. **Machine clean, and say so with evidence:** `ss -ltn` and the scratch-orphan count, both checked by you.

## Return — terse, lead with the VERDICT
1. Which case was it, and what did you change?
2. Before/after for `serveInstanceAcp`, quoted.
3. Ran, or read from code — be explicit.
4. Any test that pins the old signature (reported, not edited).
5. Your hygiene evidence.
6. Each verification output.

Do not end mid-sentence.
