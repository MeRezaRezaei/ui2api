Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Three other agents work in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own: `docs/ONBOARDING.md`, `docs/TROUBLESHOOTING.md`, `docs/STEALTH.md`, `docs/AUDIT.md`, `docs/VISION.md`, `docs/ENGINE.md`, `README.md`, `AGENTS.md`.
Do NOT touch any `test/**` file, any `src/**` file, `.brain/`, `package.json`, or any CI config. If a fix needs one of those, REPORT it precisely (file:line + the exact change) instead of making it.

## BACKGROUND — two waves of defects that gates found, none of which a human reading the docs would catch

This repo has just gained a layer of gates over its own documentation and build contract, and they immediately found real rot. Your job is the remaining DOCUMENT-SIDE consequences, so that a consumer and a new agent are not told things that are false.

## FINDING 1 — the typecheck half of the written verification contract (partly done, finish it)

`npm run typecheck` is wired into BOTH CI configs and is a real gate, but the documented chain omitted it: `AGENTS.md`'s "Verification before claiming done" listed only `npx tsc --noEmit`, and so does `docs/TROUBLESHOOTING.md:124` which calls `npx tsc --noEmit` "the actual typecheck".
**`AGENTS.md` has already been fixed** (the orchestrator's edit landed) — so your work is `docs/TROUBLESHOOTING.md` plus anywhere ELSE in your files that implies `npx tsc --noEmit` is the typecheck. `AGENTS.md` also names `npm ci` nowhere in the chain; the same gate-wiring audit reported that. Check and fix.
The distinction matters and must be explained in the doc: `npx tsc --noEmit` compiles `src/` only (`tsconfig.json` includes `src/**/*.ts` and EXCLUDES `test`), while `npm run typecheck` compiles `src/` + `test/` + `scripts/`. Before the typecheck config existed, nothing under `test/` was ever compiled by anything — which is how a fixture came to omit four fields its interface declared REQUIRED and CI stayed green for two pipelines.

## FINDING 2 — the truthiness gate has stale numbers (measured, in `AGENTS.md`)

`AGENTS.md`'s "Site status" section carries a long, heavily-maintained prose census. A new gate, `test/ci-contract-knob-cites.test.ts`, now parses `AGENTS.md`, and a sibling wave already corrected 38 `read at` cites. Your job is the PROSE NUMBERS, not the cites. Specifically, these were measured as wrong or stale and I want you to verify and fix each with a DERIVED value, not a typed one:
- The chat surface is **22** ids, not 23 (measured three ways: `defaultChatProfiles()`, `scripts/measure-function-map.mjs`, and a real daemon's `/v1/models` with no browser). `google-ai-search` was removed because its profile is composer-less, its manifest declares no `*_chat` capability, and its runner is a loginGated short-circuit — a chat model with no chat tool behind it. A doc fold already fixed `AGENTS.md:345`'s "23 sites" line; **sweep the rest of your files for any other 23.**
- The default chat set is **10 builtins + 12 packaged**. The old prose hand-typed "11 builtins", which is why it was wrong. Do not reintroduce a hand-typed split — derive it.
- `capabilities/` is **34 dirs, 33 packages**, and exactly one dir lacks a manifest (`hunyuan-yuanbao`, deliberately skipped). Assert the identity, not just the count: a renamed excuse keeps the count right.
- `test:unit` now names **106 files**. `README.md`'s claim was already bumped by the orchestrator; verify it and check for any other test-count claim.
- **The full-suite total is the one number you must NOT state.** `AGENTS.md` says in so many words that no suite total is claimed there and every dated fold-log count is history, not a current total — because the files hold 3 and 2 literal `test(` calls and generate the rest from loops, so a hand-typed total is unverifiable and can only rot. **Respect that: do not add or "refresh" a suite total anywhere.** If you find one presented as current, say so and leave it or remove it — do not replace it with a new number.

## FINDING 3 — the contradiction between two capability surfaces (the one that would actually mislead a consumer)

A wave found that `invalid_json` and `payload_too_large` were declared but unreachable, and fixed them: a malformed body now answers **400 `invalid_json`** instead of a bare 500 `internal_error`, and an oversized body answers **413 `payload_too_large`** before the socket is destroyed. Search your files for any table, list or sentence describing the daemon's error/refusal surface and check it against the NEW truth:
- Is there a documented list of refusal codes / HTTP status mapping? If so, does it now match, and does it include the two codes with their CORRECT statuses (400 and 413)?
- `test/error-contract.test.ts` scrapes the `{ code: "..." }` literals and a status out of the source by source-grep — read that file to learn the shape the code must keep, then check the docs agree with it.
- **Never state a code the daemon does not emit, and never document a status the daemon does not answer.** That is this project's core red line: nothing advertised may be unreachable.

## METHOD
For EVERY number or claim you write: derive it from the code or measure it, and put the re-derivation command in the doc where the file's style allows. A bare claim about the world rots — which this repo proved twice today (a registry that HAS existed since 2026-09-24 while three docs said it did not, and 38 stale line cites).
Be careful: `test/ci-contract-doc-commands.test.ts` and `test/ci-contract-knob-cites.test.ts` (NOT yours) parse your files and will fail on a doc path or command that does not exist. So every `npx tsx src/cli.ts …` command and every `src/…` path you write must resolve.

## RULES
- Never state a fact you did not measure or derive.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages. A shorthand stage once swept four in-flight agents' files into my commit.
- Do not change the `.brain/` records.

## VERIFY — report REAL numbers
- `npm run check:verbatim` and `npm run check:verbatim:goals` → pass.
- `npx tsx --test --test-timeout=120000 test/ci-contract-doc-commands.test.ts` and `… test/ci-contract-knob-cites.test.ts` → real `tests`/`pass`/`fail` (both are 11 today).
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- Each derived number, with the command that produced it.

## REPORT BACK
- Every number you corrected: file:line, old → new, and the command that derives it.
- Any further stale count or false claim you found in your files that I did not list — this is the most valuable part of your report.
- Finding 3: the documented error surface before and after, and whether it now matches the code.
- Confirmation you did NOT add a suite total anywhere.
- The reports for changes you need in files you do not own (file:line + exact change).
- check:verbatim results, both gate results, both tsc results.
