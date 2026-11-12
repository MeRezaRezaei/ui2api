Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Another agent may work in the same tree.

## YOUR FILES — edit ONLY these
`src/prompt/http.ts`, `src/prompt/registry.ts`, `src/prompt/openai.ts`, plus NEW test files named `test/v1-surface-agreement.test.ts` and `test/recipe-field-truth.test.ts`.
Do NOT edit any other file. Do NOT edit `src/cli.ts`, `src/registry/**`, `src/hub/**`, `src/runtime/**`, `capabilities/**`, `test/registry.test.ts`, `test/capability-dispatch.test.ts`, `test/chat-surface-merge.test.ts`, or any docs, `AGENTS.md`, `README.md`, `.brain/`, `package.json`, or CI config. If you need a change in one of those, report it in your answer instead of making it.

## WORK IN THIS ORDER, and do not skip ahead

An earlier attempt at this task produced no result. Work in small verified steps and commit nothing: make ONE change, verify it, then move on. If you run low on time or context, leave the tree in a verified state and say what is done versus not — a partial verified result is worth far more than a complete unverified one.

## THE THREE ITEMS

**1. One hardcoded name.** `http.ts` writes the string `UI2API_PROMPTD_TOKEN` directly, while the repo exports a name constant that nothing imports except a test. `src/cli.ts` was already changed to import the constant, so yours is the other half of the same fix. Import it.

**2. The `/v1` surface — measure agreement, then pin it.** `GET /v1/models` and `POST /v1/chat/completions` are the OpenAI-compatible surface. The registry deliberately emits `chat.model` only on driveable packages so a consumer is never offered a model the daemon will not serve. Establish by MEASUREMENT, driving a real daemon over loopback (no browser):
   - every id `/v1/models` lists is actually servable by `/v1/chat/completions`;
   - an id NOT on the list gets the named `unknown_model` refusal, not a generic 404 and not a 500;
   - `chat.model` appears on `/registry` for exactly the packages `/v1/models` lists — no more, no fewer.
   Then pin that agreement. **The pin must check both directions and must not hardcode which way round it is.** A pin that hardcodes one world-state is a snapshot, not a contract — that mistake has been made and fixed twice in this repo already, and it is why the registry doc-truth pin was rewritten.

**3. A manifest field nobody reads.** `src/prompt/registry.ts` contains zero occurrences of `recipe`, yet the install path reads each manifest's `recipe` string to decide which file to FETCH, before the capability is validated. So a package declares a field the serve path ignores, and that declaration currently drives a network request. Establish what `recipe` actually does at serve time. If it does nothing there, that is a field advertised and unread — the project's core red line ("nothing advertised may be unreachable") in its quietest form. Say what you measure, and pin what you find so it cannot drift silently. If it IS read somewhere, name the exact site.

## RULES
- Never fabricate a result. Drive the daemon over loopback; do not launch a browser for any of this.
- Do not weaken or delete an existing assertion, and do not weaken any compiler setting. `npm run typecheck` must stay at 0 errors.
- New pins go in real top-level `test(...)` calls, never inside a bare `describe` body — this repo's rule is that a pin nobody counts is a pin nobody reads.
- Do not run the full test suite; CI runs it in the background. Do not start any daemon. Do not commit.
- Do NOT run `git add`. I stage the commits; a shorthand add once pulled another agent's unfinished work into my commit.
- Tell me the names of any new test files so I can add them to the test list in `package.json`.

## VERIFY — report real numbers
- The three measurements with the commands and real counts.
- `npx tsc --noEmit`, `npm run typecheck`, `npm run build` — all clean.
- Each new pin: real tests/pass/fail, plus evidence it goes red when you break the thing it checks.
- The existing tests that cover the files you changed, run individually, with real counts.
- `npm run check:verbatim` and `npm run check:verbatim:goals` — both pass.

## REPORT BACK
- Each measurement, then the fix, with the numbers first.
- The `recipe` finding: what it does, measured, and your decision.
- New test file names for wiring.
- Red-output evidence for each pin.
- All counts, all three build checks, both verbatim gates.
- Anything in this brief that turned out to be wrong.
