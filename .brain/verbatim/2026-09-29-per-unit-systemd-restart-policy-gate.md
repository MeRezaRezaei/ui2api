You are an L2 agent. Repo: /home/me/Documents/projects/ui2api. You own EXACTLY ONE file: `test/prod-supervision-truth.test.ts`. Do not touch any other file. You may not spawn further subagents.

## Why
This file FAILS 1 of its 22 tests. The failure is a REAL DESIGN CONFLICT, not a stale path, and the design decision has ALREADY been made for you (below). You implement it; you do not re-litigate it.

## The conflict
- `test/prod-supervision-truth.test.ts:118` loops over all three units and demands `Restart=always` (uncommented).
- `scripts/ops/units/ui2api-chrome.service:37` is `Restart=on-failure`, and its own comment at `:34-36` argues this is REQUIRED so a deliberate `ui2api chrome stop` is not resurrected by systemd.

## The decision, and WHY the TEST is the wrong side (already reasoned; implement it)

The TEST is the genuinely wrong side, for a concrete measured reason:

`ui2api chrome stop` is NOT `systemctl stop`. Read `src/runtime/chrome-daemon.ts` around the `stopChromeDaemon` function — it does a direct `process.kill(state.pid, "SIGTERM")` (around line 369). systemd's rule that an operator-initiated stop is never restarted applies to `systemctl stop`, NOT to an external SIGTERM. So with `Restart=always`, a direct SIGTERM death IS a restart-triggering exit and systemd WILL bring the browser back a second later — silently undoing a documented operator command. `AGENTS.md` and `docs/CHROME_POINT_OF_USE.md` both ship `ui2api chrome stop` as a first-class command.

Meanwhile the TEST's own stated reason ("a crash-looping or OOM-killed service would stay down forever") is ALREADY satisfied by `on-failure`: systemd restarts on non-zero exit, on signal (SIGSEGV/SIGKILL/OOM), on timeout and on watchdog. `on-failure` differs from `always` in exactly one way — it does not restart after a CLEAN exit — and the clean exit here is the case the operator asked for. So `always` buys no crash-loop self-healing that `on-failure` does not already give, and it costs a documented operator workflow.

=> The blanket `Restart=always` pin was pinning an aspiration (uniform, maximally-restarting) rather than the contract (self-healing, plus `chrome stop` must stick). The honest direction is to fix the GATE to encode the real per-unit contract.

## Your bounds
- WRITE ONLY `test/prod-supervision-truth.test.ts`.
- READ anything.
- Never edit `scripts/ops/units/**`, `scripts/**`, `src/**`, `docs/**`, or any other test file.
- No git add / commit / checkout.

## Required change — make the gate STRONGER, not looser

Replace the uniform `Restart=always` loop at `:118` with a PER-UNIT expected-policy table, e.g.:

- `ui2api-xvfb`  -> `always`     (the display must come back; nothing operator-driven stops it)
- `ui2api-api`   -> `always`     (the HTTP surface other programs call must self-heal)
- `ui2api-chrome`-> `on-failure` (self-heals a crash/OOM/signal, but MUST NOT resurrect a deliberate `chrome stop`)

Requirements on the new gate:
1. Assert the exact expected value per unit, keeping the existing `directive(uncommented(readUnit(name)), "Restart")` machinery (it is already correct and `readUnit` already throws on a missing file — keep that).
2. Add an EXPLICIT positive assertion that `ui2api-chrome.service` is NOT `always`, and that it IS `on-failure`, with the reason in the message. This is a real contract in its own right, not an absence.
3. The message on a chrome-unit failure must explain the `chrome stop` reasoning and cite that the stop is a direct SIGTERM, so a future reader can check the premise rather than just trusting the pin.
4. Keep `RestartSec` being pinned for the api unit, and keep the `on-failure` unit's `RestartSec` positive too if the file has room — but do not add new unrelated pins.

## Anti-vacuity (a hard deliverable, and it is what makes this honest)
The existing anti-vacuity block (around `:357-406`) proves the Restart gate rejects `on-failure`, `no`, absent, and commented-out — but it only mutates `ui2api-api`. You must EXTEND it so the NEW per-unit gate is proven load-bearing in BOTH directions:
- For `ui2api-api` (expect `always`): the existing rejections of `on-failure` / `no` / absent / commented-out stay and still hold.
- For `ui2api-chrome` (expect `on-failure`): add a mutation proving the gate REJECTS `Restart=always` (the resurrection hazard) AND rejects an ABSENT `Restart=` (which is systemd's default `no` — no self-healing at all). Assert the mutation actually applied (a no-op mutation proves nothing) before asserting the rejection — follow the existing `assert.notEqual` / "mutation setup failed" idiom already in the file.
- Add a POSITIVE CONTROL for chrome: the real shipped unit passes the same predicate the mutation fails, so the gate is not simply always-red.

This is the difference between fixing a gate honestly and laundering a red into a green: after your change, a future edit that flips chrome to `always` must FAIL LOUDLY, loudly naming the `chrome stop` reason.

## Also required: a disclosure
Add a short, honest comment at the point of the per-unit table recording: (a) that this pin used to demand `always` for all three, (b) that the chrome exemption is deliberate and why, (c) that this file is editing a GATE to match the unit, and that the reasoning for that being the correct direction is the direct-SIGTERM `chrome stop` measured above — so the next reader can re-check the premise instead of assuming the pin is arbitrary. Also add a note that the units are NOT parameterized by `$CHROME_USER`/`$XVFB_DISPLAY` anymore (they hardcode `ui2api`/`:99`) after the single-source refactor into `scripts/ops/units/`.

## Constraints
- Preserve every other test in the file that currently passes, including the deploy-lane, health, and the existing anti-vacuity tests. Do not weaken or delete any to get green. If an existing anti-vacuity test's expectations now conflict with the new per-unit table, ADAPT it and say so explicitly in your report — do not quietly drop it.
- node:test, TypeScript, 2-space indent, double quotes, semicolons — match the file. Its header is a long prose block; keep that voice.

## Verification you MUST run (each with a real timeout, from the repo root)
1. `timeout -k 5 300 npx tsx --test test/prod-supervision-truth.test.ts` — must report 0 failures. Paste the `# tests` / `# pass` / `# fail` lines.
2. `timeout -k 5 180 npx tsc --noEmit` — report result.
3. **Mutation proof (a deliverable):** show that with a mutated unit the new gate goes red. Do it in a /tmp throwaway (NOT inside the repo) so you never modify the real unit file: copy `test/prod-supervision-truth.test.ts` to /tmp along with a fake `scripts/ops/units/ui2api-chrome.service` whose `Restart=` is `always`, and show the test failing against it. If that proves impractical because the test resolves paths from `import.meta.url`, instead demonstrate the mutations in-process by calling the same `directive`/`uncommented` helpers with the mutated strings and showing the assertion rejects — and say plainly which of the two proofs you actually ran. Do not leave any scratch file inside the repo.

## Report back
- Exact commands run + their `# tests`/`# pass`/`# fail` output, and the tsc result.
- The final per-unit policy table you implemented.
- One line per test you changed or added, and WHY.
- The mutation proof output, verbatim, and which proof style you actually ran.
- Any existing test you had to adapt, and exactly how.
- Anything you found wrong OUTSIDE your file (with file:line) that you did not fix.
- Anything you could not verify. Do not claim anything you did not run.
