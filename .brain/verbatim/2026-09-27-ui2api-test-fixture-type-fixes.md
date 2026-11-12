Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Four other agents are working in this SAME tree concurrently — you own EXACTLY these three files and must not touch any other:
  test/lang-php.test.ts, test/smoke.test.ts, test/session-write-gate.test.ts

## CONTEXT — why this typecheck exists

The repo just gained `tsconfig.test.json` + `npm run typecheck`, which compiles `src/` + `test/` + `scripts/` for the FIRST time. Nothing under `test/` was ever typechecked, so a long tail of type errors surfaced at once. These three files hold the errors that are the SAME DISEASE as the CI outage that started this work, and they are the most important of the backlog.

That outage: `src/runtime/requirements.ts:410-411` reads host probes through `deps.missingSharedLibraries ?? default…` and `deps.fontCount ?? default…`. The fixture in `test/requirements.test.ts` omitted both fields even though `RequirementsDeps` declares them REQUIRED, so the test silently ran the real `ldconfig -p` / `fc-list`. It passed on the author's machine and failed on a bare CI runner — pipeline 199, red for two commits in a row. A fixture that hand-builds a literal typed as a `src/` interface, missing fields that interface requires, is a LIVE LANDMINE, and it was invisible because nothing compiled the tests.

## YOUR THREE FILES

### 1. `test/lang-php.test.ts` — 3× TS2739 (lines ~22, ~36, ~47)
Each is a hand-built `RegistryTool` literal missing four required properties: `workType`, `reloadAfterSuccess`, `argsDeclared`, `dispatch`.
- Find the `RegistryTool` interface in `src/` and read what each of those four fields MEANS. `argsDeclared` in particular is load-bearing for the repo's honesty rule (a consumer must be able to refuse to trust a fabricated arg contract — see the goal log's GOAL 139 note that every served tool now carries `argsDeclared` so a consumer can REFUSE a fabrication). If the test's fixture claims a declared contract it never actually derived, that is a test lying about provenance.
- Decide per field what an honest fixture value is, and be consistent across the three fixtures. Do not invent values that make an assertion pass — if the test is asserting on generated PHP code, the values should reflect what a real package's manifest would produce.
- Check how a REAL `RegistryTool` is constructed in `src/` (grep for where the registry builds its tools) and mirror that construction. The fixture should look like the real thing, not like a convenient subset.

### 2. `test/smoke.test.ts` — 1× TS2739 (line ~55)
An `ANON()` `ChatSiteProfile` literal missing `captureMs`, `stableMs`. Read the `ChatSiteProfile` type and what those two timing fields mean in the driver (they look like settle/capture timing for the answer readback). Use realistic values consistent with the other profiles in `src/profile/profile.ts`, not `0`, unless `0` is genuinely what a real profile would carry.

### 3. `test/session-write-gate.test.ts` — 1× TS2554 (line 51) + 2× TS2561 (lines 86, 93)
**The TS2561 pair is the delicate one and needs judgement, not a cast.** The test writes `localStorage: [{ key: "userToken", value: "tok" }]` against a type that expects a `[string, string]` TUPLE.
- `snapshotHasAuth` in `src/runtime/session-store.ts` is the GOAL 49 write truth gate: a snapshot with ZERO cookies AND ZERO localStorage for the target host is REFUSED at the write seam. This test is exercising that gate, so its fixture must be in the shape the gate's real caller produces.
- DETERMINE THE TRUTH: read the type declaration, then read what the real capture/ingest path actually writes (look at `src/runtime/session-store.ts`, `src/runtime/profile-ingest.ts`, and any real snapshot shape — note `data/` is gitignored so you may not have a real snapshot to read, in which case trace the CODE that writes it). Is the object-array form what production produces, or is the tuple form correct?
- If the TEST is building a shape nothing produces, the test is asserting against a fiction and the honest fix is to make it match the real format. If the TYPE is wrong, that is a real `src/` finding — report it prominently and prominently explain why, because a truth gate whose own test uses a fictional format is a gate that could pass for the wrong reason. In that case also state clearly whether production code is affected.
- The TS2554 at line 51 is the shared `RegExp.exec(str, {timeout})` arity issue. ANOTHER agent is root-causing that repo-wide; for your file, if the fix is mechanical and local, do it; if it looks like it needs a repo-wide decision, leave that ONE line alone and say so in your report — a conflicting local fix would cause a merge problem.

## RULES
- A type assertion (`as X`) is legitimate ONLY where the code is provably correct and the type is under-specified. It is NOT a way to silence a mismatch between a test's expectation and reality. For every assertion you add, be able to say in one sentence why the code is right and the type is wrong.
- Do NOT weaken compiler strictness. No `strict: false`, no blanket `@ts-ignore`, no tsconfig edits.
- Do NOT weaken or delete any existing assertion. A type fix that changes runtime behaviour is a BUG, not a fix.
- Do NOT edit `src/` except to fix a genuine type bug you have PROVEN, and if you do, call it out separately in your report as a src change with its justification.
- New/edited pins go inside real top-level `test(...)` — never inside a bare `describe` body (this repo's rule: a pin nobody counts is a pin nobody reads).
- Do not run the full suite (CI's lane). Do not launch a browser. Do not commit.

## VERIFY — report REAL numbers, never invent them
- `npm run typecheck` — report the count before your changes and after. The 6 errors in your three files must be GONE. Other files' errors are other agents' business; ignore them and say how many remain overall.
- `npx tsc -p tsconfig.json` → must still exit 0.
- Run each of your three files' suites and report the real `tests`/`pass`/`fail` counts: `npx tsx --test --test-timeout=120000 test/lang-php.test.ts` (and the same for the other two).

## REPORT BACK
- Per error: the root cause and the fix, in one or two sentences.
- For the `localStorage` shape: state definitively which side was wrong (test or type), how you proved it from the production write path, and what it means for the truth gate's trustworthiness.
- Every assertion you added with its one-sentence justification.
- Real typecheck counts (before/after) + per-file test counts + the tsc result.
- If you believe an error should NOT be "fixed" by typing it away, say so instead.
