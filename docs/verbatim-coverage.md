# Verbatim coverage ledger — ui2api

Maintained by the main agent per the `verbatim-goal-anchoring` skill. The
goal of the system lives in `docs/verbatim.md` (and per-day files under
`docs/verbatim/`). This ledger tracks which verbatim chunks have been
implemented, which remain, and why. Updated at every wave fan-in, before
compaction, and at every session/resume.

Sources: 9 codeg/opencode human sessions, rebuilt 2026-09-20 into
`docs/verbatim/YYYY-MM-DD-*.md` (200 unique user messages). Fork sessions
`ses_f4617dec` (duplicate of `ses_f50b4010`) and the shared prefix of
`ses_f4617b80` were deduplicated.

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
| 2026-09-02 google search + google ai mode + gemini usable in app | done | `google-ai-search` capability + gemini live-verified |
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
| 2026-09-16 registry separation: core app not dealing with chrome/playwright; per-site map package shared by core and any language (e.g. laravel) so an api call is a function call everywhere | done (format) / **per-language packages remaining** | Registry v2 + validator synced (`26f3200`). Generated per-language map packages (laravel etc.) = remaining |
| 2026-09-17/18/19 add tencent-aistudio, kimi, deepseek: ingest localStorage+cookie, write registry packages, extract FULL functionality via DOM analysis, end-to-end verified with real prompts | done | deepseek + kimi live-verified end-to-end (`628b965`, `9342d6b`); tencent chat verified headed/real-Chrome only; remaining tencent capabilities DOM-unverified |
| 2026-09-19 OmniRoute: add ui2api providers on top of cookie providers; represent abilities (search/embed/files/vision) end to end; zero cookie-expiration risk; gain over cookie-web providers; test in git worktree (OmniRoute is live) | **remaining — OPEN** | `f4617b80` continuation |
| 2026-09-19/20 OmniRoute correction: "ui2api to be separated from omni route as its my lib but works with registries so the registries have the info to let it make models and tools ... in omni route" | **remaining — OPEN, highest priority** | `f4617b80` 19:00/19:04 corrections: current integration put everything in one place and did not give the registry the minimum needed to work |
| 2026-09-20 verbatim rebuild: "find out all my past verbatim in this repo and chats ... so the verbatim history remakes" | done | This ledger + `docs/verbatim.md` + per-day files |

## Deferred (with reasoning)

- Cross-site data orchestration / aggregation across accounts — user:
  "for future development not now ... the ability to use cross site data".
- Publishing to npm — blocked until "version one ... working end to end"
  (gemini at minimum) by the user's own gate on 2026-08-29.
- tencent-aistudio remaining DOM-unverified capabilities — need headed
  real-Chrome live round-trips per capability; never claim verified without
  one (convention).

## Next round

Highest-value `remaining` chunk: **OmniRoute separation** — ui2api stays a
separate library; the registry must carry enough info for OmniRoute to
instantiate models/tools from it. Evidence: `ses_f4617b80` 2026-09-19 19:00
correction. This is the last open product chunk before release.