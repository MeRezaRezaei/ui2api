# HANDOFF — ui2api infinite cycle · fold 2026-09-21 #12 (docs/ONBOARDING.md v1 handoff guide)

## THE GOAL (verbatim, forever):
infinite cycle: read verbatim fresh → do the genuinely-best next step this box allows
(honest, never fabricated) → fold durably → commit + re-pin star → repeat forever.

## ⛔ BINDING RULE (user override, 2026-09-21, until explicitly lifted):
**OmniRoute on this host is BROKEN. Do NOT search for, touch, probe, deploy to,
merge into, restart, or otherwise work on /opt/OmniRoute or any OmniRoute
worktree/DB — until the user explicitly says otherwise.** The cycle continues
WITHOUT OmniRoute.

## CURRENT MEASURED REALITY (fresh 2026-09-21, not memory):
- ui2api suite: **418/418** (test:unit) · build clean · `npm test` INTEGRATION OK.
- **docs/ONBOARDING.md WRITTEN (fold #12)** — end-user copy-paste v1 guide:
  prerequisites, profile scan → import/list → capture --assist (xhost) →
  prompt one-shot → promptd → /registry + /v1/chat/completions, honest
  per-site state table, browser/stealth rules, security posture, troubleshooting.
  Every quoted output is real. Crown-jewel live proof quoted verbatim
  (fold #11 daemon): `POST /v1/chat/completions model=gemini` → **"Gemini said
  PONG"** — the OpenAI-compatible surface answering through the real session.
- **First-release audit RE-VERIFIED (fold #11), verdict GO for v1** — G1–G3
  closed, honest G4/G5 non-blocking. DAEMON DEATH CAUGHT + restarted
  (pty_04929198 PID 3130534); always re-check /registry per fold.
- verbatim 1495 storage thread CLOSED (fold #10): ui2apiUserDataDir() + honest
  --assist data-vault-owner print.
- LIVE SWEEP (fold #9): every NEW chat site walled on this box (copilot
  region-gate, perplexity/chatgpt CF+login, huggingchat OAuth, claude CF).
- AUDIT G2/G3 closed (fold #8, machine-checkable verified), v1 login UX (fold
  #7), capability-friction live (fold #5), youtube posting (login-bound).
- Disk: freed ~24G earlier (caches); watch in folds.

## NEXT GOAL (verbatim, dynamic):
re-read docs/verbatim.md end-to-end (NO OmniRoute) → derive the next genuine-best
step. Threads now measured:
(a) **the verbatim repo-registry thread** (2026-09-16 1553/1555: separate the
    per-site maps into the registry repo so the core app + any language share
    one map package) — the biggest architectural thread left; it involves a
    second repo/gh + moving capabilities/ out; requires explicit care;
(b) live chat verification of a site NOT yet verified is BLOCKED headless on
    this box — USER-throw (real attached Chrome via UI2API_ATTACH_PORT or a
    fresh auth capture); e.g. chatgpt now that ONBOARDING pins the vault shape;
(c) pure-writing polish: README.md site status sync with the fold #11/#12
    state (AGENTS.md/README may still carry pre-#8 wording).