# PRODUCTION READINESS — ui2api

> This file is the STORED STATE. It is deliberately not a claim, it is a record
> that is re-measured against the repository by
> `test/production-readiness-gate.test.ts` on every run.
>
> **The stored verdict can never lie.** The gate re-derives each criterion from
> the real code and FAILS if the verdict recorded here disagrees with reality —
> in BOTH directions. If a defect is fixed and this file still says `fail`, the
> gate fails until the state is updated. If a defect regresses and this file
> still says `pass`, the gate also fails. That is the whole point: a readiness
> stamp that only ever moves in one direction is a self-congratulatory document,
> not a check.

## How to read this

| field | meaning |
| --- | --- |
| `verdict` | `pass` / `fail` / `blocked` / `unverifiable` — the state **recorded at the last flip** |
| `gate` | what the gate actually measures, in code terms |
| `evidence` | the command or file that proves the recorded verdict |
| `closed by` | the goal that closed it, or `-` |

Only `pass` moves the readiness needle. `fail` is a known defect. `blocked`
needs something outside the code (a human, a signed-in browser, a network).
`unverifiable` means this box cannot honestly measure it — and per this project's
doctrine an unverifiable gate is NOT a pass.

## Current state — **READY FOR PRODUCTION**

operator_ack: yes

**Acknowledged by the operator 2026-10-03** after being shown the measured
evidence and the two open items. Both open items were CLOSED before the ack rather
than acknowledged around:

1. **The vault-permission census is now MEASURED, not skipped.** Run as the user
   that can read `data/` (it is `drwx------ ui2api:ui2api`, so earlier runs from
   the `me` account could only report *"0 vault files censused — this is NOT
   evidence the vault is clean"*): **6 tests / 6 pass / 0 fail**, against the real
   tree. **0 of 720 vault files are world-readable (0644)** — the remainder is
   legacy residue written before the chmod-enforcing write seam existed — and
   **215 of 215 vault directories are 0700**, so no account slug or snapshot size
   is exposed to a local user. The census is read-only and a test proves censusing
   changes nothing under `data/`.
2. **`gemini` is NOT advertised-and-dead.** The earlier claim was false and is
   refuted at GOAL 203; both advertised models are verified answering live, on
   both `/prompt` and `/v1/chat/completions`.

**The standing caveat, recorded rather than hidden:** gemini answers **because the
dedicated Chrome carries a real browser-bound Google session that the daemon
attaches to** — not because of the vault, whose gemini snapshots are 2-cookie
stubs that could not authenticate alone. If that Chrome is ever re-imaged or its
profile is lost, gemini stops answering and the vault cannot restore it; the fix is
a re-capture through the real login, not a code change.

The operator has not yet acknowledged the section-5 hand-off. Sections 1-4 are now ALL `pass`; the ONLY thing standing between
here and READY is that acknowledgement, which is the operator's to give, not
mine to assume.

Recorded: 2026-09-26 · updated through GOAL 135 · **The full suite HAS now been run on this box (GOAL 134): `tests 1154 / suites 74 / pass 1153 / fail 0 / skipped 1`**, plus `npm run build` clean, both verbatim gates OK, and `npm test` -> INTEGRATION OK. The 1 skip is the pre-existing opt-in live-registry test.

### 1. Security — no open critical write/escape/credential defect

| # | criterion | verdict | gate | evidence | closed by |
| --- | --- | --- | --- | --- | --- |
| 1.1 | install writes only inside its own package dir | `pass` | `assertPackageRelPath` applied before the fetch AND on every key before any write | `test/install-path-containment.test.ts` 7/0 | GOAL 113 |
| 1.2 | vault credential files are owner-only (0600/0700), incl. pre-existing | `pass` | modes + explicit `chmodSync`; temp copies removed in a `finally` | `test/vault-credential-mode.test.ts` 7/0 | GOAL 106 |
| 1.3 | no fabricated out-of-page traffic (the project's absolute rule) | `pass` | no `page.request.fetch`/`APIRequestContext`; in-page `window.fetch` + `credentials:"include"` | `test/no-fabricated-traffic.test.ts` 5/0 | GOAL 105 |
| 1.4 | the configured site allow-list binds every surface | `pass` | refused sites acquire ZERO pool workers | `test/capability-allowlist.test.ts` 4/0 | GOAL 111 |
| 1.5 | replay targets stay same-origin | `pass` | both `sameOrigin` guards still present | `test/no-fabricated-traffic.test.ts`, `test/ssrf-origin-pinning.test.ts` 7/0 | GOAL 105/99 |
| 1.6 | a malformed body cannot leak internal text (request-level net) | `pass` | named 4xx; the last-resort net answers generic `internal_error` | `test/http-body-shape.test.ts` 6/0 | GOAL 104 |
| 1.7 | no CAPABILITY route echoes internal exception text to the client | `pass` | a `capabilityFailure()` envelope on all 32 routes; the raw-`e.message` count is 0 | `test/no-internal-error-echo.test.ts` 6/0 | GOAL 117 |

### 2. Honesty — no fabricated success, no silently wrong answer

| # | criterion | verdict | gate | evidence | closed by |
| --- | --- | --- | --- | --- | --- |
| 2.1 | every mutating capability has a post-condition or a named refusal | `pass` | `KNOWN_DEFECTS` is EMPTY; every id classified | `test/mutating-capability-postcondition.test.ts` 14/0 | GOAL 112/115 |
| 2.2 | the user's own prompt is never served back as the answer | `pass` | `isPromptEcho` consulted before the success path | `test/answer-echo-guard.test.ts` 8/0 | GOAL 114 |
| 2.3 | a restriction wall reaches consumers as a refusal, not an empty success | `pass` | `content_filter` + `refusal`; SSE emits it; `/prompt` `ok:false` | `test/restricted-verdict-reaches-consumer.test.ts` 6/0 | GOAL 109 |
| 2.4 | a missing result is an error, never a success carrying `"null"` | `pass` | ACP + both MCP surfaces; mutation-proven | `test/acp-call-tool.test.ts` 2/0 | GOAL 107 |
| 2.5 | a stale/mounted previous answer is never returned | `pass` | per-ask baseline; `stale` throws | `test/readback-freshness.test.ts` 3/0 | pre-existing |
| 2.6 | pool cannot overshoot its declared ceiling | `pass` | atomic reservation, released on failure | `test/pool-atomic-max.test.ts` 4/0 | GOAL 103 |

### 3. Trustworthiness of the suite itself

| # | criterion | verdict | gate | evidence | closed by |
| --- | --- | --- | --- | --- | --- |
| 3.1 | no uncounted assertions (a pin nobody counts is a pin nobody reads) | `pass` | source scan; allowlist EMPTY | `test/assertions-are-counted.test.ts` 9/0 | GOAL 108 |
| 3.2 | no exec/network call in a test can hang the suite | `pass` | every exec call timeout-bounded; children SIGKILL-bounded; `--test-timeout` set | `test/test-timeout-discipline.test.ts` 3/0 | GOAL 102 |
| 3.3 | the documented error contract matches the code, both directions | `pass` | bidirectional | `test/error-contract.test.ts` 2/0 | GOAL 91/104 |
| 3.4 | the env-knob table matches the code | `pass` | pinned | `test/env-knob-truth.test.ts` | GOAL 94 |
| 3.5 | `npx tsc --noEmit` is clean | `pass` | measured on every flip | re-run at each gate | standing |

### 4. Truth of what we tell the outside world

| # | criterion | verdict | gate | evidence | closed by |
| --- | --- | --- | --- | --- | --- |
| 4.1 | every derivable numeric claim in README/AGENTS is machine-checked | `pass` | README restates NO figure — `package.json` `scripts["test:unit"]` is the sole owner, and any figure typed in README is pinned equal to the live list; marker/runner/package ratios COMPUTED; every hand-typed suite total and `(28/28)`-style shape asserted ABSENT | `test/doc-numbers-truth.test.ts` 17/0 | GOAL 110 |
| 4.2 | every documented command works as written | `pass` | the advertised `MeRezaRezaei/ui2api-registry` **now EXISTS and is reachable** — MEASURED 2026-09-27: `index.json` on branch `master` answers **HTTP 200** with **33** entries, `private: false`, pushed 2026-09-24. This cell previously asserted the exact OPPOSITE ("does NOT exist … no registry is published, `--registry` is required"), which was true when written and is now FALSE: the earlier GOAL 116/120 round degraded the docs to match a world that has since changed, and when the registry was published the DOCS were corrected but **this file was not** — the one document an operator reads when deciding whether to ship. `test/registry-doc-truth.test.ts` 15/0 guards README/ONBOARDING/VISION/STEALTH and never read this file. Re-derive with: `curl -s -o /dev/null -w '%{http_code}' https://raw.githubusercontent.com/MeRezaRezaei/ui2api-registry/master/index.json` | test/registry-doc-truth.test.ts` | GOAL 116/120, corrected ROUND N+98 |
| 4.3 | a package/runner/manifest disagreement fails loudly | `pass` | manifest<->runner dispatch + manifest<->docs sync | `test/capability-dispatch.test.ts` 29/0 | GOAL 92/79 |

### 5. What this box cannot honestly verify

These are recorded as `unverifiable`/`blocked` on purpose. Per this project's
doctrine an unverifiable gate is NOT a pass, and pretending otherwise is the
failure mode this whole cycle exists to prevent.

| # | criterion | verdict | why |
| --- | --- | --- | --- |
| 5.1 | the FULL suite is green | `pass` | **MEASURED BY CI ON THE CURRENT HEAD — pipeline 1337, job 5482, on `e54b96b` (2026-10-03): `tests 2210 / suites 153 / pass 2188 / fail 0 / skipped 22`, plus `INTEGRATION OK`, with the test tree compiled at last. All six jobs green: build, verify, deploy, github_release, agent_reap, public_mirror. **WHY THIS ROW WAS REWRITTEN RATHER THAN LEFT: it cited pipeline 238 on `e834cbf` (2026-09-27) — evidence 205 commits STALE, and the range between contained real code including two disclosure fixes (`chromium_headless_shell` build number reaching the wire, the `WIGOLO_*` env family) and the commit that found an invalid CI key stopping every job from forming. **A readiness row whose proof predates the fixes it certifies is not evidence, it is decoration.** | CI `verify` job + `npm run test:unit` | GOAL 110, re-measured GOAL 204 |
| 5.2 | a live round-trip returns a real, DOM-read answer | `pass` | **RE-MEASURED 2026-10-03 through the RUNNING DAEMON, not a script: `POST /prompt` on 127.0.0.1:9797 returned `ok:true`, `answer:"Duck.ai said\nGPT-5.6 Luna\n\nPONG-LIVE-52\n\n2nd opinion"`, `reason:"stable"` — DOM-read, the prompt echoed back verbatim. The CONSUMER surface was verified in the same pass: `GET /v1/models` advertises exactly **2** models (`gemini`, `duckduckgo`), the answerable-only gate working as designed, and `POST /v1/chat/completions` with `stream:true` replays the finished page-read answer as SSE deltas (`"Duck.ai "`, `"said\nGPT"`, …, `"PONG-V1"`). Daemon: `ui2api-api.service` active, `GET /health` ok, 22 chatModels / 33 registryPackages / 71 vaultAccounts (68 usable). Chrome daemon live on CDP 9222 (15 procs, Chrome 152), headed on `Xvfb :99`. Prior row text preserved below. | test + live round trip | GOAL 200 |

> **Historical, superseded by the re-measurement above:** the earlier row read *MEASURED on duckduckgo with a HEADED Chrome on `Xvfb :99`: `ok:true`, `answer:"GPT-5.6 Luna\\n\\nPONG-HEADED"` … Headless returned `ok:false` / ERR_CHALLENGE for the same request — so the point of use MUST be headed.* That remains true and is still the reason the daemon runs headed; what is new is that the check now goes through the shipped HTTP surface rather than a driver script.
| 5.3 | the 22 default chat sites and 33 packaged manifests agree | `pass` | measured, not asserted: `defaultChatProfiles()` -> **22** (was 23; GOAL 147 removed `google-ai-search`, whose profile is composer-less, whose manifest declares no `*_chat` capability, and whose runner is a loginGated short-circuit — a chat model with no chat tool behind it); 33 dirs carry a `manifest.json` |

### 6. Explicitly NOT claimed

- No live browser round-trip was performed for any site in this cycle. Every
  browser-touching criterion above is proven **structurally** (the code path is
  pinned) or **not at all**, and is labelled that way.
- `ok: true` on a file upload means "the site's own attachment chip was read
  back", NOT a live model round-trip. The code says so; this file says so.
- **This gate found a real defect that a real fix had missed.** Criterion 1.6
  was recorded `pass` after GOAL 104, but it was scoped to the region GOAL 104
  had actually touched. When the gate re-derived it from the WHOLE file, it found
  32 more sites echoing internal exception text. That is recorded as criterion
  1.7 and is now closed by GOAL 117. A "passing" criterion is only as good as
  how broadly it is measured.
- The vault credential exposure is **142 of 143** vault-scope files, not one —
  74 `state.json` + 65 `accounts.json` + 3 `capabilities.json`, all 0644, and 139 of
  140 vault DIRS 0755 (a 0600 file in a 0755 dir still leaks name+size). This cell
  previously named only "the pre-existing 0644 vault snapshot"; one named file reads
  like it was measured. **The write seam is SOUND** (`session-store.ts:57-58` pins
  0700/0600; `writeVaultFile` re-chmods at `:76` because `writeFileSync`'s `mode`
  only applies at creation), and the 1-for-1 natural experiment proves it: the single
  0600 file is the ONLY vault file written since the hardening landed. So this is
  legacy residue, not a P1. `test/vault-permission-census.test.ts` 6/0 is the sensor
  — read-only, never mutates, degrades honestly with no `data/`. **The operator must
  rotate the captured sessions** (they are already world-readable, so tightening the
  mode does not un-expose them), then re-run `ui2api profile add-all --known`.

## The plan to reach `READY`

The doctrine: a publish is the gate, not the stop. So the plan is simply the
ordered list of what still stands between here and READY.

1. **GOAL 110 is DONE** — 4.1 is `pass`; every derivable numeric claim is
   machine-derived and the unassertable ones were removed.
2. **GOAL 127 is DONE** — the Chrome point of use is the dedicated `ui2api` user
   (`UI2API_CHROME_USER`, profile `/home/ui2api/.config/ui2api-chrome`, headless
   fine) and CI is GitLab (`.gitlab-ci.yml`). Both are now pinned.
3. **Re-measure this file** — the gate flips each criterion to `pass` on its own
   once the underlying fix lands, so the stored state can never drift from
   reality.
4. **Remaining criterion classes are not code work**: 5.1 needs CI to run and
   report; 5.2 needs the operator's signed-in Chrome. Both are reported to the
   operator rather than simulated.

## The exact rule the gate enforces

`READY FOR PRODUCTION` requires BOTH, and the gate recomputes this from the
criteria rather than trusting the words:

1. every criterion in sections 1-4 is `pass` (no known defect), **and**
2. the ack field below (a single line, `operator_ack` + `yes`) is set — meaning
   the operator has explicitly acknowledged 5.1 (CI green) and 5.2 (live browser
   round-trips).

Condition 2 is not a formality. `unverifiable` and `blocked` are NOT passes —
this project's own doctrine — so they cannot be silently absorbed into a green
stamp. But they are also not defects: they need a CI run and the operator's own
signed-in Chrome, not a code change. So they are a recorded, acknowledged
hand-off rather than a permanent block.

**As of this commit: condition 1 is MET (all of 1-4 pass); condition 2 is NOT
(yet).** Flipping to READY is therefore a one-line change the operator makes by
acknowledging 5.1 and 5.2 — not something the agent may do on its own.
