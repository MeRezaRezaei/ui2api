You are child level **L2**. You own ONE artifact: the two BLOCKERS that make `ui2api hub run <host> --acp` unreachable, in `/home/me/Documents/projects/ui2api/src/hub/runtime.ts` (+ the narrow hub-run call site in `src/cli.ts`). A previous lane at this exact task died in 48s having written nothing; the residue you need is below.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`src/hub/runtime.ts` key resolution + origin), start time, and that first action's timestamp. Note you are the re-dispatch.

## MANDATORY WRITE DISCIPLINE
**Six agents have died on nearby slices by building everything in context before writing.** Write the minimal compiling change first, `npx tsc --noEmit`, then grow. One change at a time. An agent that dies before writing costs a whole round.

## THE TWO BLOCKERS (measured; verify then fix)
1. **KEY-SPACE MISMATCH.** `buildPackage` names the package **`ui2api-site-<host>`** (`src/registry/package.ts:85`) and the hub store is keyed by `manifest.name`, but `cmdHubRun` looks up the **bare host** (`src/hub/runtime.ts:19-20` → `no package registered for host ${host}`). Measured: `hub publish example.test` → exit 0 `published ui2api-site-example.test@1.0.0`; `hub run example.test --acp` → exit 1. **No argument satisfies both a valid hostname and an existing store key.**
   **Fix:** make resolution accept BOTH forms — derive the candidates from the store's ACTUAL keys (normalize both ways), **never add a second hardcoded format string**. Note `src/hub/publish-contract.ts:49` already documents the key-by-name contract `cmdHubRun` never reconciles: **make the code agree with the contract that is already written.**
2. **WRONG ORIGIN.** `src/hub/runtime.ts:26` does `baseUrl = https://${host}` using the **STORE KEY** as the browser origin. Measured via `tools/call`: `page.goto: net::ERR_NAME_NOT_RESOLVED at https://ui2api-site-example.test/`. **Even with (1) fixed, tools would drive a domain that does not exist.** The real target must come from the **package manifest's own `url`** — the same field `publish` wrote.

**Fixing one without the other ships a tool that drives a nonexistent origin. They are one goal.**

## ALSO IN SCOPE (small, same code path)
`hub run <host>` **without** `--acp` (stdio) is broken identically — same `getInstance`. Fix it with the same change; do not leave one path working and the other broken.

## OUT OF SCOPE — REPORT ONLY (other lanes already fixed or own these)
- `hub publish` `--data-dir` + write-gate ordering — **already fixed** in `src/cli.ts`; do not re-edit `cmdHubPublish`.
- The ACP bind gate / context close / negotiation — **already fixed** in `src/agent/acp.ts`.
- `test/**`, `docs/**`, `AGENTS.md`, `package.json`, `scripts/**`.
- Adding a `--bind` flag to `hub run`.

## RULES
- Fix ONLY `src/hub/runtime.ts` (or the resolver it calls) and, only if strictly required, the `cmdHubRun` region of `src/cli.ts`. **Re-read `src/cli.ts` immediately before editing** — a sibling may be editing it — and keep your hunks identifiable.
- Do NOT commit or push.
- **NEVER fabricate a round-trip.** If `tools/call` still fails, report the exact error string. This repo's rule: **no fabricated traffic, no invented verdicts.** A named failure is a valid outcome; a green claim you did not earn is not.
- Verification safety: throwaway `--data-dir` under `/tmp/codeg-acp/`; a free high port **proved free first** (`ss -ltn`); a hub daemon you start and **kill**; real Chrome **headed under the existing `Xvfb :99`** — **a headless run is a forgery here and does not count**. Never touch `/opt/ui2api`, a systemd unit, or the repo's real `data/`.
- **Leave the machine clean:** no stray listeners, no leftover Chrome of yours, no scratch outside `/tmp/codeg-acp/`.
- Every command carries `timeout -k 5 <secs>`.

## Verify before reporting
1. `timeout -k 5 200 npx tsc --noEmit` clean.
2. **BOTH key forms resolve, proved live:** after `hub publish <host>`, `hub run <host> --acp` → exit 0 and listening; **and** `hub run ui2api-site-<host> --acp` → also exit 0. Paste the commands and exit codes.
3. **stdio path too:** `hub run <host>` without `--acp` behaves correctly (say what "correct" is — it is a stdio server, so prove it starts and how you terminated it).
4. `initialize` → `protocolVersion 2025-03-26` and `tools/list` → the tool, bodies pasted.
5. **The origin is now real:** print the URL your change derives and where it comes from in the manifest. Then the honest `tools/call` outcome — **a named failure is acceptable**.
6. `timeout -k 5 200 npx tsx --test test/hub.test.ts` · `test/hub-runtime.test.ts` · `test/hub-store-containment.test.ts` · `test/hub-mirror.test.ts` · `test/registry-contract-hub-truth.test.ts` · `test/cli-argv.test.ts` · `test/cli-input-validation.test.ts` — all pass, real counts.
7. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` — OK.
8. Machine clean: `ss -ltn` shows nothing of yours; Chrome count back to baseline.

## Return — lead with the VERDICT
1. **Does `hub run --acp` now work**, by which key forms?
2. Before/after per file, one line each.
3. **Raw evidence**: exit codes, `initialize`/`tools/list` bodies, the port.
4. The derived origin and its manifest source.
5. The honest `tools/call` outcome — and **if the refusal text in `generate --acp` is now TRUE, say so explicitly**, because that sentence was the original sin.
6. Anything you could not fix, and why.
7. Each verification output.

Do not end mid-sentence.
