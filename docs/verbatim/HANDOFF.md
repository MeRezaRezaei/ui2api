# HANDOFF — ui2api infinite cycle · fold 2026-09-21 #11 (first-release audit re-verified, verdict GO)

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
- **First-release readiness audit RE-VERIFIED (fold #11) — verdict GO for v1.**
  docs/AUDIT.md rewritten fresh. Live re-runs today: test:unit 418/418; profile
  scan 83 sites with [KNOWN] marks (gemini/kimi/deepseek/chatgpt/tencent);
  profile list kimi+deepseek accounts; GET /accounts?site=kimi ok. G1/G2/G3 from
  the fold-#6 audit are CLOSED (lock truth; machine-checkable verified flag).
  Remaining gaps honest + non-blocking: G4 (chat-completions proof on-file from
  fold #6, not re-run this fold — same code path), G5 (multi-identity per site
  out of v1 scope; designed per verbatim 1495).
- **DAEMON CAUTION (fold #11)**: promptd had DIED after the fold-#10 commit
  (no process, /registry empty). Restarted with CURRENT code — new
  pty_04929198, PID 3130534. ALWAYS check `ps aux | grep 'cli.ts promptd'` +
  `/registry` (verified flags present) per fold; the old daemon serves stale
  registry/http code and silent death is not caught.
- verbatim 1495 storage thread CLOSED (fold #10): ui2apiUserDataDir() + honest
  --assist data-dir resolution + honest "(data vault: <owner>)" print.
- LIVE SWEEP (fold #9): every NEW chat site walled on this box (copilot
  region-gate, perplexity/chatgpt CF+login walls, huggingchat OAuth gate,
  claude CF wall). Per-site blocker table in capabilities/README.md.
- AUDIT G2/G3 closed (fold #8): machine-checkable verified flag live on
  /registry. v1 login UX verified (fold #7). First-release AUDIT (fold #6).
- capability-friction reflection LIVE (fold #5): kimi + deepseek ok:true.
- youtube POSTING surface implemented+dispatched (login-bound honest).
- Disk: freed ~24G earlier (caches); watch in folds.

## NEXT GOAL (verbatim, dynamic):
re-read docs/verbatim.md end-to-end (NO OmniRoute) → derive the next genuine-best
step the box allows. v1 audit is green (GO). Threads now measured:
(a) **end-user onboarding docs**: the login-UX command sequence (profile scan →
    /accounts → xhost --assist → vault) as one coherent README/guide page — a
    pure-writing deliverable, no browser needed, de-risks the v1 handoff;
(b) the verbatim repo-registry thread (2026-09-16 1553/1555: separate the
    per-site maps into the registry repo so core+apps consume the same map) —
    needs gh + a second workspace; strong but heavier;
(c) NEW live chat-site verification remains BLOCKED headless on this box — a
    USER-throw (real attached Chrome via UI2API_ATTACH_PORT or a fresh auth
    capture).