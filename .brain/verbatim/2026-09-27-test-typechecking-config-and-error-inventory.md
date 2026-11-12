Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Other agents are working in the same tree concurrently — you may create `tsconfig.test.json` and edit `package.json` ONLY, and you must NOT edit any file under `src/` or `test/`. Report before touching anything else.

## THE FINDING YOU ARE ADDRESSING (verified by a prior read-only audit; re-verify it yourself)

GitLab CI is red because tests asserted verdicts while silently probing the REAL host instead of their injected seams. The concrete instance: `src/runtime/requirements.ts:410-411` reads
```ts
const missingLibs = (deps.missingSharedLibraries ?? defaultMissingSharedLibraries)(libs);
const fonts       = (deps.fontCount ?? defaultFontCount)();
```
and the test fixture `makeDeps()` in `test/requirements.test.ts` did NOT inject those two fields, so the real `ldconfig -p` / `fc-list` ran. It passed on the author's machine (933 fonts, all GTK/NSS/GBM libs) and failed on a bare CI runner.

The deeper problem is that **nothing can catch that class of mistake**:
- `tsconfig.json` is the ONLY tsconfig in the repo, and it has `"include": ["src/**/*.ts"]` and `"exclude": ["node_modules","dist","test"]`. So NOTHING under `test/` is ever typechecked.
- `RequirementsDeps` declares `missingSharedLibraries` and `fontCount` as REQUIRED fields, yet the fixture omits them — a hole that would be a compile error if `test/` were typechecked, and is completely invisible today.
- `package.json` has exactly one `tsc` invocation (`"build": "tsc -p tsconfig.json"`). There are zero `// @ts-check` directives. Neither `.gitlab-ci.yml` nor `.github/workflows/ci.yml` runs any typecheck beyond `npm run build`.
- Consequence: `npx tsc --noEmit` exits 0 both with and without the bug. A forgotten seam is invisible until CI runs it on a different machine.

## YOUR TASK

1. **Re-verify the claim by exhaustion**, not assumption: confirm there is only one tsconfig (`find . -name 'tsconfig*.json' -not -path './node_modules/*'`), confirm the exclude set, grep `package.json` for every `tsc` invocation, grep `test/` and `src/` for `@ts-check`, and read both CI configs to confirm neither typechecks `test/`. State your evidence.
2. **Create `tsconfig.test.json`** that extends the base config and typechecks the tests:
   - `"extends": "./tsconfig.json"`,
   - `"include": ["src/**/*.ts", "test/**/*.ts", "scripts/**/*.ts"]` (verify whether `scripts/` is TypeScript before including it; if it is JS or pulls in unavailable types, leave it out and say why),
   - `"compilerOptions": { "noEmit": true }` — it is a typecheck, not a build,
   - copy across whatever `compilerOptions` the base config sets that matter for test files (check `strict`, `module`/`moduleResolution`, `target`, `types`, `esModuleInterop`, `skipLibCheck`, `lib`) so the tests are checked under the SAME rules as `src/`, not a laxer set. Read `tsconfig.json` first and mirror it deliberately.
3. **Run it and report the COMPLETE error inventory.** This is the single most valuable output of your task: the type errors that already exist in `test/` ARE the machine-derived inventory of un-injected seams and wrong fixture shapes — the exact backlog that has been invisible until now. Produce:
   - the total error count,
   - a grouped table: `file` | `count` | the distinct error codes/messages (deduplicated, not every line),
   - your judgement, per group, of whether each error is (i) a genuine un-injected seam / wrong fixture shape — the disease we are hunting, (ii) a trivial type annotation gap, or (iii) a real bug in `src/` that the tests merely exposed,
   - specifically flag any error that corresponds to a `*Deps` / `*Options` / context object literal in a test that is missing a field the interface requires. Those are the landmines.
   Do NOT fix any of them. Other agents are editing test files right now and your fixes would collide. The inventory is the deliverable.
4. **Add a `"typecheck"` script to `package.json`** that runs the new config (e.g. `"typecheck": "tsc -p tsconfig.test.json"`), matching the existing script style. Place it next to `build`. DO NOT wire it into `.gitlab-ci.yml` or `.github/workflows/ci.yml` yet — wiring a red typecheck into CI before the backlog is fixed would break the pipeline, and that sequencing decision is not yours. Report the exact line you would add to each CI file so it can be wired after the backlog is cleared.
5. Verify your own work: confirm `npx tsc -p tsconfig.test.json` runs and produces the inventory, and confirm `npx tsc -p tsconfig.json` (the existing build config) STILL exits 0 — you must not have broken the existing build.

## CONSTRAINTS
- Do NOT edit any file under `src/` or `test/`. Do NOT fix the errors you find.
- Do NOT weaken compiler strictness (do not add `strict: false`, `"noImplicitAny": false`, or a broad `// @ts-ignore` mass-application) to make the typecheck pass. The point is to SURFACE the backlog, not hide it.
- Do NOT commit.
- Do NOT run the test suite, do not launch a browser, do not start any daemon.

## REPORT BACK
- Your re-verification evidence (the exact commands and what they printed).
- The exact `tsconfig.test.json` you created and WHY each option is what it is (mirroring the base config deliberately).
- The complete grouped error inventory as specified in (3), with your per-group judgement.
- The exact CI lines you would add (not applied).
- Confirmation the existing `tsc -p tsconfig.json` build still exits 0.
