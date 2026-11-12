Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Three other agents work in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own: `src/runtime/requirements.ts`, `src/runtime/requirements-*.ts` if you split it, and you may create `test/requirements-*.test.ts` plus `test/helpers/requirements-*.ts`.
Do NOT edit the existing `test/requirements.test.ts` (another agent owns it in this wave), nor any other `src/` file, nor any doc, nor `.brain/`, nor `package.json`.

## WHY YOU EXIST — the structural defect that started this whole run

GitLab CI was red for two pipelines because a test asserted verdicts while silently probing the REAL host. The concrete instance: `src/runtime/requirements.ts:400-427`'s `display-stack` check reads FOUR host probes behind a dependency-injection pattern:
```ts
const missingLibs = (deps.missingSharedLibraries ?? defaultMissingSharedLibraries)(libs);
const fonts       = (deps.fontCount ?? defaultFontCount)();
const has         = deps.hasBinary ?? defaultHasBinary;
const display     = deps.displayUsable ?? defaultDisplayUsable;
```
A test fixture injected only two of the four, so the real `ldconfig -p` and `fc-list` ran. It passed on the author's machine (933 fonts, every GTK/NSS/GBM lib) and failed on a bare CI runner — 4 packages went `on-hold`. Two commits were spent fixing the symptom.

**The root cause was never fixed: the `??` fallbacks are still there.** `RequirementsDeps` declares `missingSharedLibraries` and `fontCount` as REQUIRED, yet the code still guards them, so the fallback reads as intentional and a fixture that omits one is invisible. Five inline `deps.x ?? defaultX` seams exist in that file. A gate now derives them by parsing the source — but a gate that reads the source will keep reporting the hazard, because the hazard is still there. The `chromeOwner` one is declared OPTIONAL, so its fallback is honest; the other four are not.

## YOUR TASK

1. **Read the whole file first** and inventory every seam: for each `deps.X` — is `X` declared required or optional in `RequirementsDeps`? Is it filled by `defaultRequirementsDeps`? Is it `??`-guarded at the use site? Make a table. That table is your first deliverable.
2. **Close the trap, in the direction that removes the ambiguity.** For each of the four REQUIRED-but-guarded seams, the honest fix is to **delete the `??` at the use site** and let the type system do the work — `defaultRequirementsDeps` already supplies all of them, so a fixture that omits one becomes a COMPILE error instead of a silent host read. That is the whole point: a seam nobody is forced to inject is not a seam. If a `??` genuinely must stay, say why and make the interface agree (e.g. mark it optional and document that the default reads the host), so the signature never lies about whether a fixture must supply it.
3. **`chromeOwner` is the interesting one.** It is declared optional and falls back to `resolveChromeOwner()` inline — a real host read of the dedicated user's profile. Decide: is that seam in the same category (every caller should be forced to inject) or genuinely optional (the resolver is the honest default)? Argue it, then implement whichever you conclude.
4. **Do NOT break the seams that are working.** `hasBinary` and `displayUsable` were the two that made CI green; their fixture injection must keep working, and the gate that derives the seam list from your source must keep finding the real set. Check `test/host-independence-gate.test.ts` and `test/gate-wiring.test.ts` are unaffected — they parse `src/` too.
5. **PROVE IT.** The proof that matters here is the one that reproduces the ORIGINAL failure: with the `??` removed, a fixture that omits a seam must fail to COMPILE, where before it silently read the host. Prove that concretely — write a throwaway file in /tmp that omits `fontCount` and show `tsc` rejects it under `tsconfig.test.json`, and confirm the same omission was accepted before your change. That is a falsification proof, not a green test run.
6. Add or extend a gate in a file you own: assert that **no REQUIRED `RequirementsDeps` field is `??`-guarded at a use site**, derived by parsing the source. It should go red if someone reintroduces a guarded required seam. Prove it red by reintroducing one, then restore.

## RULES
- Do NOT weaken or delete any existing assertion. You own no existing test file, so this is about not touching them.
- Do NOT weaken compiler strictness anywhere. `npm run typecheck` must stay at 0 errors and `npx tsc --noEmit` clean.
- New pins inside real top-level `test(...)` — never inside a bare `describe` body (this repo's rule: a pin nobody counts is a pin nobody reads).
- `ui2api requirements` is a USER-FACING command whose output names a per-package verdict and a reason. Do not change a verdict, a reason string, or a check's id — a consumer and a human read those. If a check's behaviour must change, say so loudly.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages.

## VERIFY — report REAL numbers
- `npx tsc --noEmit` → clean; `npm run typecheck` → 0 errors.
- Your new gate(s): real `tests`/`pass`/`fail`, plus the mutation red output.
- The /tmp compile-rejection proof, before and after.
- `npx tsx --test --test-timeout=120000 test/requirements.test.ts` → report real counts. It is 60/60 today and ANOTHER AGENT IS EDITING IT right now, so if you see interference, report it rather than fighting it — and do not edit it yourself.

## REPORT BACK
- The seam inventory table: field, required?, filled by default?, `??`-guarded?
- Your decision per seam, with the `chromeOwner` argument spelled out.
- The diff, and the gate's name and location.
- The compile-rejection proof, before and after — this is the headline.
- The mutation proof and restoration.
- Real counts, both tsc results, and any interference you observed.
