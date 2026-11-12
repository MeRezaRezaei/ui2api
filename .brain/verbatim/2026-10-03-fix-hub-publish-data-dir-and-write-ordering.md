You are child level **L2**. You own ONE artifact: two defects in `hub publish` in `/home/me/Documents/projects/ui2api/src/cli.ts` — it ignores `--data-dir`, and it writes files **before** its truth gate. A sibling lane is editing a DIFFERENT region of the same file; stay strictly inside `cmdHubPublish`.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`cmdHubPublish`: data-dir containment + write-gate ordering), start time, and that first action's timestamp.

## MANDATORY WRITE DISCIPLINE
**Five agents have died on nearby slices by building everything in context before writing.**
Write the minimal compiling change first, `npx tsc --noEmit`, then grow. One change at a time. An agent that died before writing costs a whole round.

## THE TWO DEFECTS (measured; verify, then fix)
1. **`--data-dir` is INERT on publish.** `cmdHubPublish` hardcodes its base (around `src/cli.ts:1030-1031`) instead of reading `flags.dataDir`. Measured: `hub publish <host> --data-dir <scratch>/other-data` wrote into `<scratch>/data/packages/…` and **never created `other-data`**. **On this box the hardcoded path resolves to the repo's own `data/` — the LIVE CREDENTIAL VAULT**, which the repo's red lines protect. **This is a containment defect, not a cosmetic one.**
2. **WRITE BEFORE THE TRUTH GATE.** Publish writes `data/packages/<host>/{metadata,action-map}.json` (around `src/cli.ts:1036`) **before** the HTTP PUT (`:1043`). Measured: a **FAILED** publish (exit 1) still left both files on disk. **This is precisely the write-before-truth-gate class that `session-store.ts`'s write gate and `src/registry/install.ts`'s install gate exist to kill** — in the one place nobody had looked. A package install that "succeeded" then got refused must leave **nothing** behind.

## Requirements
- `--data-dir` must be honored on the publish path exactly as it is on the sibling paths — **read how `cmdHubRun` and the install path already resolve it and follow that existing convention** rather than inventing one.
- The gate must run **before** any file lands, and a refusal must leave the tree byte-identical. **If a temp file is needed, write it and clean up on the failure path** — a partially-written package is the same defect.
- Keep the refusal **loud and named**, matching the house style.
- If a test already pins publish's current behavior, it must still pass — and if one pins the WRITE ORDER wrongly, **report it rather than editing it** (a sibling owns `test/**`).

## OUT OF SCOPE — REPORT ONLY, do not touch
- The `ui2api-site-<host>` vs bare-host key mismatch (`hub run` resolution) — another lane.
- The ACP origin bug, the `0.0.0.0` bind, the browser leak, the `protocolVersion` negotiation — other lanes/files.
- The three stale "AMBIGUOUS on purpose" comments about `--pool-min 0` elsewhere in `src/cli.ts`.

## RULES
- Fix ONLY the `cmdHubPublish` region of `src/cli.ts`. **Before you edit, re-read the file** — a sibling is editing it concurrently, and clobbering their hunk is the one unrecoverable mistake available here. Keep your diff inside your function; if you must touch a shared line, say so explicitly in your report.
- Do NOT commit or push.
- Verification must be **bounded and safe**: a throwaway `--data-dir` under `/tmp/codeg-acp/`, **never the repo's real `data/`**, no real registry, no `/opt/ui2api`, no systemd. Prove the failure path writes nothing.
- Every command carries `timeout -k 5 <secs>`.

## Verify before reporting
1. `timeout -k 5 200 npx tsc --noEmit` clean.
2. **`--data-dir` honored, proved:** publish with `--data-dir <scratch>/other-data` writes **only** under `other-data`, and `other-data` exists afterward. Paste the paths.
3. **The gate holds, proved:** force a failure (point publish at an unreachable hub) and show **zero files created anywhere** — include a `find` over the scratch dir and the publish base before/after.
4. `timeout -k 5 200 npx tsx --test test/hub.test.ts` · `test/hub-runtime.test.ts` · `test/hub-store-containment.test.ts` · `test/hub-mirror.test.ts` · `test/cli-argv.test.ts` · `test/cli-input-validation.test.ts` — all pass, real counts.
5. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` — OK.
6. `timeout -k 5 30 git diff src/cli.ts` — show your hunks and confirm they are inside `cmdHubPublish`.

## Return — terse, lead with the VERDICT
1. **Are both defects fixed and proved?**
2. Before/after, one line per defect, with the exact evidence from step 2 and 3.
3. Every test result with real counts.
4. Whether you had to touch a shared line outside `cmdHubPublish` (this matters for the sibling).
5. What you found and deliberately did not change.

Do not end mid-sentence.
