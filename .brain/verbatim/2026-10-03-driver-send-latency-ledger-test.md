You are an L2 child in /home/me/Documents/projects/ui2api. NARROW task: write ONE test file. No research phase — every number you need is given below. Write the file FIRST, then run it.

## STEP 1 — DO THIS IMMEDIATELY, BEFORE ANY READING
Create `test/driver-send-latency-ledger.test.ts` with a `node:test` + `node:assert/strict` structure, importing nothing but `node:fs`, `node:path`, `node:test`, `node:assert/strict`. Write the skeleton and the first assertion in your very first tool call. Do not explore the repo first. Two previous children died by over-thinking; you must produce a file fast and refine after.

## THE NUMBERS (already measured by the parent L1 — use these verbatim, do NOT re-derive)
From `rg -n "waitForTimeout" src/prompt/driver.ts`, there are exactly 12 `waitForTimeout` call sites. Classified:

| line | expression | ms | paid when |
|---|---|---|---|
| 359 | `250` | 250/poll | ONLY inside `verifyNewChatReset` poll loop — requires `opts.newChat` |
| 399 | `500` | 500/poll | ONLY if `profile.jsIndex` exists |
| 442 | `600 + rand(700)` | 600-1300 | ONLY if `opts.newChat && profile.newChat` |
| 515 | `150 + rand(250)` | 150-400 | ONLY if `profile.urlTemplate` |
| 521 | `preComposeDelayMs + rand(600)` | 8000-8600 | ONLY if `profile.preComposeDelayMs` — exactly ONE profile carries it: `tencent-aistudio` (builtin `src/profile/profile.ts` ~line 410 AND `capabilities/tencent-aistudio/profile.json:65`) |
| 529 | `50 + rand(150)` | 50-200 | send.kind === "click" branch |
| 533 | `50 + rand(150)` | 50-200 | Enter branch |
| 543 | `wall.waitMs ?? 1800` | 1800 | ONLY if `profile.consentWall` — exactly ONE profile: `capabilities/duckduckgo/profile.json` |
| 548 | `wall.settleMs ?? 900` | 900 | ONLY if consentWall AND wall actually visible |
| 734 | `1500` | 1500 | ONLY if `opts.model` (picker open) |
| 806 | `500` | 500 | ONLY if `opts.model` |
| 820 | `150` | 150/poll | ONLY if `opts.model` |

Per-profile real values (verified by parent):
- `capabilities/gemini/profile.json`: `captureMs: 40000`, `stableMs: 2000`
- `capabilities/duckduckgo/profile.json`: `captureMs: 45000`, `stableMs: 2000`, `consentWall: { accept: "button:has-text('Continue')", waitMs: 1800, settleMs: 900 }`
- `capabilities/tencent-aistudio/profile.json:65`: `preComposeDelayMs: 8000`
- `src/runtime/dom-primitives.ts:318`: `awaitAnswerFromReads` defaults `{ timeoutMs = 30000, stableMs = 1800, pollMs = 400 }`; line 255 flips to `"stable"` when `nowMs - state.lastChange >= stableMs`, so the settle overshoot is `stableMs + up to pollMs`.
- `src/prompt/driver.ts:564-565` passes `opts.stableMs ?? this.profile.stableMs` — so the 1800 default is NOT what runs on these profiles; 2000 is.

## STEP 2 — WHAT THE TEST MUST ASSERT
The test is a GATE, not a transcript. Read `src/prompt/driver.ts` as text with `fs.readFileSync(path.join(process.cwd(), "src/prompt/driver.ts"), "utf8")` and assert:

1. **The unconditional-wait set is pinned.** Compute the set of `await this.page!.waitForTimeout(...)` lines whose surrounding context shows they are NOT inside a profile-gated or opts-gated branch. Assert the exact expected total COUNT of `waitForTimeout` occurrences in the file (12). If someone adds a blind wait, the count changes and the test goes red with a message naming the new line. This is the primary gate.
2. **The pre-send jitter is the ONLY unconditional wait on the composer path.** Assert `src/prompt/driver.ts` contains exactly the two occurrences of `50 + Math.floor(Math.random() * 150)` (one per send branch) — i.e. assert a regex global count === 2. A third occurrence (a new unconditional wait) turns it red.
3. **`preComposeDelayMs` is scoped to exactly one site.** Read `capabilities/tencent-aistudio/profile.json`, assert `preComposeDelayMs === 8000`. Then scan every `capabilities/*/profile.json` and assert that at most ONE of them has a `preComposeDelayMs` key, and that it is tencent-aistudio. Use `fs.readdirSync("capabilities")` filtered to dirs, and `JSON.parse` each `profile.json` inside a try/catch that skips unparseable files (do not throw on a missing file).
4. **`consentWall` is scoped to exactly one site.** Same scan: at most ONE packaged profile has `consentWall`, and it is duckduckgo with `waitMs === 1800` and `settleMs === 900`.
5. **The two big waits are CONDITIONAL in the source, proving they are not per-request padding.** Assert the `preComposeDelayMs` wait is guarded by `if (this.profile.preComposeDelayMs)` (that exact string appears in driver.ts), and that `wall.settleMs ?? 900` appears AFTER an `if (wallVisible)` guard — assert the source contains `if (wallVisible)`. These two assertions are what stop someone later "optimizing" by hoisting a blind wait out of its guard.
6. **Compute and assert the ledger arithmetic** from the table above, as literal numbers in the test:
   - gemini (no preComposeDelayMs, no consentWall, no urlTemplate, no model): unconditional fixed padding = 50-200ms (mean 125). Assert `min === 50 && max === 200`.
   - duckduckgo FIRST send: 50-200 + 1800 (waitMs, paid unconditionally within the consentWall branch) + 900 (settle, only if wall visible) = 2750-3100ms. Assert those bounds.
   - duckduckgo SUBSEQUENT sends: 50-200ms only — the wall branch is entered per request but `waitMs` is only paid when `consentWall` exists... CAREFUL: read the source. Line 543's `await waitForTimeout(wall.waitMs ?? 1800)` is inside `if (consentWall?.accept)` and runs on EVERY request for that profile, before `isVisible` is consulted. So duckduckgo pays 1800ms on EVERY request, not just the first. Assert this as the honest reading: duckduckgo per-request fixed padding = 50-200 + 1800 = 1850-2000ms, plus 900 more when the wall is visible. State this in the test name/comment because it is the single largest per-request fixed cost in the whole driver.
   - tencent-aistudio: 8000-8600ms.
7. **A named honesty assertion**: assert that `src/prompt/driver.ts` does NOT contain any `waitForTimeout(900)` bare literal (the 900 must only ever appear as `wall.settleMs ?? 900`), so a future edit cannot introduce a NEW unconditional 900ms sleep.

## STEP 3 — RUN IT
`cd /home/me/Documents/projects/ui2api && timeout -k 5 300 node --import tsx --test test/driver-send-latency-ledger.test.ts`

It must be GREEN. If an assertion fails because my table above is wrong, FIX THE TEST to match the real source (the source is the truth) and report the discrepancy explicitly in your report.

## HARD RULES
- **Do NOT edit ANY file under `src/`.** Do not edit `package.json` (another lane owns it — it is currently dirty, leave it alone).
- Do NOT create any other test file.
- No real browser, no network, no `data/`, no Chrome. Pure fs reads.
- Every command prefixed `timeout -k 5 300`.
- Run ONLY your file. NEVER `npm run test:unit`.
- NEVER `git add` / commit.

## REPORT BACK (~150 words)
- the command you ran and its pass/fail counts (quote the last lines)
- the duckduckgo per-request number you settled on, and whether it contradicts the framing "the wall is a FIRST-SEND path"
- any of my numbers that were wrong, stated plainly
- the exact assertion titles of the primary gate
