Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. One other agent works in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY: `src/cli.ts`, `capabilities/deepseek/manifest.json`, `capabilities/deepseek/recipes/`, `src/hub/mirror.ts`.
You may create `test/mirror-*.test.ts` and `test/cli-*.test.ts` ONLY if those exact filenames do not already exist.
Do NOT touch `src/registry/**`, `src/hub/api.ts`, `src/hub/store.ts`, `src/hub/ui.ts`, `src/runtime/session-lock.ts`, any existing `test/**` file, any `docs/**` file, `AGENTS.md`, `README.md`, `.brain/`, `package.json`, or any CI config. If a fix needs one of those, REPORT file:line + the exact change.

## FOUR ITEMS — three are yours to fix, one is a judgement call

**1. `src/cli.ts` prints unvalidated third-party claims as bare fact.** Around line 517:
```ts
console.log(`Installed ${host} v${result.version} (${result.trust}) -> ${result.dir}`);
```
`result.trust` and `result.version` come from a REGISTRY INDEX — a stranger's JSON — and are printed as if verified. An operator reading that line has no way to know the provenance. **This is the repo's core red line: nothing claimed may be unverified.** Make the provenance visible, matching the voice the repo already uses for unverified things (`unverified-candidate`, `registry-claims-trust`). Do not remove the information — the operator needs it — just stop presenting it as fact.

**2. `capabilities/deepseek/manifest.json` — `"recipe": ""` is a DATA bug, now merely tolerated.**
For `deepseek_web_search` the manifest declares `"recipe": ""`: a live DOM toggle described inline, and there genuinely is no recipe file (the other three deepseek capabilities use `null`). An earlier agent made `install.ts` tolerate the empty string so the shipped package installs again — the right call, because the install seam and the serve seam (`src/prompt/registry.ts` contains ZERO occurrences of `recipe` and serves deepseek fine) simply disagreed about what `""` means. **Now normalise the data too.** Before changing it, check both directions: `validate-registry.mjs:114-118` calls a recipe file "orphan" when unreferenced, and `install.ts` reads these strings to drive a NETWORK REQUEST before `validManifestCapability` runs. If normalising changes behaviour anywhere, say exactly where.

**3. `src/hub/api.ts:84` has a DEAD `"latest"` sentinel — report and implement in `mirror.ts`.** Nothing writes `latest.json`: `git grep latest.json` returns 0 hits, and the mirror writes `<version>.json`. So a package that is in the MIRROR but not in the local store 404s **indistinguishably from a package that is in neither** — and a refusal that does not name its cause is a defect class this repo has already fixed twice today. You own `mirror.ts`, not `api.ts`, so: **argue whether the sentinel should get a writer or be dropped, and implement the half you own.** If you implement the writer, the value it writes must be DERIVED from the versions actually published, never typed. If you conclude the sentinel should be dropped instead, say so precisely and report the `api.ts` line the orchestrator must remove.

**4. `src/cli.ts` also hardcodes the `UI2API_PROMPTD_TOKEN` name** where the repo exports a name constant that **nothing imports except a test**. That is the "hand-typed where a derivation exists" shape this repo has been closing all day. You own `cli.ts`, so fix that half and import the constant. Report the other half (`src/prompt/http.ts`, which hardcodes the same name) with the exact change — you do not own it.

## RULES
- **Never present an unverified third-party claim as a fact.** That is the entire point of item 1.
- Never fabricate a version, a trust level, or a package's existence.
- Do NOT weaken or delete any existing assertion. Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- New pins inside real top-level `test(...)` — never inside a bare `describe` body (this repo's rule: a pin nobody counts is a pin nobody reads).
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not start any daemon. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages. A shorthand stage once swept four in-flight agents' files into my commit.
- New test files must be reported so I can wire them into `scripts["test:unit"]` — I own `package.json`, and a gate no script runs is a gate that does not exist.

## VERIFY — report REAL numbers
- Re-measure each item before fixing. **If a premise is wrong, say so** — agents in this run reported false premises and that was worth more than the fix.
- `npx tsc --noEmit`, `npm run typecheck`, `npm run build` → all clean.
- Each new gate: real `tests`/`pass`/`fail` + a mutation red output on a real file.
- Every existing test covering your files, individually, with real counts.
- `npm run check:verbatim` and `npm run check:verbatim:goals` → pass.

## REPORT BACK
- Per item: re-measured or refuted, then fixed or argued. Lead with the measurements.
- The `"latest"` decision, argued, and which half you implemented.
- The `recipe: ""` normalisation and every behaviour it could touch.
- Every new test file named, for wiring.
- Mutation proofs with real output, restoration proof.
- All counts, all three build configurations, both verbatim gates.
- Anything that contradicts this brief.
