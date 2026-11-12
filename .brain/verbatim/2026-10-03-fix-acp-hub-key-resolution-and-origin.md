You are child level **L2**. You own ONE artifact: the store-key mismatch that makes `ui2api hub run <host> --acp` structurally unreachable, in `/home/me/Documents/projects/ui2api/src/hub/` + the narrow `src/cli.ts` call site. Plus the false promise in the `generate --acp` refusal.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (hub key resolution + ACP refusal text), start time, and that first action's timestamp.

## MANDATORY WRITE DISCIPLINE
Four agents died on nearby slices because they built everything in context before writing. **Write a minimal compiling file/change first, verify, then grow.** One change at a time, `npx tsc --noEmit` after each.

## THE DEFECTS (all measured; trust but verify)
1. **BLOCKER — key-space mismatch.** `buildPackage` names the package **`ui2api-site-<host>`** (`src/registry/package.ts:85`); the hub store is keyed by `manifest.name`; but `cmdHubRun` looks up the **bare host** (`src/hub/runtime.ts:19-20` → `no package registered for host ${host}`). **No argument satisfies both a valid hostname and an existing store key.** Measured: `hub publish example.test` → exit 0 `published ui2api-site-example.test@1.0.0`; `hub run example.test --acp` → exit 1.
2. **BLOCKER — wrong origin.** `src/hub/runtime.ts:26` does `baseUrl = https://${host}` using the **store key**, so `tools/call` drives `https://ui2api-site-example.test/` → measured `page.goto: net::ERR_NAME_NOT_RESOLVED`. Even with (1) fixed, tools would hit a nonexistent origin. **The real browser target must come from the package's own manifest url, not from the store key.**
3. **BLOCKER — the false promise.** `src/cli.ts:796-802`'s `generate --acp` refusal (and `docs/ONBOARDING.md:488-490`) tell users this sequence is "the real path". **It is provably dead.** Fixing (1)+(2) is what makes that sentence true; if you cannot make it true, the refusal must instead NAME THE LIMITATION rather than a destination.

## YOUR TASK
- **Make resolution accept BOTH forms.** `hub run` should resolve `example.test` OR `ui2api-site-example.test` — derive the candidates from the store's actual keys (or normalize both ways), **never a second hardcoded format string**. Check `src/hub/publish-contract.ts:49`, which already documents the key-by-name contract `cmdHubRun` never reconciles — make the code agree with the contract that is already written.
- **Derive the real origin from the package manifest's `url`** (the same source `publish` used), not from the key.
- Report whether `--port`, `--data-dir`, `--engine` still behave, and leave them as-is unless a defect is in scope.

## OUT OF SCOPE — REPORT, DO NOT FIX (other lanes own these; do not touch them)
- `hub publish` ignoring `--data-dir` (hardcodes `resolve(cwd,"data")` — on this box the live credential vault).
- Publish writing files **before** its truth gate (a failed publish leaves files on disk).
- `server.listen(port)` binding **every interface** on the ACP surface (`src/agent/acp.ts`).
- `runServer` never closing the plugin context → **browser leak per `tools/call`**.
- `initialize` returning a hardcoded `protocolVersion` with no negotiation; HTTP 200 on errors; `id` always null.
- The three stale "AMBIGUOUS on purpose" comments about `--pool-min 0` in `src/cli.ts`.

## RULES
- Fix ONLY: `src/hub/runtime.ts` (or the resolver it calls), the minimal `cmdHubRun`/`cmdHubPublish` region of `src/cli.ts`, and — **only if it becomes true** — the ACP sentence in the refusal. Do NOT edit `test/**`, `docs/**`, `AGENTS.md`, `package.json`, `scripts/**`, or any other `src/**` file without reporting first.
- Do NOT commit or push.
- **NEVER fabricate a round-trip.** If `tools/call` still fails, say so with the exact error. This repo's rule: **no fabricated traffic, no invented verdicts.** A named failure is a valid outcome.
- Verification must be bounded and safe: throwaway `--data-dir` under `/tmp/codeg-acp/`, a free high port you prove free first, a hub daemon you start and **kill**, and real Chrome **headed under the existing `Xvfb :99`** — a headless run is a forgery here and will not count as proof. Never touch `/opt/ui2api`, a real systemd unit, or the repo's real `data/`.
- Every command carries `timeout -k 5 <secs>`.

## Verify before reporting
1. `timeout -k 5 200 npx tsc --noEmit` clean.
2. **The blocker is gone, proved live:** `hub publish example.test` then `hub run example.test --acp --data-dir <scratch> --port <free>` → exit 0 and listening. Then the **same via the full key** `ui2api-site-example.test` → also exit 0. Both must work.
3. `initialize` returns `protocolVersion 2025-03-26` and `tools/list` returns the tool — with the real response pasted.
4. **The origin is now real:** show the URL your change derives, and say plainly whether a `tools/call` can now reach it (a named failure is acceptable — a fabricated success is not).
5. `timeout -k 5 200 npx tsx --test test/hub.test.ts` · `test/hub-runtime.test.ts` · `test/hub-store-containment.test.ts` · `test/hub-mirror.test.ts` · `test/cli-silent-flag-refusal.test.ts` · `test/cli-input-validation.test.ts` · `test/cli-argv.test.ts` — all pass, real counts.
6. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` — OK.
7. Machine left clean: no stray listeners, no leftover Chrome of yours.

## Return — lead with the VERDICT
1. **Does `hub run --acp` now work**, and by which of the two key forms?
2. Before/after per file, with the diff intent in one line each.
3. **Raw evidence**: exit codes, the `initialize`/`tools/list` bodies, the port.
4. The derived origin, and the honest `tools/call` outcome.
5. **Anything you could NOT fix and why** — especially if the refusal sentence must still change, say what it should say instead.
6. Each verification output.
