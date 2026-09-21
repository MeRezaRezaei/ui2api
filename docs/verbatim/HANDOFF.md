# HANDOFF — ui2api infinite cycle · fold 2026-09-21 #7 (v1 login UX verified + xhost fix)

## THE GOAL (verbatim, forever):
infinite cycle: read verbatim fresh → do the genuinely-best next step this box allows
(honest, never fabricated) → fold durably → commit + re-pin star → repeat forever.

## ⛔ BINDING RULE (user override, 2026-09-21, until explicitly lifted):
**OmniRoute on this host is BROKEN. Do NOT search for, touch, probe, deploy to,
merge into, restart, or otherwise work on /opt/OmniRoute or any OmniRoute
worktree/DB — until the user explicitly says otherwise.** The prior fold's
integration branch (feat/ui2api-providers) is pushed to the fork and VERIFIED
but activation is deferred indefinitely. The cycle continues WITHOUT OmniRoute.

## CURRENT MEASURED REALITY (fresh 2026-09-21, not memory):
- ui2api suite: **381/381** (test:unit) · build clean.
- **V1 LOGIN UX VERIFIED END-TO-END** (verbatim 1495 "the exact thing i think i
  need before calling the first version of this app done"):
  1. `profile scan` live → real OS Chrome root
     (/home/me/.config/google-chrome) + 39-site cookie index (gemini/kimi/
     deepseek/tencent [KNOWN]).
  2. Identity-keyed vault + `GET /accounts?site=` serve all accounts
     (merezarezaei@gmail.com under kimi/gemini/deepseek/tencent-aistudio,
     source import); `profile list <host>` works.
  3. xhost boundary: detectDisplayInfo finds the box's display; `ui2api`
     system user EXISTS (home /home/ui2api).
  4. **BUG FOUND + FIXED**: detectDisplayInfo blind ':0' fallback was the
     COSMIC-GREETER display on this box; real session = X10/X20. Now scans
     /tmp/.X11-unix/ for the socket owned by current euid (':0' last-resort).
     Live re-probe → {"display":":10","source":"socket"}. +1 unit test.
  5. Honest boundary: xhost/relaxDisplayLock needs the interactive session
     user (xhost: unable to open display :0 for a non-session shell) —
     documented, NOT faked.
- First-release readiness AUDIT done (fold #6): docs/AUDIT.md, verdict GO,
  gemini e2e verified live (PONG one-shot + /v1/chat/completions OK).
- capability-friction reflection LIVE (fold #5): kimi + deepseek ok:true.
- youtube POSTING surface implemented+dispatched (login-bound honest).
- Disk: freed ~24G earlier (caches); watch in folds.

## NEXT GOAL (verbatim, dynamic):
re-read docs/verbatim.md end-to-end (NO OmniRoute) → derive the next genuine-best
step for the ui2api repo itself. Threads now measured:
(a) manifest `verified` flag so /registry reflects ground truth and proofs are
    machine-checkable (audit G2/G3);
(b) per-site capability completion beyond kimi/deepseek/gemini (youtube,
    tencent-aistudio, chatgpt, claude … live-roundtrip candidates);
(c) xhost DISPLAY-detect fix surfaced a testable UX thread: a small
    detectDisplayInfo unit exposing the socket scan (already done) — next could
    be the ui2api-user data DIR routing verification (storage under
    /home/ui2api vs current user, verbatim's 'stored in the ui2api user not the
    current user').