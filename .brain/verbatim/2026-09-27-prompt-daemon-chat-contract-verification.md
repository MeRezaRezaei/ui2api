Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. One other agent works in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY: `src/prompt/http.ts`, `src/prompt/registry.ts`, `src/prompt/openai.ts`, `src/prompt/daemon.ts` if it exists, and you may create `test/daemon-*.test.ts` / `test/registry-*.test.ts` ONLY if those exact filenames do not already exist.
Do NOT touch `src/cli.ts`, `src/registry/**`, `src/hub/**`, `src/runtime/**`, `capabilities/**`, any existing `test/**` file, any `docs/**` file, `AGENTS.md`, `README.md`, `.brain/`, `package.json`, or any CI config. If a fix needs one of those, REPORT file:line + the exact change.

## CONTEXT — the daemon is what a consumer actually talks to, and three of its guarantees are unverified

A run of parallel audits found, in the files you own, three things that are declared but not provably true. The project's core red line: **nothing advertised may be unreachable, and nothing claimed may be unverified.** Each of these is an advertised guarantee:

**1. `src/prompt/http.ts` hardcodes the `UI2API_PROMPTD_TOKEN` name** where the repo exports a name constant that **nothing imports except a test**. `src/cli.ts` was just fixed to import it; yours is the other half. Same shape as today's other derivations: a hand-typed string where a constant exists. Fix it.

**2. THE `/v1` SURFACE IS ADVERTISED BUT NOT FULLY GATED.** `GET /v1/models` and `POST /v1/chat/completions` are the OpenAI-compatible surface, and the registry emits `chat.model` only on driveable packages precisely so a consumer never sees a model the daemon will not serve. Verify, by measurement:
   - every id `GET /v1/models` lists is actually servable by `POST /v1/chat/completions` (drive it over loopback, no browser);
   - an id that is NOT on the models list gets the named refusal (`unknown_model`) rather than a generic 404 or a 500;
   - `chat.model` appears on `/registry` for exactly the packages `/v1/models` lists — no more, no fewer. A drift here means a consumer materializes a provider that 404s on first use, which is the exact failure the `chat.model` gate exists to prevent.
   Then PIN the agreement. Note the pin must test **agreement in both directions** and hardcode NO direction, because a pin that hardcodes one world-state is a snapshot, not a contract — that mistake was made and fixed twice today.

**3. THE `defaultChatSurface()` GATE NOW HAS THREE IMPLEMENTATIONS OF "what is chat".** Recent work derived `ChatSurfaceEntry.status` (it had been hardcoded `"builtin"`, and two implementations disagreed on 4 of 22 ids). Check whether the OTHER surfaces — `/sites`, `prompt --sites`, `/registry`'s `chat.model`, the `profilesById` the daemon accepts, and `/v1/models` — all now agree, **by measurement rather than by reading**, and whether any remaining place re-derives the same question independently. If two remain, the fix is one shared predicate plus pins, not a second derivation.

**4. AND ONE MORE, reported but not owned:** `src/prompt/registry.ts` contains ZERO occurrences of `recipe`, yet `install.ts` reads manifest `recipe` strings to drive a NETWORK REQUEST before validating them. So the manifest declares a field the serve seam does not read. Establish what `recipe` actually DOES in the serve path — if it does nothing, that is a field advertised and unread, which is the red line in its quietest form; say so with evidence and decide whether it should be honoured or dropped.

## RULES
- **Never fabricate a result.** Drive the daemon over loopback; do NOT launch a browser for any of this.
- Do NOT weaken or delete an existing assertion. Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- New pins inside real top-level `test(...)` — never inside a bare `describe` body (this repo's rule: a pin nobody counts is a pin nobody reads).
- Do not run the full suite (CI runs it in the background). Do not start any daemon. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages. A shorthand stage once swept four in-flight agents' files into my commit.
- New test files must be reported so I can wire them into `scripts["test:unit"]` — I own `package.json`.

## VERIFY — report REAL numbers
- The three measurements, with the commands and the real counts.
- `npx tsc --noEmit`, `npm run typecheck`, `npm run build` → all clean.
- Each new gate: real `tests`/`pass`/`fail` + a mutation red output.
- Every existing test covering your files, individually, with real counts.
- `npm run check:verbatim` and `npm run check:verbatim:goals` → pass.

## REPORT BACK
- **Each measurement, then the fix.** Lead with the numbers, especially any DISAGREEMENT you find between the chat surfaces.
- The `recipe` finding: what it does, with evidence, and your decision.
- Every new test file named, for wiring.
- Mutation proofs with real output.
- All counts, all three build checks, both verbatim gates.
- Anything that contradicts this brief — an agent in this run was given a false premise and reporting that was worth more than the fix.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
