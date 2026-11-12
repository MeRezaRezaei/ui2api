READ-ONLY AUDIT of /home/me/Documents/projects/ui2api (TypeScript, node:test). You must NOT modify, create, or delete ANY file. No git commands. No full test suite. No browser. No writes to data/. You MAY spawn subagents (L3) with the same rules.

## The question you answer (one question, exhaustively)
This project's rule is "never fabricate". Its gates are structural. The specific gap: **capabilities the DOCS call `verified` but whose verification is backed only by a hand-written markdown evidence blob, with NO test in test/ keyed to the capability's OUTPUT.**

## Where "verified" is claimed — find ALL of them
Search exhaustively for the word `verified` / `VERIFIED` (case-insensitive) in:
- AGENTS.md, README.md, docs/ (docs/VISION.md, ENGINE.md, STEALTH.md, AUDIT.md, TROUBLESHOOTING.md, ONBOARDING.md, WIGOLO_BYPASS.md, GIT_WIRING.md — whatever exists)
- capabilities/README.md, capabilities/provider-catalog.md, capabilities/CAPTURE-RUNBOOK.md
- capabilities/<site>/CAPABILITIES.md, capabilities/<site>/metadata.json, capabilities/<site>/manifest.json, capabilities/<site>/session.lock.json, capabilities/<site>/recipes/*.json
- src/capabilities/*.ts header comments (they carry "honest not-yet-live stub" / "live-verified" annotations)
- .brain/ if readable (verbatim-goals.md etc.) — read-only
- src/profile/profile.ts, src/prompt/registry.ts comments
Also check `test/site-status-truth.test.ts` and `test/doc-numbers-truth.test.ts` and `test/generated-doc-truth.test.ts` and `test/session-lock-honesty.test.ts` — these appear to police doc claims; report EXACTLY what each one enforces (is it wiring/structure, or output?).

## For each capability the docs mark `verified` / `live-verified` / `VERIFIED`, report:
- capability id + site
- where the claim lives (file:line), quoted
- is there ANY test in test/ whose assertion is keyed to that capability's OUTPUT (the answer text / the row list / the returned data shape)? Search by capability-id string across test/ and by any test importing the runner.
- or is the "verification" only a markdown evidence sentence (a dated proof, a console transcript pasted into prose, a "proof PASS 11462" number)? Quote it.
- verdict: `output-backed` / `wiring-only` / `prose-only`

## Also report
- Which tests currently police honesty generally (list file + what it actually asserts in one line each). Pay attention to test/no-fabricated-traffic.test.ts, test/mutating-capability-postcondition.test.ts, test/no-internal-error-echo.test.ts, test/mutation-readback-truth.test.ts, test/capability-allowlist.test.ts, test/status-honesty.test.ts, test/capability-inventory.test.ts, test/restriction-markers.test.ts, test/no-recipe-visibility.test.ts.
- Whether any EXISTING test would FAIL if a runner's `ok:true` path returned an empty/placeholder answer. This is the crux — answer yes/no per gate with the code reason.

## DELIVERABLE — ONLY compact markdown:
A) Table: `capability | site | claim location (file:line) | claim kind (live-verified/prose/stub) | output-backed? | verdict`
B) "PROSE-ONLY VERIFIED" list — the capabilities whose verification is a markdown sentence with no output-keyed test. This is the headline.
C) "EXISTING HONESTY GATES" — file + one line on what it actually asserts + whether it can catch an empty-as-success.
D) Anything you could not measure and why.
