Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. One other agent works in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY: `src/cli.ts`, `capabilities/deepseek/manifest.json`, `capabilities/deepseek/recipes/`, `src/hub/mirror.ts`, and you may create `test/mirror-*.test.ts` and `test/cli-*.test.ts` that do not already exist.
Do NOT touch `src/registry/**`, `src/hub/api.ts`, `src/hub/store.ts`, `src/hub/ui.ts`, any existing `test/**` file, any `docs/**` file, `AGENTS.md`, `README.md`, `.brain/`, `package.json`, or any CI config. If a fix needs one of those, REPORT file:line + the exact change.

## FOUR REPORTED ITEMS — three are yours to fix, one is a judgement call

**1. `src/cli.ts:517` prints unvalidated third-party claims as bare fact.**
```ts
console.log(`Installed ${host} v${result.version} (${result.trust}) -> ${result.dir}`);
```
`result.trust` and `result.version` come from a REGISTRY INDEX — third-party data — and are printed as if verified. The suggested shape was `Installed … (registry-claims-trust: X — not verified)`. **This is the repo's core red line**: nothing claimed may be unverified, and nothing advertised may be unreachable. An operator reading that line has no way to know the value came from a stranger's JSON. Decide the honest wording and make the provenance visible, matching the voice the repo already uses elsewhere for unverified candidates (`unverified-candidate`, `registry-claims-trust`).

**2. `capabilities/deepseek/manifest.json:98` — `"recipe": ""` is a DATA bug, now only tolerated.**
An earlier agent made `install.ts` tolerate it so a shipped package would install again, but the underlying data is wrong: `deepseek_web_search` is manifest-described and there is genuinely no recipe file, while the other three deepseek capabilities use `null`. The suggested normalisation is `null`. **Decide and do it** — but note `validate-registry.mjs:114-118` calls a recipe file "orphan" when unreferenced, and `install.ts` reads these strings to drive a NETWORK REQUEST before `validManifestCapability` runs, so check both directions before you change it. If normalising would change behaviour anywhere, say exactly where.

**3. `src/hub/api.ts:84` has a DEAD `"latest"` sentinel.** Nothing writes `latest.json` — `git grep latest.json` returns 0 hits, and the mirror writes `<version>.json`. So a package that is in the mirror but not in the local store 404s, **indistinguishably from a package that is in neither**. The two options are: write `latest.json` in `mirror.ts`, or drop the sentinel. **Argue which is right and implement it.** The argument to weigh: `"latest"` is a convenience a human wants (what is the newest published version?), and a 404 that means two different things is exactly the "refusal that does not name its cause" failure this repo treats as a defect. If you implement the writer, the value it writes must be DERIVED from the versions actually published, not typed.

**4. NOT YOURS, but report it precisely:** `src/cli.ts` also hardcodes the `UI2API_PROMPTD_TOKEN` name at `:534`-ish while the repo exports a name constant that nothing imports except a test. You own `cli.ts`, so FIX that half, and report the other half (`src/prompt/http.ts`) with the exact change.

## RULES
- **Never present an unverified third-party claim as a fact.** That is the whole point of item 1.
- Never fabricate a version, a trust level, or a package's existence.
- Do NOT weaken or delete any existing assertion. Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- New pins inside real top-level `test(...)` — never inside a bare `describe` body (this repo's rule: a pin nobody counts is a pin nobody reads).
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not start any daemon. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages. A shorthand stage once swept four in-flight agents' files into my commit.
- New test files must be reported so I can wire them into `scripts["test:unit"]` — I own `package.json`.

## VERIFY — report REAL numbers
- Re-measure each item before fixing. **If a premise is wrong, say so** — agents in this run reported false premises and that was more valuable than the fix.
- `npx tsc --noEmit`, `npm run typecheck`, `npm run build` → all clean.
- Each new gate: real `tests`/`pass`/`fail` + a mutation red output on a real file.
- Every existing test covering your files, individually, with real counts.
- `npm run check:verbatim` and `npm run check:verbatim:goals` → pass.

## REPORT BACK
- Per item: re-measured or refuted, then fixed or argued. Lead with the measurements.
- The `"latest"` decision, argued, and what you implemented.
- The `recipe: ""` normalisation and every behaviour it could touch.
- Every new test file named, for wiring.
- Mutation proofs with real output, restoration proof.
- All counts, all three build configurations, both verbatim gates.
- Anything that contradicts this brief.
