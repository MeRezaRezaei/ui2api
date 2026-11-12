Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Another agent may work in the same tree.

## YOUR FILES — edit ONLY these
`scripts/validate-registry.mjs`, `scripts/derive-capability-args.ts`, `scripts/measure-function-map.mjs`, plus NEW test files named `test/scripts-measure-anchoring.test.ts` and `test/derive-dead-branch.test.ts`.
Do NOT edit any other file. Do NOT edit `capabilities/**` (so you cannot create package files), any `src/**` file, any existing `test/**` file, any docs, `AGENTS.md`, `README.md`, `.brain/`, `package.json`, or CI config. If you need a change in one of those, report it in your answer instead of making it.

## WORK IN THIS ORDER, and do not skip ahead

An earlier attempt at this task produced no result. Work in small verified steps and commit nothing: make ONE change, verify it, then move on. If you run low on time or context, leave the tree verified and say what is done versus not — a partial verified result is worth far more than a complete unverified one.

## THE FOUR ITEMS

**1. THE BIG ONE — an investigation, not an edit.** `scripts/validate-registry.mjs` treats `metadata.json` as REQUIRED: the comment block documents it without "(optional)" and the validator hard-requires it. But it exists in only **10 of 33** shipped packages (araprat, deepseek, duckduckgo, gemini, gmail, kimi, tencent-aistudio, xiaomimimo, youtube, zenmux). By contrast `profile.json`, `recipes/`, `CAPABILITIES.md` and `session.lock.json` are all 33/33, and `ANALYSIS.md` is the only file at 0/33 — so the "v2 package" spec and the actual tree disagree far more loudly about `metadata.json` than about anything else in this repository.

   You cannot resolve it: fixing it either means dropping a required field in a validation gate or creating 23 files under `capabilities/**`, which is not yours. So **gather the evidence a decision needs and do not change the requirement.** Specifically establish:
   - which packages legitimately lack it, and whether the missing ones form a coherent class or look random;
   - **whether anything actually READS `metadata.json` at runtime.** This is the pivot. If nothing reads it, the validator is enforcing a field nothing consumes, and that is a completely different decision from "23 packages are broken";
   - what the 10 files that do exist actually contain;
   - a prior agent found the derivation that produces it is the DEAD `buildPackage` path, because GOAL 66 made the packager refuse to write to the daemon-served output. **Verify that claim yourself.** If it holds, the honest reading is that the validator enforces a field belonging to a code path the product no longer serves — which is a statement about GOAL 66, not about 23 packages.
   Report the census with a command, and a clear recommendation.

**2. Review an annotation for accuracy.** The same comment block names `ANALYSIS.md`, which ships in 0 of 33 packages. A prior agent kept the line and annotated it rather than deleting it, reasoning that deleting a line of a published format spec is a fabrication risk. **Check that annotation is factually correct** and correct it if it is not. The trap to respect: an accurate annotation that states a falsehood about who reads the file is worse than no annotation.

**3. A measured dead branch.** In `scripts/derive-capability-args.ts`, `capabilityInputSchema` has 4 regex-guess branches that are **0 of 161 reachable** — every package declares `argsSchema`, and the measured `argsDeclared=false` count is 0 of 161. It reads as a live contract and it has been wrong once before (`new_chat`, when the runners actually read `newChat`). A pin now exists to keep it unreachable. Decide: can the branch be deleted outright, or should it stay as the record of a mistake? Both answers are legitimate — but the pin and the dead code should not both sit there indefinitely without a decision. Give the evidence for whichever you choose.

**4. A measurement that might scan nothing.** In `scripts/measure-function-map.mjs`, `realRunnerIds()` is anchored to a table and refuses to run if it cannot find it. Check whether `gatedIds()`, next to it, is anchored the same way — or whether it can silently scan nothing and report a clean zero. A gate that finds nothing because it understood nothing reports SUCCESS, and that failure mode has bitten this repo three separate times today, so it deserves a deliberate look rather than an assumption.

## RULES
- Never state a fact about a format or a package that you did not measure.
- Do not weaken an existing check, delete a suppression entry, or lower a validation requirement. Item 1 is an investigation.
- Do not weaken any compiler setting. `npm run typecheck` must stay at 0 errors.
- New pins go in real top-level `test(...)` calls, never inside a bare `describe` body.
- Do not run the full test suite; CI runs it in the background. Do not launch a browser. Do not commit.
- Do NOT run `git add`. I stage the commits.
- Tell me the names of any new test files so I can add them to the test list in `package.json`.

## VERIFY — report real numbers
- The `metadata.json` census, measured, and what reads it.
- `npx tsc --noEmit`, `npm run typecheck`, `npm run build` — all clean.
- Each new pin: real tests/pass/fail, plus evidence it goes red when the thing it checks is broken.
- `npm run check:verbatim` and `npm run check:verbatim:goals` — both pass.
- Do NOT run `npm run test:unit`; that is CI's lane and it is expensive.

## REPORT BACK
- The `metadata.json` investigation, with the evidence a decision needs. Lead with this — it is the only item here that could change what the product validates.
- Your verdict on the `ANALYSIS.md` annotation.
- The dead-branch decision, with evidence.
- The `gatedIds` anchoring verdict.
- New test file names for wiring.
- Red-output evidence, all counts, all three build checks, both verbatim gates.
- Anything in this brief that turned out to be wrong.
