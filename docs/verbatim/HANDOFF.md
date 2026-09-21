# HANDOFF — ui2api infinite cycle · fold 2026-09-21 #8 (machine-checkable verified flag)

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
- ui2api suite: **414/414** (test:unit) · build clean.
- **AUDIT G2/G3 CLOSED — machine-checkable `verified` flag** (fold #8):
  - metadata.json `verified: {since,evidence,via[,scope]}`; registry.ts exposes
    `verified: record|false` on every RegistryPackage; validator + tests enforce
    it (bare `true` refused; truthy requires since+evidence+via; verified⇒active).
  - Marked ONLY real live round-trips: deepseek 2026-09-19, kimi 2026-09-19,
    gemini 2026-09-15 (re-verified fold #6), youtube 2026-09-20 (search only;
    posting login-gated NOT verified), araprat 2026-09-20, tencent-aistudio
    2026-09-19 (chat; headed-only). Everything else `verified:false`.
  - Live on the restarted daemon: GET /registry shows those dates + false for
    claude/poe. **DAEMON WAS STALE** — killed + restarted (new pty_934842ca
    PID 2741326). ALWAYS restart promptd after registry/http code changes.
- v1 login UX verified (fold #7): profile scan real OS Chrome index, /accounts
  identity vault, xhost display-detect FIXED (:10 socket not greeter :0).
- First-release AUDIT done (fold #6, docs/AUDIT.md): verdict GO, gemini e2e live.
- capability-friction reflection LIVE (fold #5): kimi + deepseek ok:true.
- youtube POSTING surface implemented+dispatched (login-bound honest).
- Disk: freed ~24G earlier (caches); watch in folds.

## NEXT GOAL (verbatim, dynamic):
re-read docs/verbatim.md end-to-end (NO OmniRoute) → derive the next genuine-best
step. Threads now measured:
(a) per-site capability completion beyond the live-verified set (chatgpt, claude,
    copilot, hunyuan … each needs a real round-trip to earn `verified`);
(b) the ui2api-user data DIR routing (verbatim 1495: data stored in the ui2api
    user, not the current user) — verify/complete that storage boundary;
(c) login UX: relaxDisplayLock is session-user-gated on unattended boxes —
    document/streamline the end-user onboarding command sequence.