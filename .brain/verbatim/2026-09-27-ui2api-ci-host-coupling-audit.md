Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). READ-ONLY AUDIT — you must NOT edit, create or delete any file, and must NOT commit. Report findings only. Other agents are working in this same tree; do not touch their files.

## CONTEXT — the disease, measured, not hypothetical

GitLab CI job 374 is RED on the current HEAD 61ab1e1. Root cause: in `src/runtime/requirements.ts:400-427` the `display-stack` check reads FOUR host probes behind a dependency-injection pattern:
```ts
const missingLibs = (deps.missingSharedLibraries ?? defaultMissingSharedLibraries)(libs);  // :410
const fonts       = (deps.fontCount ?? defaultFontCount)();                                 // :411
const has         = deps.hasBinary ?? defaultHasBinary;                                     // :412
const display     = deps.displayUsable ?? defaultDisplayUsable;                             // :435
```
A test fixture (`makeDeps` in `test/requirements.test.ts`) injected only `hasBinary` and `displayUsable`, so the other two fell through to the REAL `ldconfig -p` / `fc-list` probes. The check passed on the developer machine (933 fonts, all GTK/NSS/GBM libs installed) and FAILED on a bare CI runner, flipping dependent packages to `on-hold` (CI: `{ready:0, working:0, on-hold:4}` where the test expected `{ready:2, working:1, on-hold:0}`). A previous commit "fixed" two of the four seams and shipped; the bug survived to CI.

Two structural enablers you must investigate:
1. `deps.X ?? defaultX` where the interface field is declared REQUIRED makes the fallback look intentional — a reader trusts it.
2. **`tsconfig.json` has `"exclude": ["node_modules","dist","test"]`** — nothing under `test/` is ever typechecked, so a fixture that omits a required field produces ZERO type error, and `npx tsc --noEmit` (which only covers `src/**/*.ts`) stays green while the hole is live.

## YOUR TASK — find every OTHER instance of this disease across the repo

1. **Un-injected seams.** Grep `src/**/*.ts` for the optional-injected pattern (`deps.X ?? default...`, `|| default...`, `?.` with a real-probe fallback). For each hit report: `file:line`, the interface field, whether the interface declares it optional or required, and — the decisive question — whether EVERY test fixture under `test/**` that constructs that deps object actually injects it. A field that is `??`-defaulted AND omitted by a fixture is a LIVE HOST PROBE; list those first and most prominently.

2. **Tests reading the real host.** Under `test/**`, find every place that touches the real machine where a fixture appears intended: `execSync`/`spawnSync`/`child_process`, `fs.existsSync`/`readFileSync` of real paths, `os.userInfo()`, `os.homedir()`, `process.env` host state, network/`http` calls, or dependence on installed packages, fonts, locales/timezone, CPU/arch, a display, or a running daemon. Distinguish DELIBERATE integration tests (explicitly marked, spawn a real browser on purpose) from ACCIDENTAL coupling in a test that appears to intend a hermetic fixture.

3. **Assertions that depend on the developer's box.** Machine-dependent expectations CI cannot satisfy: counts of installed sites/packages, available binaries, "at least one" guards that depend on `data/` (which is GITIGNORED and therefore ABSENT in a clean CI checkout — this exact class already bit the repo once in `test/session-lock-honesty.test.ts`, which required the operator's captured vault), filesystem case sensitivity, `os.homedir()`, non-root vs root behaviour, /dev/shm, different libc.

4. **Typecheck coverage.** Confirm the tsconfig exclude set, and search for any OTHER tsconfig*.json, any `tsc -p test/...` script in `package.json`, or `// @ts-check` that might typecheck `test/**`. State plainly: **is there ANY gate today that would catch a missing required fixture field?** If no, that is the single most important finding of your report — say so unambiguously.

5. **Stale expectations.** Any test whose expected values were derived from a run on the developer's machine rather than derived from the code. (The repo already fixed one: an `isRequestShape` assertion matching a wording that no longer existed, so capability-only `/prompt` callers got a 500 instead of an actionable 400.)

6. **Missing suite membership.** `package.json`'s `test:unit` script names test files explicitly (a previous goal found 6 files missing from it, so their gates never ran in CI). Verify the list is complete against what is actually in `test/` — any file on disk that no script and no CI config ever runs is a dead gate.

METHOD: grep/rg aggressively across `src/` and `test/`; read the code you cite. Read-only commands only (`npx tsc --noEmit`, grep, cat, git show) are fine. Do NOT run the test suite, do NOT launch a browser, do NOT start any daemon, do NOT modify anything.

## DELIVERABLE — worst-first
Each item: `SEVERITY (CI-LANDMINE = will fail on a bare runner / PROBABLE / COSMETIC)` — `file:line` — one-sentence mechanism — the minimal fix.
Then a short **"patterns to pin"** section: which findings should be gated mechanically and how (e.g. a pin that derives the seam list from the code instead of hardcoding it, a ban on real-host probes in unit tests, adding `test/` to a typecheck config). Be precise and skeptical. Cite only lines you actually read, and say explicitly if a category is empty rather than padding the report.
