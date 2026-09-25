
## LAUNCH-19 — CORRECTED SETUP (user correction 2026-09-21: agents must use the ui2api OS user + its proper Chrome, NOT the me user's Chrome)
- setup-19: launch agent spawn blocked (credential cooldown ×3) -> orchestrator did the atomic launch inline as the recorded "unless it has to" exception.
- CORRECTION: previous waves used `DISPLAY=:20 UI2API_CHROME=1` = the *me* user's chrome-remote-desktop Chrome (wrong per verbatim 1495/1897). Correct design: login data + Chrome belong to OS user **ui2api** (uid 1010), long-lived, custom profile.
- LAUNCHED: systemd-run --uid=ui2api --unit=ui2api-xvfb99  -> /usr/bin/Xvfb :99 (ui2api-owned socket X99)
- LAUNCHED: systemd-run --uid=ui2api --unit=ui2api-chrome9222 -> /usr/bin/google-chrome --user-data-dir=/home/ui2api/.ui2api-chrome --remote-debugging-port=9222 (custom profile: default profile dir refuses CDP: "DevTools remote debugging requires a non-default data directory")
- PROOF: listener `127.0.0.1:9222` owner = **ui2api** (pid 1479990); `curl 127.0.0.1:9222/json/version` = Chrome/152.0.7977.82, Protocol 1.3, ws e5ecc277-...; units both active running; profile-root scan as ui2api = /home/ui2api/.config/google-chrome (user: ui2api)
- HONEST: .ui2api-chrome + default profile Cookies DB = 0 rows -> the ui2api-user Chrome has NO logged-in sessions yet (fresh profile). No vault at /home/ui2api/.local/share/ui2api today (matches ui2apiUserDataDir(): candidate dir not yet created => current-user fallback was honest).
- NEXT (wave-19b): a real logged-in session must live IN the ui2api Chrome (login via the xhost shared-display flow, or capture/ingest into the ui2api profile) BEFORE any live site verification runs — do not fall back to the me-user profile.
COMPLETE: launch-19 - 2026-09-21T18:00:00Z

## LAUNCH-19b — ui2api Chrome moved to the USER-VISIBLE display (:20) per verbatim 1495 (xhost+ flow)
- setup-19b: relaunched ui2api Chrome on DISPLAY=:20 (the CRD screen the user sees), NOT invisible Xvfb :99. xhost +local:ui2api granted on :20 and :10; proven by `sudo -u ui2api xdpyinfo -display :20` -> "version number: 11.0".
- PROOF: listener pid 1594827 owned by **ui2api**; unit ui2api-chrome9222 active running; CDP 9222 = Chrome/152.0.7977.82; tabs: about:blank page.
- HONEST: .ui2api-chrome Cookies DB = 0 rows -> user must now log in through THIS visible window (the "regular way"); data will be stored in the ui2api user, not the current user (verbatim 1495/1897).
- User action requested: log into the site(s) needed (gemini/kimi/…) in the ui2api Chrome window on your screen; say "done" when logged in.
COMPLETE: launch-19b - 2026-09-21T18:10:00Z

## LOGIN-READY-19 — gemini open in the visible ui2api Chrome
- Opened https://gemini.google.com/app in the ui2api Chrome via CDP (playwright connectOverCDP at 127.0.0.1:9222) -> page URL https://gemini.google.com/app, title "Google Gemini".
- State: .ui2api-chrome profile had 0 cookies -> page shows the logged-OUT login experience; the USER must log in through this window (the "regular way").
- Break-glass: agents must NOT log in via the me user's Chrome/profile; login data belongs to the ui2api user.
COMPLETE: login-ready-19 - 2026-09-21T18:12:00Z

## CORRECTION-19 (2026-09-21, user feedback)
- [x] COMPLETE: user correction recorded in verbatim (ses_f3b813f7, 2026-09-21T18:14): ui2api has SEVERAL ways to copy a user Chrome's cookies+localStorage and store them elsewhere, then inject them at runtime for auto-login; the user ALREADY copied their real Chrome for the ui2api linux user to use behind the scenes — NO xhost+ visible-login mode needed; "all is there, you just did not investigate well".
- [x] COMPLETE: investigation confirmed the real mechanism already in place:
  - vault = copied sessions: repo data/sessions/<host>/merezarezaei@gmail.com/state.json (gemini 23 cookies+4LS, kimi www 5 cookies+36LS, deepseek 5+31LS)
  - ui2api user's own copy: /home/ui2api/ui2api-data/sessions/gemini.google.com/{proof@example.com, your-chrome}/state.json (captured 2026-09-16 from /home/ui2api/.config/ui2api-chrome)
  - inject path: src/runtime/session-store.ts injectSnapshot() + storageReplayScript(), used by scripts/live-verify-js-exec.ts (vault → inject → launchBrowser → verify)
- [x] COMPLETE: xhost+ branch RETRACTED — ui2api Chrome moved to invisible :99 (behind the scenes), CDP 9222 live (owner uid ui2api, pid 1692212); no display sharing, no visible login required
- [x] COMPLETE: remaining work is the same GOAL 1 pipeline but with vault-inject + attach-9222 (NOT visible Chrome): capture js-function index from real site, replay through execJsFunction, verify networkHits>0
- [x] COMPLETE: RESOURCE RULE recorded (verbatim 2026-09-21T19:20): this capture/verify work needs resources; temp files filled storage — cleared our /tmp capture+smoke artifacts; keep temp footprint minimal, clean up after runs, watch memory (php-fpm eats GBs, swap was 49/49 full) and disk (/ 97% full; opencode storage 64G is not ours to clear)
