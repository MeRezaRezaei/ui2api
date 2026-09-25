# HANDOFF — ui2api infinite cycle · fold 2026-09-21 #16 (JS-function-indexed execution seam)

## THE GOAL (verbatim, forever):
infinite cycle: read verbatim fresh → do the genuinely-best next step this box allows
(honest, never fabricated) → fold durably → commit + re-pin star → repeat forever.

## ⛔ BINDING RULE (user override, 2026-09-21, until explicitly lifted):
**OmniRoute on this host is BROKEN. Do NOT search for, touch, probe, deploy to,
merge into, restart, or otherwise work on /opt/OmniRoute or any OmniRoute
worktree/DB — until the user explicitly says otherwise.** The cycle continues
WITHOUT OmniRoute.

## THE ORCHESTRATOR-IN-FORCE-RULE (user, 2026-09-20/21, stored in verbatim fold #15):
one goal done → do NOT stop → read verbatim → change goal → continue. Infinite.
Goals get REPLACED frequently mid-fold; finish the in-flight fold durably into a
commit before switching onto the new goal's work.

## CURRENT MEASURED REALITY (fresh, not memory):
- **fold #15 (1c7461a, pushed)**: verbatim history REMADE — 24 top-level human
  sessions in opencode.db → 350 user parts → 289 after noise filter → 128 unique,
  all represented; the 33 post-2026-09-20T08:42 directives (infinite-cycle rule,
  "we made os user ui2api", omni-broken fact, registry-not-code-home, full-studio +
  posting, mgmt-report asks) APPENDED to .brain/verbatim.md + per-day file. Suite
  still 418/418. star-2026-09-20 re-pinned.
- **fold #16 (THIS fold, in flight)**: NEW `src/runtime/js-exec.ts` — the
  JS-function-indexed execution seam (verbatim 2026-09-20T10:01 "call the same
  function instead of dealing with mouse and keyboard... after each success action
  refresh the page"). `execJsFunction(getPage, {root,method,params,sampleArgs},
  {args?, reloadAfterSuccess?})` runs window.<root>.<method>(...args) in the live
  page via a self-contained evaluate recipe (PAGE_JS_CALL), returns {ok, value,
  error, networkHits} with in-page fetch/XHR correlation; reload-after-success =
  verbatim rule (never after failure). Wired as `dom.jsCall()` on the shared
  DomPrimitives seam (ChatDriver + generated servers + hub), optional profile
  `jsIndex` + driver `probeJsIndex()` (UI2API_DEBUG logs ok/error honestly; no
  index = silent no-op, UI path stays default). Documented in docs/ENGINE.md
  ("JS-function-indexed execution (the `call` mode)"). Test test/js-exec.test.ts
  (6 hermetic tests, mock page). Suite 424/424, tsc clean, build clean.
  **HONEST NOT-YET**: no LIVE indexed call verified this fold — criterion #2 of
  the seam goal carries an honest note; no fabricated claim.
- ui2api app suite: **424/424** (was 418) · tsc clean · build clean · `npm test` INTEGRATION OK.
- ui2api-registry repo = REAL registry (fold #14, pushed 02cc80a): 32 packages,
  verified contract on all 6 verified sites, validateVerified() refuses bare true,
  validator 32/32 OK. Local clone at /tmp/ui2api-registry (re-clone if /tmp cleared).
- docs/ONBOARDING.md (fold #12) = end-user v1 guide; README/AGENTS synced (fold #13);
  audit GO (fold #11, daemon pty_04929198 PID 3130534, /registry = 32 pkgs).
- verbatim 1495 storage thread CLOSED (fold #10); LIVE SWEEP (fold #9): NEW chat
  sites walled on this box (copilot region-gate, perplexity/chatgpt CF+login,
  huggingchat OAuth, claude CF); youtube posting login-bound (honest, fold #12).

## NEXT GOAL (verbatim, dynamic):
re-read .brain/verbatim.md end-to-end (NO OmniRoute) → derive the next genuine-best
step. Measured threads now:
(a) **live-verify the indexed-call seam on ONE real site** — the honest way:
    attach the user's real Chrome (UI2API_ATTACH_PORT=9222) or use a session-locked
    capture runner to prove a window.<root>.<method> call answers ok:true, then
    ship that site's `jsIndex` in its profile + mark verified in the registry
    (criterion #2 of fold #16's goal — bring it from "honest note" to "verified");
(b) **gradaten rest of the registry thread**: the registry carries the map; the
    CORE app + consumers must consume it as a package so the same map drives
    function calls in any language (verbatim 2026-09-16 22:56 + 2026-09-19 19:00);
(c) doc polish: README/AGENTS/ONBOARDING link the registry repo; registry README
    QuickStart matches reality.