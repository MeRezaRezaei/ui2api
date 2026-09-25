# ui2api — Verbatim cycle report (goal vs reality)

**Last refreshed:** 2026-09-25 · **fold #31 (GOALs 81-86 shipped; GOAL 87 in flight)** · **Verdict: stop condition NOT met — the
cycle continues** (empty-pass counter 0/3 — rounds N+45/N+46 returned five real goals; GOAL 87 implementing, three
extractions in flight)

> Refreshed from the fold-#19 close (2026-09-22). Stale claims explicitly corrected, never
> dropped: the fold-#19 "Cycle verdict: stop condition met" was FALSE (counter 0/3, and
> GOALs 70-86 have flipped since); "14 goals shipped" → **86 goals (82 [x] / 3 open)**;
> "test:unit 577/577" → **844 (843 pass + 1 env skip, 44 suites)**; "GOAL 5 npm publish
> PARTIAL … E403, unblock = user TOTP" → **DONE, `ui2api@0.2.0` live on npm** (published via
> the bypass-2FA connector, GOALs 5/14/18 flips).

## The goal (from verbatim)

- **Infinite operating cycle:** read verbatim → do the best next step → check-mark goals with
  evidence → stop only after 3 empty extractions + a verbatim-vs-reality double check
  (.brain/verbatim-goals.md).
- **The product goal (DONE gate, verbatim 2026-09-22):** *"if all sites work including aparat youtube
  the three ai kimi tendcent hy3 deepseek and gemini google search we are done and i think it was
  just the begining"* — every site live, honest, no fabricated traffic, "full map of functions to
  api to ui".
- **Red lines (non-negotiable):** never fabricate traffic/answers/sessions; never claim verified
  without a live round-trip; never commit `data/`; no OmniRoute until the user un-pauses it;
  always full power — 429s/proxy errors are upstream, not ours.

## Plan vs actual (one line per goal — management by exception)

**86 goals — 82 ✓ / 3 open.** Suite chain (measured this fold, 2026-09-25): `npx tsc --noEmit` 0 / `npm run build` 0 /
`npm run check:verbatim` OK (247 markers → 52 machine-noise → 195 rows) / `npm run check:verbatim:goals`
OK (2/2) / `npm run test:unit` **844 (843 pass + 1 env skip, 44 suites)** / `npm test` INTEGRATION OK.
CI: EXTERNALLY BLOCKED on the repo billing gate (last green 36100660318 = GOAL 49) — flips proceed on
local-gate evidence per user decision.

- ✓ GOAL 1 — Live-verify the JS-function-indexed execution seam on one real site (VERIFIED)
- ✓ GOAL 2 — all project code inside the repo, committed + pushed
- ✓ GOAL 3 — jsIndex + reloadAfterSuccess shipped into deepseek + kimi, re-verified end-to-end
- [ ] GOAL 4 — google-ai-search live-verify + registry package. **BLOCKED (external credential):**
  Google's portal-v20 auth cookies are not portable cross-user — user must sign into www.google.com in
  a capturable/attachable browser, then `profile add-all --known` + live re-verify. Not code-fixable.
- ✓ GOAL 5 — clean-install prove + publish `ui2api` to npm (**DONE — `ui2api@0.2.0` live**; the
  fold-#19 "PARTIAL / E403 / user TOTP" block was stale)
- [ ] GOAL 6 — DONE-v1 audit gate (umbrella). Fold #17f double-check + code-audit closed the per-site
  matrix; no further repo work until the user's external actions land.
- ✓ GOAL 7 — full map of functions → API → UI (complete, verified, smooth)
- ✓ GOAL 8 — identity-keyed account selection on the capability + registry surface
- ✓ GOAL 9 — one-command bulk import of OS Chrome profiles' sessions (`profile add-all`)
- ✓ GOAL 10 — vision/ops docs + agent-facing surfaces synced with fold #17-19
- ✓ GOAL 11 — per-site CAPABILITIES.md docs synced with fold #17 verdicts
- ✓ GOAL 12 — coverage ledger synced (fold #17-19)
- ✓ GOAL 13 — duckduckgo promoted to a real verified anonymous chat runner (never login-gated)
- ✓ GOAL 14 — zero-to-sell production readiness — full audit + fixes
- ✓ GOAL 15 — full-functionality live verification (tencent-aistudio x9, duckduckgo x5, kimi_long_context, gemini_search_toggle)
- ✓ GOAL 16 — external ui2api-registry repo re-synced with fold evidence
- ✓ GOAL 17 — consumer surface proven end-to-end (OpenAI-compatible + MCP/ACP clients, live round-trip)
- ✓ GOAL 18 — post-15/16/17 surface republished to npm
- ✓ GOAL 19 — Gmail capability package built (flagship adoption pitch)
- ✓ GOAL 20 — GitHub Actions CI green on origin/main
- ✓ GOAL 21 — production-truth docs pass + docs/UNLOCK.md unblock playbook
- [ ] GOAL 22 — attach-seam proof (**OPEN PARKED**): needs the user's real Chrome signed in + attached
  (`UI2API_ATTACH_PORT=9222`, UNLOCK.md §1); per-language pointer ruled open-ended (PHP shipped).
- ✓ GOAL 23 — open-source community/contributor launch (CONTRIBUTING.md + PR template + README)
- ✓ GOAL 24 — community-install loop real (`ui2api install <site>` against the public registry)
- ✓ GOAL 25 — ui2api-registry public landing as the install-on-arrival front door
- ✓ GOAL 26 — cold-start-AI docs truth pass across both repos (VISION/ENGINE/STEALTH synced, phantom `--login` scrubbed)
- ✓ GOAL 27 — env-gated live-registry test in GitHub Actions (zero-skip 599/599)
- ✓ GOAL 28 — 4 wigolo-engine integration tests running on the real CI runner
- ✓ GOAL 29 — account-validation asymmetry closed on /prompt + /v1 + CLI prompt --account
- ✓ GOAL 30 — installed chat-capable packages wired into the daemon chat/model surface
- ✓ GOAL 31 — GET /accounts?site= serves vault for capability-only packages + youtube host drift fixed
- ✓ GOAL 32 — truth-gated advertised chat surface (no undriveable merged site)
- ✓ GOAL 33 — OS-level requirements readiness check (`ui2api requirements`, honest verdicts)
- ✓ GOAL 34 — /registry `chat.model` stamped only on servable chat ids (parity with /v1)
- ✓ GOAL 35 — docs-truth fold #1 (ONBOARDING §5/§6, 23-model set, ledger GOAL 34 row)
- ✓ GOAL 36 — docs-truth fold #2 (capabilities/README youtube + tencent rows, ledger GOAL 31 row)
- ✓ GOAL 37 — ledger-truth fold (9 missing GOAL wave rows added)
- ✓ GOAL 38 — coverage-ledger truth fold (37 goals, npm live, GOAL 22 PARKED)
- ✓ GOAL 39 — capture age surfaced in requirements (stale risk flag — never a fabricated expiry)
- ✓ GOAL 40 — `ui2api smoke` command (real anonymous round-trip, exit-code gate)
- ✓ GOAL 41 — requirements headless-display + browser-home remedies truthful (env-blind knobs cut)
- ✓ GOAL 42 — `--json` machine surface on requirements + smoke (report carried in SmokeOutcome)
- ✓ GOAL 43 — argv-order silent scope-drop fixed (`requirementsSiteArg`)
- ✓ GOAL 44 — prompt argv seam fixed (`firstNonFlagArg`)
- ✓ GOAL 45 — model-selection fidelity (exact-match click, verified-took, never a silent wrong model)
- ✓ GOAL 46 — readback-freshness baseline (stale-echo guard: per-ask pre-ask answer snapshot)
- ✓ GOAL 47 — profile-override seam truth gate (--profile FILE: parseable selectors + chat shape, loud)
- ✓ GOAL 48 — packaged-profile running seam truth gate (validatePackagedProfileShape)
- ✓ GOAL 49 — session-write truth gate (snapshotHasAuth — anonymous snapshots refused at the write seam)
- ✓ GOAL 50 — account-index collision gate (slugCollision — same-slug different-identity refused)
- ✓ GOAL 51 — account-read exact-resolution gate (resolveStoredAccount — no slugify folding)
- ✓ GOAL 52 — consumer-surface account selection (PHP client, ACP/MCP servers, plugin serve --account)
- ✓ GOAL 53 — gemini file/vision attach capability WIRED (honest unverified-candidate, kimi pattern)
- ✓ GOAL 54 — restriction markers on all 11 builtin chat profiles
- ✓ GOAL 55 — restriction markers on all packaged chat-shaped profiles (served surface)
- ✓ GOAL 56 — packaged-profile load gate extended to the `capability` block
- ✓ GOAL 57 — override-file load gate extended to the `capability` block
- ✓ GOAL 58 — stored capability-fingerprint read gate (probed:false + named reason)
- ✓ GOAL 59 — stored snapshot (state.json) read gate (validateSnapshotShape)
- ✓ GOAL 60 — vault index (accounts.json) read gate (validStoredAccount)
- ✓ GOAL 61 — /registry build crash-proofed per-entry (validManifestCapability)
- ✓ GOAL 62 — override-seam id agreement (--site X --profile FILE mismatch fails loud)
- ✓ GOAL 63 — override-env doc-truth (dead UI2API_AI_PROFILE → working UI2API_AI_SITE)
- ✓ GOAL 64 — packaged-profile id agreement (profile.id ≠ package dir refuses loud)
- ✓ GOAL 65 — install-seam write truth gate (whole-package validation before any file lands)
- ✓ GOAL 66 — `ui2api package` write-truth refusal (dead artifact, named reason, nothing written)
- ✓ GOAL 67 — post-GOAL-66 claim truth in help + install prints (--out installs not daemon-served)
- ✓ GOAL 68 — coverage-ledger truth fold re-run (67 goals, no goal in flight)
- ✓ GOAL 69 — hub publish write truth (PUT /api/packages refuses unservable artifacts, nothing written)
- ✓ GOAL 70 — verbatim corpus relocated to `.brain/` (user-decreed new home)
- ✓ GOAL 71 — cycle-skill path truth (.config/opencode/skills remapped to .brain)
- ✓ GOAL 72 — second skill copy remapped (/home/me/.agents/skills — the runtime's loaded catalog)
- ✓ GOAL 73 — verbatim index completeness (194 rows → 195 with the 14:59 arrival)
- ✓ GOAL 74 — standing committed verifier scripts/verify-verbatim-index.mjs (P1..P5)
- ✓ GOAL 75 — verifier wired into the documented gate chain (check:verbatim + check:verbatim:goals)
- ✓ GOAL 76 — this report refreshed to measured current reality
- ✓ GOAL 77 — AGENTS.md standing gate bullet counts corrected (28/28, 298/298, 810/44 at that fold)
- ✓ GOAL 78 — verbatim-completeness gate made MECHANICAL (unit-suite-pinned + 2 CI steps + scratch negative)
- ✓ GOAL 79 — manifest↔dispatch drift gate made HARD (HARD_FAIL_ON_DRIFT=true, 14 runners IN-SYNC, scratch negative)
- ✓ GOAL 80 — `profile import --account` dead knob wired (importIdentityArg + hint/usage/ONBOARDING truth)
- ✓ GOAL 81 — `/v1/*` unmatched paths get a terminal 404 (the forever-hang class closed, timeout-guarded pins)
- ✓ GOAL 82 — FUNCTION→API→UI map machine-pinned to measured truth (33/161/14/19/33/23; measure seam + doc-truth pin)
- ✓ GOAL 83 — daemon work routes get a named request deadline + the pool queue stops dropping waiters (un-killable-on-SIGINT class closed)
- ✓ GOAL 85 — `--interactive`/`--author`/`--use` wired real, `--known --interactive` refuses loudly, `--trust` discoverable
- ✓ GOAL 86 — session.lock claims falsifiable (verifySessionLock gate + scratch negative; gemini's false hash/cookie-count re-computed; lying lock = `not-ready`)
- ⧗ GOAL 87 — IN FLIGHT: `/status`+`/health` liveness honesty (no null-check "up"), reaper, queue+busy visibility, bounded `GET /requests`

## The gap (the only open items — each with its blocker)

1. **GOAL 4 — google-ai-search:** BLOCKED on an external credential. Google's Chrome-152 portal v20
   auth cookies are not portable cross-user (measured, root-cause pinned). Unblock = user signs into
   www.google.com in a capturable/attachable browser, then `ui2api profile add-all --known` + live
   re-verify. **Needs the user, not code.**
2. **GOAL 6 — DONE-gate umbrella:** the audit half is closed — fold #17f double-check + code-audit
   verified the per-site matrix (gemini/deepseek/kimi vault-driven WORKS; tencent-aistudio headed
   WORKS; youtube_search WORKS with transcript/posting login-bound; aparat 3/3 WORKS; duckduckgo 6/6
   WORKS anonymous; google-ai-search BLOCKED external; hy3/yuanbao honest fail — aistudio covers the
   Tencent surface, hy4-preview-g verified live). No further repo work until the user's external
   actions land.
3. **GOAL 22 — attach-seam proof (OPEN PARKED):** needs the user's real Chrome signed in + attached
   (`google-chrome --remote-debugging-port=9222` + `UI2API_ATTACH_PORT=9222` promptd, UNLOCK.md §1)
   to live-verify at least one previously attach-blocked capability to a real ok:true read-back;
   per-language pointer ruled open-ended (PHP shipped). **Needs the user's live Chrome.**
4. **Site-status facts that are login-bound, not code:** youtube posting + transcript segments
   (Google app-bound cookies — user's own real Chrome attached only, never a fabricated post);
   hy3/yuanbao (user never signed in — the honest dead-end, aistudio is the working Tencent surface).

## Verdict

The cycle's stop condition is NOT met: the empty-pass counter is 0/3, and rounds N+45/N+46 each
returned real goals (N+45 → 81, 82; N+46 → 83, 85, 86, with 87 implementing and three extractions
in flight). Everything fixable from the repo is fixed or in flight; every remaining item is
recorded honestly with its named unblock path. The cycle continues autonomously until three
consecutive empty extractions + the verbatim-vs-reality comparison, then this report goes back to
the user.