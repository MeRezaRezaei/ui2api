# HANDOFF — ui2api infinite cycle · fold 2026-09-21 #10 (ui2api-user data-DIR routing + honesty fix)

## THE GOAL (verbatim, forever):
infinite cycle: read verbatim fresh → do the genuinely-best next step this box allows
(honest, never fabricated) → fold durably → commit + re-pin star → repeat forever.

## ⛔ BINDING RULE (user override, 2026-09-21, until explicitly lifted):
**OmniRoute on this host is BROKEN. Do NOT search for, touch, probe, deploy to,
merge into, restart, or otherwise work on /opt/OmniRoute or any OmniRoute
worktree/DB — until the user explicitly says otherwise.** The cycle continues
WITHOUT OmniRoute.

## CURRENT MEASURED REALITY (fresh 2026-09-21, not memory):
- ui2api suite: **418/418** (test:unit) · build clean.
- **verbatim 1495 storage thread CLOSED (fold #10)** — ui2api-user data-DIR
  routing now has a real, honest implementation:
  - `ui2apiUserDataDir()` (`src/runtime/xhost-capture.ts`): returns
    `<ui2apiUserHome>/.local/share/ui2api` when genuinely usable from THIS
    session (process runs AS the ui2api user, OR the user exists AND the dir is
    writable/creatable), else `null`.
  - `ui2api profile capture <url> --assist` resolution order: `--data-dir` >>
    `UI2API_DATA_DIR` >> `ui2apiUserDataDir()` >> current-user `data/`.
  - **HONESTY FIX**: the old `(data stored in ui2api user X)` print was FALSE
    for a different launching user (vault actually lived in the current user's
    dir; on this box /home/ui2api is `drwxr-x--- ui2api` — not writable by
    `me`). Now prints `(data vault: <owner>)` reflecting reality, with an
    honest "ui2api-user dir not writable from this session" note on fallback.
  - +4 unit tests: writable / absent-user / not-writable-fallback /
    running-as-ui2api. 418/418.
- **LIVE SWEEP (fold #9)**: every NEW chat site is walled on this box (copilot
  region-gate, perplexity/chatgpt CF+login walls, huggingchat OAuth gate,
  claude known CF wall). Per-site blocker table in capabilities/README.md. NO
  new `verified` flag earned (none answered). New-chat-site verification needs
  the user's real attached Chrome (UI2API_ATTACH_PORT) or a fresh auth capture.
- AUDIT G2/G3 CLOSED (fold #8): machine-checkable `verified` flag live on
  /registry; daemon restarted after route changes — ALWAYS restart promptd
  (pty_934842ca PID 2741326) when registry/http code changes.
- v1 login UX verified (fold #7): OS Chrome profile scan, /accounts identity
  vault, xhost display-detect fixed (:10 socket).
- First-release AUDIT done (fold #6): verdict GO, gemini e2e live.
- capability-friction reflection LIVE (fold #5): kimi + deepseek ok:true.
- youtube POSTING surface implemented+dispatched (login-bound honest).
- Disk: freed ~24G earlier (caches); watch in folds.

## NEXT GOAL (verbatim, dynamic):
re-read docs/verbatim.md end-to-end (NO OmniRoute) → derive the next genuine-best
step the box allows. Threads now measured:
(a) **first-release readiness code audit** (verbatim 1540/1545) — the strongest
    remaining deliverable the box can fully close; audit the code paths touched
    by folds #7–#10 (xhost-assisted capture, data-dir routing, registry flag),
    verify the `ui2api profile capture --assist` chain end-to-end where this
    box allows, update docs/AUDIT.md verdict;
(b) login UX end-user onboarding docs: the command sequence (profile scan →
    /accounts → xhost --assist → vault) as one coherent README/guide page — a
    pure-writing deliverable that needs no new browser session;
(c) NEW live chat-site verification remains BLOCKED headless on this box —
    needs the user's real attached Chrome; a USER-throw, not an agent-throw.