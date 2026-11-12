Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Four other agents are working in this SAME tree concurrently — you own EXACTLY these four files and must not touch any other:
  test/plugin.test.ts, test/capability-dispatch.test.ts, test/attach-gate.test.ts, test/chat-surface-merge.test.ts

## THE DISEASE YOU ARE CLOSING — measured, not hypothetical

GitLab CI went red (pipeline 199) because a test asserted verdicts while silently probing the REAL host instead of its injected seam. The concrete case: `src/runtime/requirements.ts:410-411` reads
```ts
const missingLibs = (deps.missingSharedLibraries ?? defaultMissingSharedLibraries)(libs);
const fonts       = (deps.fontCount ?? defaultFontCount)();
```
and a test fixture omitted both fields, so the real `ldconfig -p` / `fc-list` ran. It passed on the author's machine (933 fonts, all GTK/NSS/GBM libs) and failed on a bare CI runner.

A repo-wide audit then found the SAME pattern elsewhere, all currently inert but one careless edit away from biting. **All four of your files are in that list.** This is the class: a test constructs a fixture, omits an optional field, and the `??`/`||` fallback quietly reads the real machine.

## YOUR SPECIFIC FINDINGS

### 1. `test/plugin.test.ts` — `deps.dataDir` omitted at two call sites (~lines 11 and 40)
`src/plugin/context.ts:40` does `const dataDir = deps.dataDir ?? defaultSitesDir()` and `ContextDeps.dataDir` is **optional**. `defaultSitesDir()` is `resolve(process.cwd(), "sites")` (`src/runtime/browser.ts:462`). Both `createContext({dataDir:"/tmp"}, …)`-style call sites in the test omit `deps.dataDir`, so the real `process.cwd()` leaks in.
- Today it is inert: the assertions at ~11-15 only check key presence, and `deps.account` is undefined so the vault path at ~56 is never reached.
- Fix it the way `test/js-primitives.test.ts:51,79` already does — **read that file first and copy its idiom**; it is the model.
- While you are there: verify the assertions in `test/plugin.test.ts` are actually MEANINGFUL. A test that checks only "this key is present" is close to vacuous. If an assertion is trivially true, say so in your report rather than inventing a stronger one that might be wrong.

### 2. `test/capability-dispatch.test.ts` (~lines 77-171) and `test/attach-gate.test.ts` (~lines 373-376) — 16 instances
The capability runners are constructed with **ZERO opts**, so every constructor runs `opts.dataDir ?? resolveDataDir()` and `opts.headless ?? headlessDefaulted()` — and the latter reads the real `UI2API_HEADED` env var and `process.env.DISPLAY` (`src/runtime/browser.ts:286-294`).
- It is inert only because the dispatch guard short-circuits before `openPage()`. But a developer box with `UI2API_HEADED=1` or a `DISPLAY` set gets different constructor state than a bare CI runner.
- Fix: pass explicit `{ dataDir: <a temp dir>, headless: true }` in the `make:` factories so the fixture decides, exactly as the requirements fix decided for its own seams.
- `headless: true` is the honest value here: these tests must not launch a browser, and asserting headless makes that explicit rather than accidental.

### 3. `test/chat-surface-merge.test.ts` (~line 287) — `dataDir: "data"`
`startPromptd({ …, dataDir: "data" })` hands the **real, gitignored operator vault** to a test that presents as a hermetic "REAL default daemon" check. The coupling is real but currently non-load-bearing (the read path is wrapped in try/catch that drops the field, and `listAccounts` returns `[]` for a missing index).
- This exact class already cost one red pipeline: `test/session-lock-honesty.test.ts` asserted against the operator's captured vault, which does not exist in a clean CI checkout because `data/` is gitignored.
- Fix: `dataDir: await mkdtemp()` — `test/prompt.test.ts:187` already does this. Match that idiom.

## CRITICAL — do not undo recent deliberate changes
- `test/capability-dispatch.test.ts` was just given two new pins about `google-ai-search`: a chat-stamped package must declare a `*_chat` capability (the stamped set is DERIVED from `defaultChatSurface()` so it cannot rot), plus a scratch-fixture proof that the predicate itself fails. It also contains scratch fixtures with `id: "scratch-stamped"`. **Do not weaken, delete or rename those**, and do not re-add `google-ai-search` to the chat surface.
- `test/chat-surface-merge.test.ts` was just RESTATED: its `GOAL30(a)` pin used to loop the whole builtin catalog, which asserted "catalog membership == chat claim" — the actual bug. It now loops the DRIVEABLE builtins, plus a positive pin that a non-driveable builtin (named: `google-ai-search`) is in the catalog and NOT in the chat set, and the count identity was moved to the driveable count on both sides. **Do not undo any of that.**
- `scripts/measure-function-map.mjs` derives `REAL_RUNNERS` by scanning the `const RUNNERS` .. `];` table of `test/capability-dispatch.test.ts` for `id: "…"`. If your edits to that file change the ids inside the RUNNERS table, the doc census in `docs/function-api-ui-map.md` will go stale and `test/function-doc-truth.test.ts` will fail. **Only add constructor options; do not add or remove RUNNERS table rows.** If you believe a row must change, stop and report instead.

## RULES
- Do NOT weaken or delete any existing assertion. Do not weaken compiler strictness.
- New/edited pins go inside real top-level `test(...)` — never inside a bare `describe` body.
- Never fabricate a result. This project drives a real browser through a real session and its core red line is no fabricated traffic or fabricated answers; a test that mocks something away must still assert the real contract.
- Do not run the full suite (CI's lane). Do not launch a browser. Do not start any daemon. Do not commit.

## VERIFY — report REAL numbers, never invent them
- Run each of your four files and report real `tests`/`pass`/`fail`: `npx tsx --test --test-timeout=120000 test/plugin.test.ts` (and the same for the other three). `capability-dispatch.test.ts` was 31/31 and `chat-surface-merge.test.ts` was 9/9 before you started; both must still be green.
- `npx tsc --noEmit` → must be clean.
- **MUTATION-PROVE each fix**: for finding 1, temporarily restore the omitted `deps.dataDir` and show the test's dependence on `process.cwd()` is gone (or explain why it is now unreachable); for finding 3, show the test no longer reads the real `data/` dir (e.g. the vault path returns empty regardless of what is in `data/`). Capture real output.

## REPORT BACK
- Per finding: what was reading the real host, the exact fix, and the mutation evidence.
- Whether any assertion in `test/plugin.test.ts` is vacuous, and what you concluded.
- Confirmation that the RUNNERS table in `test/capability-dispatch.test.ts` is unchanged (`git diff` of just that table region) and that `test/function-doc-truth.test.ts` still passes.
- Real per-file test counts + tsc result.
- Anything that contradicts this brief — say so plainly.
