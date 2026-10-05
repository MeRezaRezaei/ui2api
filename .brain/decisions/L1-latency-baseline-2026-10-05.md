# L1 latency baseline — verdict: DECLINE (three slices, one DECLINE committed)

Date: 2026-10-05. Lane: independent performance baseline for a chat round trip,
split across three L2 children (A wire/HTTP, B pool/reuse, C browser/attach).
Repo HEAD `08ab9de`; live daemon `127.0.0.1:9797`; Chrome pid 1895 on
`127.0.0.1:9222` under OS user `ui2api`; `Xvfb :99`.

## THE NUMBER (ours vs theirs), largest first

One paced, honest `POST /prompt {"site":"gemini","prompt":"say PONG"}`:

| term | ms | whose |
|---|---|---|
| site generation + navigation (unattributed residual) | ~19,000 | **theirs** |
| answer stability window (`stableMs` 2000, gemini-declared) | 2,000 | ours (floor) |
| typing lead-in (`50 + rand*150`) | 50–200 | ours |
| wire/HTTP round trip incl. full `GET`-class derive work | ~35 | ours |
| per-site pacing floor | 0 | ours (cold site: `lastSendBySite`=0) |
| pool bookkeeping | ~0 (derived) | ours |

**21,070 ms wall, `ok:true`, `doneReason:"stable"`, COLD** (gemini had 0 pages).
Ours ≈ 2,085–2,235 ms of which 2,000 ms is the stability floor → **ours ≈ 10%,
theirs ≈ 90%, and only ~35 ms (0.17%) of ours is actually optimisable code.**

## Per-slice verdicts

1. **wire/HTTP — HEADROOM EXISTS, DECLINED.** `GET /v1/models` full compute mean
   34.9 ms / p50 26.9 / p95 76.0 / max 216.9; `/registry` 21.3 ms; one
   `defaultChatSurface()` scan 3.9–8.7 ms; `readModelVerification()` 0.16 ms.
   Verified composition: one `/v1/models` performs **five** full
   `defaultChatSurface()` scans (`src/prompt/openai.ts:839`, `:857`, `:888`,
   `:920`, `:921` → `registry.ts:871`, `:881`, `:919`). Caching it would freeze
   a promise surface whose truth is an operator-rewritten file
   (`capabilities/model-verification.json`) with no invalidating signal.
   **MERGED** as an enforced DECLINE: `test/wire-layer-overhead-truth.test.ts`
   (commit `96b32bc`, 5/5 green, `tsc --noEmit` EXIT=0, test typecheck EXIT=0).
2. **pool/reuse — NO HEADROOM, BY DESIGN.** An idle slot buys the CDP handle
   only: the tab is discarded per request (`pool.ts:736-740`), so every request
   re-navigates. That is the operator's stale-echo ban, not an oversight.
3. **browser/attach — NO HEADROOM, ALREADY SPENT.** Attach mode makes
   `newContext` + `injectSnapshot` a no-op (`pool.ts:889` → `driver.ts:207`,
   `:239`); the 349 ms attach is paid once per pool lifetime.
4. **readback — the only real remaining slice**, owned by another lane:
   `stableMs 2000` is a mandatory floor per prompt.

## UNMEASURABLE / UNVERIFIED

- `ensureBrowser` cost on this run (amortised; not separately timed).
- Generation vs navigation split inside the ~19 s residual (needs wire capture).
- **L2-B's single copilot prompt FAILED**: 500 `internal_error` after 60.86 s,
  journal cause `no composer found on copilot` = 4 composer candidates × 15 s
  `firstVisible` (`driver.ts:301`). Treated as an UNVERIFIED cost datapoint, not
  a warm-path timing.
- L2-A's cite numbers were pre-reflow; re-derived above from current source.

## What would make this wrong

Evidence that a reused page does NOT echo a prior answer (i.e. the per-request
tab is defeatable) — then pool/reuse flips to HEADROOM and the whole verdict is
overturned.
