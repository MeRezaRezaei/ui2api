# HANDOFF — ui2api infinite cycle · fold 2026-09-21 #6 (first-release readiness AUDIT)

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
- ui2api suite: **380/380** (test:unit) · build clean · `npm test` INTEGRATION OK.
- **FIRST-RELEASE READINESS AUDIT DONE** (verbatim 1540/1545/475) — fresh report in
  **docs/AUDIT.md**, verdict **GO for v1**, every PASS re-run live today:
  - Gates: build clean, 380/380 unit, integration OK, validate-packages 211,
    capability-dispatch 18.
  - **Gemini e2e (the user's explicit v1 gate) VERIFIED LIVE**: one-shot ChatDriver
    prompt answered **PONG** (10 reads, stable) AND `/v1/chat/completions`
    model=gemini answered **OK** (real, not fabricated). 11 models on /v1/models,
    /registry 32 packages, /capabilities serves kimi+deepseek+gemini.
  - Security red lines re-grepped: ssrf.ts, trust gate, bearer gate, data/ gitignored.
  - **Gaps (none v1-blocking, honest)**: G1 stale lock path — FIXED
    (gemini/session.lock.json path → data/sessions vault, legacyPath kept);
    G2 manifest status under-maintained (future: verified flag in manifest);
    G3 live-proofs not machine-checkable.
- capability-friction reflection LIVE (fold #5): kimi ok:true tier Upgrade models
  [K3,K3 Swarm,K2.8,Instant]; deepseek ok:true abilities DeepThink/Search.
- youtube POSTING surface implemented+dispatched, login-bound honest (real Chrome).
- Disk: root fs freed ~24G earlier today (npm/huggingface/pip caches); watch in folds.

## NEXT GOAL (verbatim, dynamic):
re-read docs/verbatim.md end-to-end (NO OmniRoute) → derive the next genuine-best
step for the ui2api repo itself. Audit left these actionable threads:
(a) login UX — verbatim 1495 "the exact thing i think i need before calling the
    first version of this app done" — xhost/ui2api-user + OS Chrome-profile
    scan/import + per-account vault ALREADY BUILT (commit 0c0999b) but the end-user
    end-to-end (xhost display-share click-through on an unattended box) can be
    verified/documented as the v1 onboarding;
(b) manifest `verified` flag so /registry reflects ground truth (G2);
(c) per-site capability completion beyond the 3 live-verified (kimi/deepseek/gemini).