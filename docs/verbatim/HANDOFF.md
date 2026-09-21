# HANDOFF — ui2api infinite cycle · fold 2026-09-21 #5 (capability-reflection LIVE)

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
- ui2api suite: **380/380** (test:unit, +2 new ability-toggle tests) · build clean.
- **CAPABILITY-FRICTION REFLECTION NOW LIVE** (verbatim 2026-09-16 solved):
  - NEW probe dimension `abilityToggles` in src/runtime/capability-probe.ts —
    toggle-driven abilities (id/selector/label/selectedClass → on/off/present),
    drives ok:true even when tier/models unnoticeable. buildReport honors it.
  - kimi + deepseek profile `capability` blocks added (profile.ts), selectors
    tuned from live-DOM via vault-replayed browsers (not guesses); re-tunable by
    JSON override.
  - LIVE re-probe (real, not fabricated): **kimi ok:true** — tier 'Upgrade'
    (button.membership-upgrade), models [K3, K3 Swarm, K2.8, Instant(selected)]
    (model-select-trigger → button.model-item), restriction upgrade.
    **deepseek ok:true** — tier unknown/honest (no badge), abilities
    [reasoner DeepThink off, web_search Search on] (ds-toggle-button +
    ds-toggle-button--selected), restrictions [] after FIXING a FALSE POSITIVE:
    bare 'rate limit' matched a sidebar conversation title ('Fix GitHub Rate
    Limit...') → markers tightened to full banner phrases.
  - HTTP /capabilities?site=&account= verified serving kimi + deepseek fingerprints.
- youtube POSTING surface IMPLEMENTED + DISPATCHED (comment/like/subscribe/upload/
  playlist_add), login-bound measured honestly (Google cookies browser-bound —
  real Chrome attach required). NEVER fabricated a post.
- Disk emergency handled mid-fold: root fs 100% → freed ~24G (npm _cacache +
  huggingface/pip caches); df now ~2G free. Watch disk in later folds.

## NEXT GOAL (verbatim, dynamic):
re-read docs/verbatim.md end-to-end (NO OmniRoute) → derive the next genuine-best
step for the ui2api repo itself. Strong candidates surfaced in goal-set:
(a) login UX simplification — verbatim 1495 "the exact thing i think i need
    before calling the first version of this app done" (xhost/ui2api-user
    profile scanning + per-account storage),
(b) first-release readiness code audit — verbatim 1540/1545,
(c) per-site capability completion (more sites beyond kimi/deepseek/gemini).
Choose what the box can genuinely deliver and VERIFY end-to-end.