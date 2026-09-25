# Verbatim coverage ledger — ui2api

Maintained by the main agent per the `verbatim-goal-anchoring` skill. The
goal of the system lives in `.brain/verbatim.md` (and per-day files under
`.brain/verbatim/`). This ledger tracks which verbatim chunks have been
implemented, which remain, and why. Updated at every wave fan-in, before
compaction, and at every session/resume.

LOCATION NOTE (fold #31 / GOAL 70 + GOAL 71 + GOAL 72 + GOAL 73 + GOAL 74 + GOAL 75 + GOAL 76 + GOAL 77 + GOAL 78 + GOAL 79 + GOAL 80 + GOAL 81 + GOAL 82 + GOAL 83 + GOAL 85 + GOAL 86, 2026-09-25): the whole verbatim corpus was
RELOCATED from `docs/verbatim*` to `.brain/verbatim*` per user directive
("make sure the verbatims are done their new home is .brain") — `.brain/verbatim.md`,
`.brain/verbatim/` (per-day files + ledger + state), `.brain/verbatim-goals.md`,
`.brain/verbatim-coverage.md` (this file), `.brain/verbatim-report.md`. Every
repo reference was updated (`git grep 'docs/verbatim'` = 0) AND BOTH installed
skill locations were remapped: GOAL 71 at `~/.config/opencode/skills/` and
GOAL 72 at `~/.agents/skills/` (the runtime's own loaded catalog — the two now
diff-identical) — `docs/verbatim` → `.brain/verbatim`
in verbatim-goal-anchoring / multi-parallel-* / brief-management-report /
management-control-cycle + brain's 5 operational fixed-point lines (:52/:70/:75/:83/:147);
only the legacy-DESCRIPTION lines — brain:107, brain-migrate's docs/project_brain —
stay intact). GOAL 73 (2026-09-25) then restored the Index to FULL coverage: the
Index now rows EVERY user block (194 rows, one per non-machine block — the 48
pre-existing rows preserved byte-for-byte, 146 new rows from the blocks' own first
words; machine-noise blocks — pty_exited / SUBAGENT-STOP / goal-plugin echoes —
excluded per fold #15, header restated honestly). GOAL 74 (2026-09-25) then made
the completeness check STANDING + COMMITTED: `scripts/verify-verbatim-index.mjs`
re-measures the corpus from disk on every run (P1 block→row global+per-date
equality, P2 row→marker existence, P3 row one-line is its block's own words via
ordered token containment — tolerant of spelling fixes and hand-curated
later-in-block one-lines, allow-list named per row, P4 chronological order, P5
`--goals` T-stamped verbatim citations resolve) and now runs green at every flip:
247 dated markers → 52 machine-noise blocks → 195 user blocks = 195 index rows.
GOAL 75 (2026-09-25) then WIRED the check into the cycle: `npm run check:verbatim`
(+ `--goals` via `check:verbatim:goals`) is now part of the documented
"Verification before claiming done" gate chain in AGENTS.md — a fresh session
running the standard gates exercises P1..P5 on every flip, so the completeness
verdict is mechanical again, not prose.
GOAL 76 (2026-09-25, fold #27 → #28) then REFRESHED the management report
(`.brain/verbatim-report.md`, which had been stale since fold #19 — false "stop
condition met", "14 goals", "577/577", "GOAL 5 PARTIAL/E403") to measured current
reality: verdict "stop condition NOT met (empty-pass counter 0/3)", 77 goals /
74 [x] / 3 open, suite 810, `ui2api@0.2.0` live, per-site matrix from the
fold-#17f live-verified facts. GOAL 77 (2026-09-25) then corrected AGENTS.md's
standing gate bullet — `test/capability-dispatch.test.ts` (18/18) → (28/28),
`test/validate-packages.test.ts` (211/211) → (298/298) (re-measured via the
suite's own runner) + the standing full-suite figure **810 tests / 44 suites**
(809 pass + 1 env skip) with the dated fold logs marked as history.
The repo is PRIVATE
(gh repo view isPrivate=true) so `.brain/` stays git-tracked per the brain
privacy gate. NEVER move the corpus back to docs/.

Sources (rebuilt 2026-09-21, fold #15): opencode.db session store — 24 top-level human sessions with directory=/home/me/Documents/projects/ui2api (codeg.db has NO ui2api sessions; verified via folder_link target_path, 0 rows). 350 user text parts extracted → 289 after machine-noise filter (subagent-stop / pty_exited / goal-swap echoes / budget blocks dropped) → 128 unique messages. All 128 are now represented across .brain/verbatim.md + per-day files; the 33 post-2026-09-20T08:42 entries were appended in fold #15.

Current state (verified 2026-09-25, fold #31 / GOAL 86): `.brain/verbatim.md` = **2217 lines** (measured `wc -l` 2026-09-25; the Index gained the 2026-09-25T14:59 arrival row). The **Index is COMPLETE and its completeness is now a STANDING, COMMITTED, MECHANICAL, WIRED check** — `scripts/verify-verbatim-index.mjs` runs green via the documented gate chain (`npm run check:verbatim` + `check:verbatim:goals`, AGENTS.md "Verification before claiming done") AND is now SPAWNED by the unit suite (GOAL 78, 2026-09-25: `test/verbatim-index.test.ts` drives the real verifier binary — positive P1..P5 runs + a scrub-fixture NEGATIVE pin proving it fails loud on an unindexed block) and runs as CI steps in `.github/workflows/ci.yml` (2 steps after build): **247 dated block markers, 52 machine-noise blocks excluded on the archive's own fold-#15 filter, 195 user blocks each with its row** (`date · who · one line`, chronological; P1 global + per-date equality, P2 every row's timestamp is a real marker, P3 every one-line is its block's OWN words — ordered token containment over the full block, tolerant of the arrival protocol's spelling fixes [01:00] and the hand-curated 15:20 [ERROR] row, the 3 hand-compressed + 2 intent-mapped one-lines allow-listed named per row, P4 zero order violations; P5 `--goals`: the 2 T-stamped verbatim citations resolve). The archive BODY is byte-identical to pre-fold #25 (diff below `## 2026-08-29` = zero). Goals index now carries **85 goals** (GOALs 1-86 — 82 `[x]`, GOAL 4 BLOCKED, GOAL 6 umbrella, GOAL 22 OPEN PARKED) — **zero goals in flight** (GOALs 76-80 flipped 2026-09-25: the management report refreshed to measured reality [77 goals / 74 [x] / 3 open, suite 810, ui2api@0.2.0 live, stop condition NOT met — counter 0/3]; AGENTS.md's standing gate-bullet counts corrected to the measured 28/28, 298/298, 810 tests / 44 suites — now **817 tests / 44 suites**; GOALs 78-80 then made the verbatim-completeness gate MECHANICAL (unit-suite-pinned + CI steps + scratch negative), the manifest↔dispatch drift gate HARD (HARD_FAIL_ON_DRIFT=true, 14 runners IN-SYNC, scratch negative pin), and `profile import --account` a REAL knob (importIdentityArg wiring + hint/usage/ONBOARDING truth + 3 pins; each `[x]` entry carries its measured evidence + ledger wave row). GOALs 81-82 flipped 2026-09-25: the `/v1/*` hang class closed (terminal unknown-endpoint 404 openai.ts:193-208 + timeout-guarded 404 pins + two-layer-404 source invariant), and the full FUNCTION→API→UI map refolded + machine-pinned to measured truth (33 packages / 161 caps / 14 real=85 / 19 gated=76 / 33 routes / 23 chat profiles; `test/function-doc-truth.test.ts` parses the doc's own census tokens against `scripts/measure-function-map.mjs`; this row's 2026-09-22 fold corrected to match). Standing suite re-measured at flip: **844 tests / 44 suites (843 pass + 1 env skip)** — AGENTS.md standing count corrected 823 → 844. GOALs 83/85/86 flipped 2026-09-25 (fold #31): the daemon's work routes finally carry a request deadline and the pool's over-capacity queue is BOUNDED (waiters carry a reject handle + deadline; `close()`/`drain()` settle every waiter — the silent `this.waiters = []` drop that made the daemon un-killable on SIGINT is gone, `UI2API_REQUEST_TIMEOUT_MS` 300000 / `UI2API_POOL_WAITER_TIMEOUT_MS` 240000 / `UI2API_POOL_MAX_WAITERS` 16 / `UI2API_SHUTDOWN_GRACE_MS` 15000, 9 pins in test/pool-deadline.test.ts); the three DEAD CLI knobs (`--author`, `--use`, `--interactive`) are wired real with a named `cannot combine --known and --interactive` refusal and `--trust` is discoverable in help (7 pins, 10→17 in cli-argv); and the committed `session.lock.json` claims are finally FALSIFIABLE — new `src/runtime/session-lock.ts` + `test/session-lock-honesty.test.ts` (4 locks checked, 29 skipped with a named reason, scratch negative proven red) with gemini's false hash/cookie-count claim RE-COMPUTED to the real values and a `sessionLock` verdict wired into `ui2api requirements` / `GET /requirements` so a lying lock can never read `working`.

## Chunk table

| Chunk (day + theme) | Status | Ruling |
|---|---|---|
| 2026-08-29 origins: npm global install (`npm i -g ui2api`), be-first-with-the-idea, MIT package, OmniRoute base-work credit, "no one must know my trick in omni route before making things public" | done | Published-ready pipeline exists (registry + npm packaging); publish was gated on v1 end-to-end per user ("before publishing make sure we are in version one ... at least make sure it will work for gemini") — that gate has since been met and `ui2api` is LIVE on npm (see the 2026-09-23 npm publish row below) |
| 2026-08-29 community model: plugin/registry format so people can contribute site maps, "should i make a new repo that only lands the results of ai mappings?" | done | `ui2api-registry` repo exists (v2 sync `26f3200`); plugin/hub flow exists; submission + validation in tests — the community/install loop was completed 2026-09-24 by GOALs 23/24/25 (see the 2026-09-24 community + install row below) |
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
| 2026-09-20 verbatim rebuild: "find out all my past verbatim in this repo and chats ... so the verbatim history remakes" | done | This ledger + `.brain/verbatim.md` + per-day files |
| 2026-09-21 omni-route-broken: "omni route of my host is broken and until the next time i tell you you shuld continue without it and store this fact in verbatim so you dont search for omni again" (:2001) | done (directive recorded) | Recorded verbatim.md:2001 — OmniRoute host work stays PAUSED by user directive until the user reopens it; no OmniRoute search/fix is an active constraint |
| 2026-09-21 copy-chrome login directive: ui2api has several ways to copy cookies+localStorage and inject them later for auto-login; real Chrome copied so ui2api's separate Linux user works "behind the scene" without xhost+ mode (:2006) | done | GOAL 9 `profile add-all --known|--interactive` (577dd85/dc12750) turns ALL OS Chrome-profile site sessions into vault accounts in one command (read-back verified, zero temp residue); GOAL 11 youtube CAPABILITIES.md documents the copy+ingest seam with honest app-bound limits |
| 2026-09-21 temp hygiene: "be careful about resources your temp files filled the storage clear them and store this to verbatim ... you cant use them full" (:2009) | done | GOAL 9 criterion 3: `copyCookiesForReading` self-cleans on throw, `withCopyCookiesForReading` finally-removes `u2a-scan-read-`, `importSiteSnapshot` sweeps `u2a-ingest-`/`u2a-ls-` markers; `test/profile-add-all.test.ts` asserts ZERO tmpdir residue; live `add-all --known` left 0 dirs in /tmp |
| 2026-09-22 copy+ingest is THE login system: "use the copy of my official chrome to access the loged in acocunts using the local sotrage and cooekie rebuild" (:2014) | done (with measured limits) | Seam in place (GOAL 9 `add-all`/copy+ingest). Measured honest limit: portal-v20 Google auth cookies are not portable cross-user (chatgpt.com decrypt-limited; google-ai-search BLOCKED, GOAL 4). tencent-aistudio VERIFIED through the refreshed copy-Chrome profile (`.tencent.ai` hunyuan_token/user/source) |
| 2026-09-22 final DONE gate: "if all sites work including aparat youtube the three ai kimi tendcent hy3 deepseek and gemini google search we are done ... double check and code audoit them ... store this as your next verbatim" (:2019 — and the :2022 intent-mapped reading) | done (audit complete) | GOAL 6 fold #17f per-site verdict: gemini / deepseek / kimi vault-driven VERIFIED; tencent-aistudio VERIFIED headed (.tencent.ai session); youtube_search VERIFIED (transcript login-gated, posting login-bound — attached real Chrome only); aparat 3/3 VERIFIED (6 posting caps honest login-gated); hy3 / yuanbao never signed in anywhere on the box — honest fail, the Tencent AI surface meant is aistudio (VERIFIED); google-ai-search BLOCKED (portal v20 external sign-in). "Store this as your next verbatim" is self-satisfied — the :2019 text already lives in verbatim.md as this row's source. Audit fixes shipped: capability-dispatch suite now 12 runners (was 10), araprat manifest↔dispatch in-sync, suite 430/430 |
| 2026-09-22 full map: "make sure things will work smooth we need them all working full map of functions to api to ui" (:2027) | done | GOAL 7 fold #18: `docs/function-api-ui-map.md` (32 packages / 155 capability functions, three-layer) + `test/function-api-ui-closure.test.ts` mechanical 3-layer closure (no manifest cap reaches the unknown-capability dead branch; gated runners settle honest loginGated). **Fold #30 / GOAL 82 (2026-09-25): the map was re-measured and refolded to the CURRENT truth — 33 packages / 161 manifest functions / 14 real runner switches (85 caps) vs 19 login-gated-by-design (76 caps) / 33 `POST /capability/<id>` routes / `defaultChatProfiles()` = 23 / suite re-measured per flip; the doc's stale 32/155/12-runners/20-gated/561-561/`GET /sites`-builtin-11 claims deleted; `gmail` (5 caps, auth-walled honest awaiting-capture) added, `duckduckgo` (6 caps, live-verified) MOVED out of the gated table into the real-runner table, `gemini_file_upload` added to §1.1; every cited http.ts/runner line number re-measured (bearer gate http.ts:212, guard 400 http.ts:232, native 404 http.ts:1402, terminal `/v1` 404 openai.ts:193-208, routes 443-1377); the doc's headline census is now MACHINE-PINNED by `test/function-doc-truth.test.ts` parsing the doc's own declared numbers against `scripts/measure-function-map.mjs` disk measurement (+ negative scratch-fixture proof) so it cannot rot again** |
| 2026-09-22 full-power directive: "the 429 is resolved just do full power. in fact store to verbatim to know the 429 is upstream problem not yours you must always do full power" (:2032) | done (recorded) | 429 rate limits on subagent dispatch are UPSTREAM provider limits — never treat as our fault or throttling; retry promptly at full power. Recorded verbatim.md:2032 |
| 2026-09-23 npm publish: "make sure it will work for gemini ... make sure we are in version one" + "the code should be in registery i did not made registery to store codes here" (:1986-era publish intent, per GOAL 5/18 records) | done | **DONE — ui2api@0.2.0 live (GOALs 5/14/18, 2026-09-23)**; `npm view ui2api` = **0.2.0** (measured 2026-09-25). GOAL 5 published 0.1.0 (2026-09-23T10:35:49Z, MIT/public, owner merezarezaei) through the **oo npm bypass-2FA connector** — the old ~/.npmrc web-login token was the two-factor cause; no TOTP needed. GOAL 14 republished 0.1.1 (hardening: engines >=22.13.0, SECURITY.md/CHANGELOG.md, npm audit 0, GitHub Releases, tarball 533+ files); GOAL 18 republished 0.2.0 (GOALs 15/16/17 verified surface + MCP context fix, SSE consumer proof through the INSTALLED binary `G18-SSE-installed-mueeavka` "420", tag v0.2.0) |
| 2026-09-23 zero-to-sell: "ok good lets just continue the porject ... start new phases ... since its a big app i need you to do zero to sell for it go do whatever makes it better and audoit and become rady for production" (:2036) | done | GOAL 14 production-readiness audit + hardening (0.1.1; tarball credential scan 0 hits, trust-gate tests, engines >=22.13.0); GOAL 20 first-ever GREEN GitHub Actions run (35911110555, node:sqlite floor fix, vault guards, 595/595); GOAL 21 production-truth docs pass (ONBOARDING Node 22.13+ row, README npm-banner 0.2.0 truth, 595 count) + docs/UNLOCK.md copy-paste attach playbook. **Fold #21 (2026-09-25): the sell-readiness truth-fold family GOALs 39-52 + 54-67 shipped against this umbrella** — 39 vault-age risk surfacing, 40 smoke buy-first gate, 41 remedy-truth, 42/43 machine --json surfaces, 44 prompt argv seam, 45 model-selection fidelity, 46 stale-echo readback, 47/48 override+packaged seams, 49/50 session+index write gates, 51/52 account exact reads + consumer selection, 53 gemini file attach, 54/55 restriction markers, 56/57 capability-block gates (builtin+packaged), 58-61 stored read-side gates, 62/64 id agreement, 63 knob doc-truth, 65/66 install+package write-truth, 67 CLI claim truth |
| 2026-09-23/24 CI green on origin/main: "tests go to CI when the repo has GitHub" (AGENTS.md durable rule; :2036 umbrella) | done | GOAL 20 first green run 35911110555 (2026-09-23); GOAL 27 UI2API_REGISTRY_LIVE=1 → suite zero-skip 599/599 (run 35975092989); GOAL 28 4 wigolo-engine tests on the real runner via upstream KnockOutEZ/wigolo@d69bf77 (run 35977799488, 595 pass + 4 honest vault guards — data/ gitignored, stay skipped forever) |
| 2026-09-24 community + install loop: "they come and install it for themselfes so i can make a place in opensource globally" + "the design should let people make these thigns for it and install the thing" + "should i make a new repo that only lands the results of ai mapings? or is there another way i am not aware of?" (:313/:336/:346/:1555 — the refs GOALs 23-25 cite) | done | GOAL 23 CONTRIBUTING.md 10-step add-a-site workflow + PR template + README Contributing + npm shield + FUNDING (`4c4b72e`, CI 35963110759, 595/595); GOAL 24 `ui2api install <site>` against the REAL registry (master branch, index.json catalog, modern package shape — pinned 404 pair fixed; live duckduckgo install→serve→dispatch ok:true round-trip `G24-install-muf6hso4`, suite 595→599); GOAL 25 registry landing real commands + gmail published + stranger-loop install proof `G25-registry-mu36429d3` (validator 33/33) |
| 2026-09-24 23-site chat truth: "make sure things will work smooth we need them all working full map of functions to api to ui" (:2027 full-map directive, cited :1978 in GOAL 12-era records) | done | GOAL 30 defaultChatProfiles merge 25 sites incl. installed chat-shaped packages (live duckduckgo 777 proof `G30-chat-20260924T111319Z`, suite 605→612, CI 35992190306); GOAL 32 driveable-selector + status truth-gate → **23 sites** (t3chat prose rows removed, zenmux dormant + xiaomimimo dead-end excluded until live-verified, suite 616→651); GOAL 34 /registry `chat.model` truth-gated to the servable 23 (absent on 10, suite 687→689, CI 36053486613); GOAL 35 consumer docs 25→23 fold (ONBOARDING §5 measured 23 ids, endpoint table +3 rows, doc-only, CI 36056364797) |
| 2026-09-24 OS-level requirements readiness: "we should make things ready for checking if requiresmets os level is rady and working or on hold hot ready to use ... and its the last part of this" (:2044) | done | GOAL 33 `ui2api requirements`/`doctor` — src/runtime/requirements.ts pure no-browser checks (node floor, chrome ladder + `--version` execute-only probe, display, ui2api user home, vault per host, attach probe, env-knob conflicts), per-package verdict ready/working/on-hold/not-ready (dormant/dead-end surfaced honestly), GET /requirements daemon route; suite 651→687 (686 pass + 1 pre-existing install-LIVE skip); no browser launched anywhere in the goal. **Fold #21 (2026-09-25): GOAL 39 (vault capture-age + stale risk flag), GOAL 41 (remedy-truth — every named remedy now verified to flip its check) and GOALs 42/43 (--json machine surfaces + flag-order-safe site scoping) shipped on this row** |
| 2026-09-24 extract-and-index-all: "something intrupted us jsut make sure you extract all verbatims index them and continue the work" (:2049) | done (executed + indexed) | Archive completely indexed (GOAL 33 record: verbatim child scan 0 CANDIDATE / 85 COVERED / 43 NO-DIRECTIVE — archive exhausted, file ends :2049); the separation-of-concern :2044 directive drove GOAL 33 and re-activated the zero-to-sell umbrella (GOAL 35's verbatim line). **Fold #21 (2026-09-25): index maintained through GOAL 68 — the 2026-09-23/24 chunks now carry their full shipped-goal trail (39-67) in the rows above** |
| 2026-09-24 last two ledger-truth flips (GOALs 36/37) | done | GOAL 36 (b4fdd71 body / bfe4331 flip, CI 36059099644 + 36059591527): youtube + tencent-aistudio inventory rows folded to the records + GOAL 31 ledger wave row; GOAL 37 (fdb4384 body / 5f562a3 flip, CI 36062871063): six ledger wave rows (26/27/28/29/35/36) added, grep-proof 15-row set, no CI run cited twice; both doc-only, suite 689 unchanged |

## Deferred / open (with reasoning)

- Cross-site data orchestration / aggregation across accounts — user:
  "for future development not now ... the ability to use cross site data".
- npm publishing — **DONE — ui2api@0.2.0 live (GOALs 5/14/18, 2026-09-23)**:
  `npm view ui2api` = 0.2.0 (measured 2026-09-25); 0.1.0 published via the
  oo npm bypass-2FA connector (no TOTP), 0.1.1 hardening republish, 0.2.0
  verified-surface republish. The old E403-era note is obsolete — the
  two-factor gate was cleared by npm's own granular bypass-2fa token path.
- `google-ai-search` — BLOCKED (GOAL 4): AI Mode answers are signed-in-only and
  the portal-v20 app-bound cookies (Chrome 152) are not portable cross-user;
  unblock = the user signs into www.google.com in a capturable browser, then
  `profile add-all --known` (or per-host capture/import) + live re-verify.
  Status stays honestly not-verified; index checkbox `[ ]`.
- hy3 / yuanbao.tencent.com — dead-end until the user signs in there (no
  session exists anywhere on this box; honest fail). The Tencent AI surface
  meant is aistudio.tencent.ai (VERIFIED).
- OmniRoute host work — user-deferred (:2001 "continue without it"); not an
  active constraint; resume only if the user reopens it.
- tencent-aistudio remaining DOM-unverified capabilities — need headed
  real-Chrome live round-trips per capability; never claim verified without
  one (convention).

## Next round

The REAL open items (fold #20 statuses, 2026-09-25 — external / user-action /
administrative; none blocked on core code):

- GOAL 4 — `google-ai-search` **BLOCKED**: needs the user to sign into
  www.google.com in a capturable browser, then `profile add-all --known` +
  live re-verify. Index checkbox `[ ]`.
- GOAL 22 — **OPEN PARKED** (user action): prove the attach-seam unblock —
  user's real Chrome attached (`google-chrome --remote-debugging-port=9222` +
  `UI2API_ATTACH_PORT=9222 promptd`, UNLOCK.md §1) → live-verify one
  first-call (gmail_read_inbox | gemini_search_toggle | youtube_transcript |
  google-ai-search udm=14) to a real ok:true DOM read-back and flip its
  verified metadata. Seam check 2026-09-24: no :9222 listener on this box —
  stays OPEN until the real round-trip lands, never invented. Index checkbox
  `[ ]`.
- GOAL 6 — DONE-v1 audit gate umbrella: STATUS done (fold #17f matrix — 7/8
  sites live or honest-gated; hy3 never-signed-in, google-ai-search blocked)
  but its index checkbox was left `[ ]` — the audit itself is complete; the
  open checkbox is an honest record, not pending work.

The 2026-09-16 per-language pointer was **ruled open-ended** and is not "next":
the named target shipped (`ui2api langgen --lang php`, Laravel-compatible
Composer map packages, `src/generator/lang-php.ts`, `80c14d7`); no second
concrete language was ever named. OmniRoute work is user-deferred (:2001
"continue without it") — no OmniRoute chunk is an open product item. Standing
instruction unchanged: when a goal is done, read the next verbatim chunk, swap
the goal, and continue rather than stop.