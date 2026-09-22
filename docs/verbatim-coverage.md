# Verbatim coverage ledger — ui2api

Maintained by the main agent per the `verbatim-goal-anchoring` skill. The
goal of the system lives in `docs/verbatim.md` (and per-day files under
`docs/verbatim/`). This ledger tracks which verbatim chunks have been
implemented, which remain, and why. Updated at every wave fan-in, before
compaction, and at every session/resume.

Sources (rebuilt 2026-09-21, fold #15): opencode.db session store — 24 top-level human sessions with directory=/home/me/Documents/projects/ui2api (codeg.db has NO ui2api sessions; verified via folder_link target_path, 0 rows). 350 user text parts extracted → 289 after machine-noise filter (subagent-stop / pty_exited / goal-swap echoes / budget blocks dropped) → 128 unique messages. All 128 are now represented across docs/verbatim.md + per-day files; the 33 post-2026-09-20T08:42 entries were appended in fold #15.

Current state (verified 2026-09-22, fold #19 / GOAL 12): `docs/verbatim.md` = **1983 lines**; the tail (:1950-1982) holds the five 2026-09-21/22 blocks — seven chunks (omni-route-broken :1952, copy-chrome login directive :1957, temp hygiene :1960, copy+ingest-only-login :1965, final DONE gate :1970, full map :1978, full-power/429 upstream directive :1982 — GOAL 13 era: the 429 rate limits observed on subagent dispatch are UPSTREAM provider problems, not ours; always proceed at full power). All seven are tracked in the chunk table below; goals (8-11) shipped against the first six. Goals index now carries 12 goals + GOAL 13 in flight.

## Chunk table

| Chunk (day + theme) | Status | Ruling |
|---|---|---|
| 2026-08-29 origins: npm global install (`npm i -g ui2api`), be-first-with-the-idea, MIT package, OmniRoute base-work credit, "no one must know my trick in omni route before making things public" | done | Published-ready pipeline exists (registry + npm packaging); publish gated on v1 end-to-end per user: "before publishing make sure we are in version one ... at least make sure it will work for gemini" |
| 2026-08-29 community model: plugin/registry format so people can contribute site maps, "should i make a new repo that only lands the results of ai mappings?" | done | `ui2api-registry` repo exists (v2 sync `26f3200`); plugin/hub flow exists; submission + validation in tests |
| 2026-08-29 responsibility stance: "we make knife people can do crimes with it or do surgery", user must use at own risk, TOS flag | done | Registry disclaimer + `docs/STEALTH.md` posture doc |
| 2026-08-29 real architecture demand: "api call to call gemini web mapped as api ... a layer that makes contracts and interfaces that lets the buttons and abilities of gemini web be callable using api mcp or any thing like this" | done | Capability runners `/capability/<site>` + MCP/ACP generation; action-map layer |
| 2026-09-01 wigolo evaluation: determine if wigolo solves the browser side | done | Evaluated; wigolo not adopted (repo's own browser seam `launchBrowser()` + capture instead) |
| 2026-09-02 core design: official Chrome WITH user data = zero bot fingerprint; log in before letting app use it as api/mcp/acp | done | `launchBrowser()` seam, real Chrome/profile attach (`UI2API_CHROME`, `UI2API_ATTACH_PORT`), snapshot-injected sessions |
| 2026-09-02 "no headless ... attach like chrome driver", "chrome should not send automation flag", daemon brand-new process | done | Headed mode + attach-over-CDP + daemon (`promptd` pool); stealth posture in `docs/STEALTH.md` |
| 2026-09-02 js-level predefined abilities: paste event to inject, enter event to send, event bus chunks streamed to the ai call | **in-progress/partial** | ChatDriver reads streamed answer until it stops growing; paste-event injection exists. (Mostly done; see `docs/ENGINE.md`) |
| 2026-09-02 google search + google ai mode + gemini usable in app | partial (gemini done; google AI Mode **BLOCKED**) | gemini live-verified (vault-driven; do not re-capture). `google-ai-search` remains BLOCKED — Google auth cookies are portal-v20 app-bound, not portable cross-user; needs the user signing into www.google.com in a capturable browser + re-capture (GOAL 4) |
| 2026-09-13 Maxun comparison: keep own project, we have maps for sites it lacks | done | Decision recorded; capability inventories per site |
| 2026-09-13 MVP: "something that just works by its own", multiplication proof seal | done | `7520a3c` seals the multiplication test; live round-trips for gemini/deepseek/kimi/tencent-aistudio |
| 2026-09-13 standby page pool for parallel requests, daemon | done | `promptd` browser pool (`UI2API_POOL_MIN`), warm/idle/busy pages |
| 2026-09-13 "always ok to relaunch my chrome" | done | Chrome/cdp handling refined; attach over 9222 |
| 2026-09-14 profile ingester: scan Chrome DBs + cookies, full profile ingest | done | `f6ecb44` offline profile ingester; `13c63d9` portable snapshot (cookies+localStorage+IndexedDB) |
| 2026-09-15 milestone "that was astonishing now we can say we reached it" — first verified round-trip | done | gemini live-verified; promptd daemon serving |
| 2026-09-15 capability expansion: "extract and enhance the abilities and fill the repo capabilities with all they can do ... read each site js functions", google ai search mode + gemini, then kimi and hy3 | done (pending kimi/hy3 full) | 14+ packages; kimi + deepseek full surfaces verified; tencent-aistudio remains DOM-unverified for several capabilities (see `capabilities/README.md`) |
| 2026-09-16 v1 login gate (THE large verbatim): xhost+ display-share login storing data in ui2api user; OS-wide chrome profile scan (localStorage+cookie per domain) with checkbox import; multiple accounts per site keyed by identity/email; allow aggregation; cross-site data orchestration later | **done / later deferred** | v1-login implemented (`0c0999b`: xhost capture, OS scan, identity-keyed vault, `/accounts`). Aggregation + cross-site orchestration = deferred by choice ("for future development not now") |
| 2026-09-16 capability reflection: per-account site characteristics (gemini pro vs free, restrictions, model selection) | done | `79eda48` capability reflection (observe/store/watch/report entitlements) |
| 2026-09-16 code audit for first release | done | `fc0adcf` release-readiness audit |
| 2026-09-16 registry separation: core app not dealing with chrome/playwright; per-site map package shared by core and any language (e.g. laravel) so an api call is a function call everywhere | done (format) / **ruled open-ended** | Registry v2 + validator synced (`26f3200`). The named target SHIPPED: `ui2api langgen --lang php` emits Laravel-compatible Composer map packages (`src/generator/lang-php.ts`, `80c14d7`). No second concrete language was ever named — open-ended, not an active next pointer |
| 2026-09-17/18/19 add tencent-aistudio, kimi, deepseek: ingest localStorage+cookie, write registry packages, extract FULL functionality via DOM analysis, end-to-end verified with real prompts | done | deepseek + kimi live-verified end-to-end (`628b965`, `9342d6b`); tencent chat verified headed/real-Chrome only; remaining tencent capabilities DOM-unverified |
| 2026-09-19 OmniRoute: add ui2api providers on top of cookie providers; represent abilities (search/embed/files/vision) end to end; zero cookie-expiration risk; gain over cookie-web providers; test in git worktree (OmniRoute is live) | done | ui2api side: `/registry` contract + `/v1` OpenAI surface (ui2api `a923004`); OmniRoute worktree `fff5403fc` registry-driven provider + executor + MCP tools + sync route; live E2E: executor chat EXECUTOR_OK, MCP tool TOOL_OK (11 chunks), `deepseek_list_conversations` real data, sync 3 providers + 20 tools; dashboard dev server on :3000 with test data dir |
| 2026-09-19/20 OmniRoute correction: "ui2api to be separated from omni route as its my lib but works with registries so the registries have the info to let it make models and tools ... in omni route" | done | No ui2api source merged into OmniRoute: worktree side is a generic consumer (registrySync reads daemon `/registry`, materializes one provider per ACTIVE package `ui2api-<id>` + one MCP tool per capability `ui2api_<site>_<capability>`); executor/catalog/validation resolve the `ui2api-` namespace generically with no hardcoded site list; verified in worktree (`fff5403fc`), live E2E above |
| 2026-09-20 verbatim rebuild: "find out all my past verbatim in this repo and chats ... so the verbatim history remakes" | done | This ledger + `docs/verbatim.md` + per-day files |
| 2026-09-21 omni-route-broken: "omni route of my host is broken and until the next time i tell you you shuld continue without it and store this fact in verbatim so you dont search for omni again" (:1952) | done (directive recorded) | Recorded verbatim.md:1952 — OmniRoute host work stays PAUSED by user directive until the user reopens it; no OmniRoute search/fix is an active constraint |
| 2026-09-21 copy-chrome login directive: ui2api has several ways to copy cookies+localStorage and inject them later for auto-login; real Chrome copied so ui2api's separate Linux user works "behind the scene" without xhost+ mode (:1957) | done | GOAL 9 `profile add-all --known|--interactive` (577dd85/dc12750) turns ALL OS Chrome-profile site sessions into vault accounts in one command (read-back verified, zero temp residue); GOAL 11 youtube CAPABILITIES.md documents the copy+ingest seam with honest app-bound limits |
| 2026-09-21 temp hygiene: "be careful about resources your temp files filled the storage clear them and store this to verbatim ... you cant use them full" (:1960) | done | GOAL 9 criterion 3: `copyCookiesForReading` self-cleans on throw, `withCopyCookiesForReading` finally-removes `u2a-scan-read-`, `importSiteSnapshot` sweeps `u2a-ingest-`/`u2a-ls-` markers; `test/profile-add-all.test.ts` asserts ZERO tmpdir residue; live `add-all --known` left 0 dirs in /tmp |
| 2026-09-22 copy+ingest is THE login system: "use the copy of my official chrome to access the loged in acocunts using the local sotrage and cooekie rebuild" (:1965) | done (with measured limits) | Seam in place (GOAL 9 `add-all`/copy+ingest). Measured honest limit: portal-v20 Google auth cookies are not portable cross-user (chatgpt.com decrypt-limited; google-ai-search BLOCKED, GOAL 4). tencent-aistudio VERIFIED through the refreshed copy-Chrome profile (`.tencent.ai` hunyuan_token/user/source) |
| 2026-09-22 final DONE gate: "if all sites work including aparat youtube the three ai kimi tendcent hy3 deepseek and gemini google search we are done ... double check and code audoit them ... store this as your next verbatim" (:1970 — and the :1973 intent-mapped reading) | done (audit complete) | GOAL 6 fold #17f per-site verdict: gemini / deepseek / kimi vault-driven VERIFIED; tencent-aistudio VERIFIED headed (.tencent.ai session); youtube_search VERIFIED (transcript login-gated, posting login-bound — attached real Chrome only); aparat 3/3 VERIFIED (6 posting caps honest login-gated); hy3 / yuanbao never signed in anywhere on the box — honest fail, the Tencent AI surface meant is aistudio (VERIFIED); google-ai-search BLOCKED (portal v20 external sign-in). "Store this as your next verbatim" is self-satisfied — the :1970 text already lives in verbatim.md as this row's source. Audit fixes shipped: capability-dispatch suite now 12 runners (was 10), araprat manifest↔dispatch in-sync, suite 430/430 |
| 2026-09-22 full map: "make sure things will work smooth we need them all working full map of functions to api to ui" (:1978) | done | GOAL 7 fold #18: `docs/function-api-ui-map.md` (32 packages / 155 capability functions, three-layer) + `test/function-api-ui-closure.test.ts` mechanical 3-layer closure (no manifest cap reaches the unknown-capability dead branch; 20 gated runners settle honest loginGated); suite 561 → 577 (with GOAL 8/9). Daemon wire-measured: /registry 32 packages / 155 tools, `araprat_trending` ok:true, /v1/models 11 profiles |

## Deferred / open (with reasoning)

- Cross-site data orchestration / aggregation across accounts — user:
  "for future development not now ... the ability to use cross site data".
- npm publishing — PARTIAL (GOAL 5, fold #17e): the clean-install gate PASSED
  (tarball 448 files / 674.7kB, fresh `npm install` boots + live gemini
  round-trip) but `npm publish` → E403 two-factor; needs the user's TOTP
  (`npm publish --otp=…`) or a granular token with bypass-2fa. Package still
  E404 on the registry.
- `google-ai-search` — BLOCKED (GOAL 4): AI Mode answers are signed-in-only and
  the portal-v20 app-bound cookies (Chrome 152) are not portable cross-user;
  unblock = the user signs into www.google.com in a capturable browser, then
  `profile add-all --known` (or per-host capture/import) + live re-verify.
  Status stays honestly not-verified; index checkbox `[ ]`.
- hy3 / yuanbao.tencent.com — dead-end until the user signs in there (no
  session exists anywhere on this box; honest fail). The Tencent AI surface
  meant is aistudio.tencent.ai (VERIFIED).
- OmniRoute host work — user-deferred (:1952 "continue without it"); not an
  active constraint; resume only if the user reopens it.
- tencent-aistudio remaining DOM-unverified capabilities — need headed
  real-Chrome live round-trips per capability; never claim verified without
  one (convention).

## Next round

The REAL open items (fold #17-19 statuses — external / administrative, none
blocked on core code):

- GOAL 4 — `google-ai-search` **BLOCKED**: needs the user to sign into
  www.google.com in a capturable browser, then `profile add-all --known` +
  live re-verify. Index checkbox `[ ]`.
- GOAL 5 — npm publish **PARTIAL**: clean-install gate passed; `npm publish`
  returns E403 2FA — needs the user's TOTP (`--otp=…`) or a granular token
  with bypass-2fa. Index checkbox `[ ]`.
- GOAL 6 — DONE-v1 audit gate: STATUS done (fold #17f matrix — 7/8 sites live
  or honest-gated; hy3 never-signed-in, google-ai-search blocked) but its index
  checkbox was left `[ ]` — the audit itself is complete; the open checkbox is
  an honest record, not pending work.

The 2026-09-16 per-language pointer was **ruled open-ended** and is not "next":
the named target shipped (`ui2api langgen --lang php`, Laravel-compatible
Composer map packages, `src/generator/lang-php.ts`, `80c14d7`); no second
concrete language was ever named. OmniRoute work is user-deferred (:1952
"continue without it") — no OmniRoute chunk is an open product item. Standing
instruction unchanged: when a goal is done, read the next verbatim chunk, swap
the goal, and continue rather than stop.| 2026-09-22 full-power directive: "the 429 is resolved just do full power. in fact store to verbatim to know the 429 is upstream problem not yours you must always do full power" (:1982) | done (recorded) | 429 rate limits on subagent dispatch are UPSTREAM provider limits — never treat as our fault or throttling; retry promptly at full power. Recorded verbatim.md:1982 |
