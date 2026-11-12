Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Four other agents are working in this SAME tree concurrently — you own EXACTLY these nine files and must not touch any other:
  test/browser-session-account.test.ts, test/error-contract.test.ts, test/profile-add-all.test.ts,
  test/profile-ingest.test.ts, test/profile-scan.test.ts, test/function-doc-truth.test.ts,
  test/xhost-capture.test.ts, test/production-readiness-gate.test.ts, test/function-api-ui-closure.test.ts

## THE HEADLINE TASK — one root cause behind 10 of the 13 errors in your files

`npm run typecheck` (new; nothing under `test/` was ever compiled before) reports **TS2554 `Expected 1 arguments, but got 2`** in ten places, all of the form:

```ts
const re = /…/;
const m = re.exec(docSrc, { timeout: 120000 });   // ← 2nd arg
```

**`RegExp.prototype.exec` takes ONE argument.** The standard library says so. At runtime today the second argument is silently ignored — verified: `node -e 'console.log(/a/.exec("a",{timeout:5}))'` → `["a"]` — so nothing is currently broken. But these calls are relying on an undocumented arity, and the typechecker is right that it is wrong.

**Your first job is to find out WHY the typechecker sees 2 parameters when the stdlib declares 1.** Before touching any call site, establish the cause:
1. `find . -name 'tsconfig*.json' -not -path './node_modules/*'` and read every one. Check `compilerOptions.lib` and `compilerOptions.types` — if `lib` is missing or set to something unusual, or a `@types/*` package augments globals, the resolution could differ.
2. `grep -rn 'RegExp' src/ test/ scripts/ --include=*.ts --include=*.mjs --include=*.mts` — look for any `declare global`, any `interface RegExp`, any `RegExp.prototype.exec = ...` patch, or any module augmentation.
3. Check `node_modules/@types/node` for a RegExp augmentation.
4. Check whether the repo has a custom setup/imports file (grep for `--import`, `--loader`, `tsx` config, any `globals.d.ts`).

**If you find a REAL augmentation in this repo that patches a built-in, that is the headline finding and it outranks everything else in this brief** — report it above all else and explain it fully. A repo that silently patches `RegExp.prototype.exec` would affect every regex in the codebase, including production code.

**If you find no augmentation**, the second argument is simply a mistake that happens to be inert. Then make ONE uniform decision and apply it consistently across all ten sites:
- **Preferred:** remove the ignored second argument. It does nothing today, and deleting it removes the reliance on a non-existent API entirely.
- Only if you find the second argument IS load-bearing in some way (verify before assuming it is inert — check whether anything monkey-patches `exec` to honour it) should you instead add one clearly-commented ambient declaration.
- **Never** leave ten divergent `as any` casts. That trades a loud type error for a silent lie.

Whatever you choose, it must be uniform and must be explained in your report. If you conclude the second argument is genuinely load-bearing, say so with the evidence and choose accordingly.

## The other 3 errors in your files

### `test/function-doc-truth.test.ts:12` — TS7016
`Could not find a declaration file for module '../scripts/measure-function-map.mjs'`. The `.mjs` has JSDoc types but no `.d.ts`, and `allowJs` is off. Options: a small `scripts/measure-function-map.d.mts` declaration file, or enabling `checkJs`/`allowJs` for scripts only. **Prefer an explicit declaration file** — it documents the measure() contract, which is the thing other gates depend on. Note `measure()` is imported by this truth gate, and the file was just edited to make `realRunnerIds()` throw when it cannot find the RUNNERS table; the declaration must cover the CURRENT shape of the module's exports, so read it first.

### `test/production-readiness-gate.test.ts:229` — TS2367
`comparison appears unintentional because the types '"NOT READY"' and '"READY"' have no overlap`. A helper's return type was inferred as a literal from an assertion, so the comparison is provably dead. **Check whether the comparison is genuinely dead or whether the helper's type is wrong** — a readiness gate whose "READY" branch is unreachable by the type system may be a gate that can never report ready. Read `.brain/PRODUCTION_READINESS.md` for what this gate is supposed to assert, and be careful: `operator_ack` in that file is the operator's alone to set, and nothing you do may make the gate claim operator acknowledgement.

### `test/function-api-ui-closure.test.ts:172` — TS7022
Circular self-reference in `tool`'s own initializer; needs an explicit type on the `find` result. Usually a genuine inference cycle, occasionally a real shape mistake. Read it before annotating.

### `test/xhost-capture.test.ts:196` — TS18048
`res.error` is possibly undefined. Straightforward missing narrowing — but read it: `xhost-capture` is about driving the dedicated user's Chrome over `xhost +`, and an unchecked `res.error` could be swallowing a real failure the test should be surfacing. Make sure the fix does not turn a meaningful error into a silently-passing test.

## RULES
- A type assertion (`as X`) is legitimate ONLY where the code is provably correct and the type is under-specified. It is NOT a way to silence a mismatch.
- Do NOT weaken compiler strictness. No `strict: false`, no blanket `@ts-ignore`, no tsconfig edits (you MAY add a `.d.mts` file; that is a declaration, not a weakening).
- Do NOT weaken or delete any existing assertion. A type fix that changes runtime behaviour is a BUG, not a fix.
- New/edited pins go inside real top-level `test(...)` — never inside a bare `describe` body.
- Do not run the full suite (CI's lane). Do not launch a browser. Do not commit.

## VERIFY — report REAL numbers, never invent them
- `npm run typecheck` — count before and after. All 13 errors in your nine files must be GONE. Other files' errors belong to other agents; report how many remain overall.
- `npx tsc -p tsconfig.json` → must still exit 0.
- Run each of your nine files' suites individually and report the real `tests`/`pass`/`fail` for each. Some of these are large; report all nine.

## REPORT BACK
- The RegExp arity root cause, stated definitively, with the commands that prove it. If there is a real augmentation in the repo, that is your first paragraph.
- The uniform fix you chose for the ten call sites and why, plus the count of sites changed.
- Each of the other 4 errors: root cause and fix in one or two sentences.
- Any assertion you added, with its one-sentence justification.
- Real typecheck before/after, all nine per-file test counts, tsc result.
- Anything that contradicts this brief — say so plainly.
