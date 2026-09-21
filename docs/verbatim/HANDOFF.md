# HANDOFF — ui2api infinite cycle · fold 2026-09-21 #9 (live sweep: all NEW chat sites walled on this box)

## THE GOAL (verbatim, forever):
infinite cycle: read verbatim fresh → do the genuinely-best next step this box allows
(honest, never fabricated) → fold durably → commit + re-pin star → repeat forever.

## ⛔ BINDING RULE (user override, 2026-09-21, until explicitly lifted):
**OmniRoute on this host is BROKEN. Do NOT search for, touch, probe, deploy to,
merge into, restart, or otherwise work on /opt/OmniRoute or any OmniRoute
worktree/DB — until the user explicitly says otherwise.** The cycle continues
WITHOUT OmniRoute.

## CURRENT MEASURED REALITY (fresh 2026-09-21, not memory):
- ui2api suite: **414/414** (test:unit) · build clean.
- **LIVE SWEEP RESULT (fold #9) — honest, nothing fabricated**: the box CANNOT
  live-verify a NEW chat site right now. Measured walls:
  - copilot: **region-gate** "Not available in your region" (`#userInput` gone; only a `textarea` hint).
  - perplexity: **Cloudflare "Just a moment…"** challenge.
  - chatgpt: **empty login wall** — vault has CF-only cookies (_cfuvid/__cf_bm/__cflb); needs real `__Secure-*` auth capture.
  - huggingchat: composer found, but the welcome interstitial's **"Start chatting" CTA → OAuth2 login** (anonymous no longer answers). Profile now dismisses the interstitial (`button:has-text('Start chatting')`).
  - claude: known Cloudflare-wall (assets-proxy only), not re-attempted.
  All recorded as a per-site blocker table in capabilities/README.md
  ("Live one-shot sweep 2026-09-21"). **NO new `verified` flag added — none earned.**
- **AUDIT G2/G3 CLOSED** (fold #8): machine-checkable `verified` on metadata.json +
  RegistryPackage; /registry live shows dates + false. DAEMON RESTARTED after
  route change (pty_934842ca PID 2741326) — restart promptd whenever registry/http
  code changes.
- v1 login UX verified (fold #7): OS Chrome profile scan, /accounts vault, xhost
  display-detect FIXED (:10 socket, not greeter :0).
- First-release AUDIT done (fold #6): verdict GO, gemini e2e live.
- capability-friction reflection LIVE (fold #5): kimi + deepseek ok:true.
- youtube POSTING surface implemented+dispatched (login-bound honest).
- Disk: freed ~24G earlier (caches); watch in folds.

## NEXT GOAL (verbatim, dynamic):
re-read docs/verbatim.md end-to-end (NO OmniRoute) → derive the next genuine-best
step. Fold #9 closed the per-site completion thread for THIS box with an honest
wall-snapshot. Threads now measured:
(a) ui2api-user data DIR routing (verbatim 1495: data stored in the ui2api user,
    not the current user) — verify the /home/ui2api storage boundary end-to-end;
(b) login UX onboarding docs: relaxDisplayLock is session-user-gated — the
    streamline/command-sequence thread for end users;
(c) NEW live chat-site verification is BLOCKED headless on this box — needs the
    user's real attached Chrome (UI2API_ATTACH_PORT) or a fresh auth capture;
    that is a USER-throw, not an agent-throw, when the fold needs it.