Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. One other agent works in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own: `scripts/validate-registry.mjs`, `scripts/validate-packages.mjs` if it exists, `scripts/measure-function-map.mjs`, `scripts/derive-capability-args.ts`, and you may create `test/scripts-*.test.ts` and `test/derive-*.test.ts` ONLY if those exact filenames do not already exist.
Do NOT touch `src/**`, `capabilities/**`, any existing `test/**` file, any `docs/**` file, `AGENTS.md`, `README.md`, `.brain/`, `package.json`, or any CI config. If a fix needs one of those, REPORT file:line + the exact change.

## FOUR REPORTED ITEMS — one is a real disagreement you should judge, three are inventory

**1. `scripts/validate-registry.mjs` treats `metadata.json` as REQUIRED while 23 of 34 shipped packages do not have it.** Measured: the field is documented WITHOUT "(optional)" and is hard-required by the validator, yet it exists in only 10 of 33 packages (araprat, deepseek, duckduckgo, gemini, gmail, kimi, tencent-aistudio, xiaomimimo, youtube, zenmux). By contrast `profile.json`, `recipes/`, `CAPABILITIES.md` and `session.lock.json` are all 33/33, and `ANALYSIS.md` is the sole 0/33. **So the "v2 package" spec and the real tree disagree far more loudly about `metadata.json` than about `ANALYSIS.md`.**

**You do NOT own `capabilities/**`, so you cannot create 23 files, and dropping a required field is a semantics change to a validation gate.** So: **investigate and REPORT precisely, and do not change the requirement.** What I need from you is the evidence a decision needs: which packages legitimately lack it, whether the missing ones are a coherent class, whether anything actually READS `metadata.json` at runtime (if nothing reads it, the requirement is validating a field nothing consumes, which is a different decision than "23 packages are broken"), and what the other 23 packages' `metadata.json` actually contains. A prior agent found the derivation it feeds is the **dead** `buildPackage` path (GOAL 66: the packager refuses to write to the daemon-served output). If that is right, the field is validated and produced by code the product no longer serves. **State that clearly if it is what you measure.**

**2. The `ANALYSIS.md` line in the same comment block.** A prior agent kept it and annotated it (0/33 shipped, nothing reads or writes it, the honest reading of its absence is "no registry repo exists yet to ship one"). **Review that annotation for accuracy** and correct it if it is wrong. Be aware of the trap the same agent identified: deleting a line of a published format spec is a fabrication risk, not a fix.

**3. `scripts/derive-capability-args.ts` has a measured DEAD BRANCH.** `capabilityInputSchema`'s 4 regex-guess branches are **0 of 161 reachable** — every package declares `argsSchema`, and the measured `argsDeclared=false` count is 0 of 161. It reads as a live contract and it has been wrong once (`new_chat` vs the `newChat` the runners actually read). A pin was added to keep it unreachable. **Verify the pin, and check whether the branch can now be deleted outright** — if it can, say so with the evidence; if deleting it would lose the record of a mistake, say that instead. Either is a legitimate answer, but the pin and the dead code should not both stay forever without a decision.

**4. `scripts/measure-function-map.mjs`'s `gatedIds`.** It sits next to `realRunnerIds`, which is anchored to a table and **refuses to run if the table cannot be found** (a measurement that cannot be measured is a named failure, not a plausible wrong number). Check whether `gatedIds` is anchored the same way or whether it can silently scan nothing and report a clean zero. A gate that finds nothing because it understood nothing reports success — that failure mode has bitten this repo three times today, so it is worth a deliberate look.

## RULES
- **Never fabricate a fact about a format, a package, or a measurement.**
- Do NOT weaken or delete an existing assertion, and do NOT lower a validation requirement — item 1 is an investigation, not an edit.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- New pins inside real top-level `test(...)` — never inside a bare `describe` body.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages.
- New test files must be reported so I can wire them into `scripts["test:unit"]` — I own `package.json`, and a gate no script runs is a gate that does not exist.

## VERIFY — report REAL numbers
- The `metadata.json` census, measured, and what reads it.
- `npx tsc --noEmit`, `npm run typecheck`, `npm run build` → all clean.
- Each new gate: real `tests`/`pass`/`fail` + a mutation red output.
- `npm run check:verbatim` and `npm run check:verbatim:goals` → pass.
- `npm run test:unit` is CI's lane — do NOT run it.

## REPORT BACK
- **The `metadata.json` investigation, with the evidence a decision needs.** Lead with this: it is the only item here that could change what the product validates.
- Your verdict on the `ANALYSIS.md` annotation.
- The dead-branch question: deletable or keep-as-record, with evidence.
- The `gatedIds` anchoring verdict.
- Every new test file named, for wiring.
- Mutation proofs with real output, all counts, all three build checks, both verbatim gates.
- Anything that contradicts this brief.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
