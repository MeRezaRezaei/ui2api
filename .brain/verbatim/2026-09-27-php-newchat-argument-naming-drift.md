Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Four other agents are working in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY these three files and must not touch any other:
  test/lang-php.test.ts, src/generator/lang-php.ts, src/prompt/registry.ts

You are the DECISION-MAKER for a flagged content bug, not a type-fixer. A previous agent found it and deliberately stopped. Read the first section carefully — it tells you why it stopped and what it did not do.

## THE FINDING, AND WHY IT WAS LEFT ALONE

`test/lang-php.test.ts` builds a `RegistryTool` fixture whose arg schema declares **`new_chat`**. But `src/prompt/registry.ts` (around lines 332-337) says in as many words that `new_chat` **"was read by NOTHING"** — the capability runners read camelCase **`newChat`**, and the real `capabilities/deepseek/manifest.json` declares `newChat`.

The repo's own goal record (GOAL 139) documents this: the registry used to GUESS arg contracts from a capability-id regex, the guesses were wrong in ways a consumer pays for, and one specific instance named was that the registry "advertised `new_chat` when the runners read `newChat` (verified: 0 reads of `args.new_chat`)". A `scripts/derive-capability-args.ts` was then written to derive every contract FROM THE RUNNER THAT READS THE ARGS, so the result is a copy of the handling code rather than an opinion. 161/161 capabilities derived, 0 guesses.

**So the derivation exists.** The question you must answer is why the lang-php fixture — and the generated PHP it produces — still says `new_chat`, and what the correct end state is.

## YOUR TASK

1. **Establish the ground truth, measured, not assumed.**
   - Confirm the zero-read claim YOURSELF: `grep -rn "new_chat" src/ capabilities/ | cat` and `grep -rn "args\.newChat\|newChat" src/capabilities/ | cat`. Report exactly what reads `newChat` and confirm nothing reads `new_chat`.
   - Read what `scripts/derive-capability-args.ts` produces for the capability the fixture models (it derives from `run()`'s dispatch — methods, grouped `case` labels, bare module functions — and transcribes the `args.X` reads). Run it and get the REAL derived schema for that capability. That is the authority; the fixture is not.
   - Read `src/prompt/registry.ts` around 320-345 and find out **how `new_chat` got into the world at all** if the derivation is authoritative. Is the fixture simply stale test data that predates the derivation? Is there still a guessing code path? Is `new_chat` perhaps a legitimate PHP-side variable name (PHP is snake_case by convention, so the GENERATOR may be intentionally translating `newChat` → `$new_chat` for the generated client)? **That last possibility is a real and likely explanation — investigate it seriously before concluding there is a bug**, because if the translation is deliberate then the fixture is CORRECT and the only defect is a missing comment, or none at all.
2. **Decide, with evidence, what the correct end state is.** The possibilities, and you must pick one and justify it:
   - the generated PHP intentionally exposes `$new_chat` while the wire arg is `newChat` → then this is a deliberate boundary translation and needs a PIN proving the mapping is right (a PHP var name that stops matching its wire arg is exactly the kind of drift a generator test should catch), plus a comment naming the translation;
   - the fixture is stale and the generated PHP is wrong → then the fix is to make the generator emit the wire-correct name, which is a BEHAVIOURAL change to generated output and therefore a breaking change for anyone using the generated client. Say so explicitly and treat it as such.
   - the fixture is stale but harmless → then the honest move is to fix the fixture to the derived truth and add the pin, NOT to change the generator.
3. **Implement the minimal correct fix** for whichever outcome you establish, following the repo's existing idiom. Read the neighbouring generated-PHP pins in the same file first and match them.
4. **Add a pin** inside a real top-level `test(...)` that would catch this class going forward: every arg name the generated PHP exposes must correspond to a real arg the runner reads — derived, not hand-listed. The repo has `test/registry-args-drift.test.ts` which re-derives from the runners and fails on drift; check whether that gate ALREADY covers this case (read it before writing anything new — if it does, your contribution is to close whatever hole let the fixture drift, not to add a second overlapping gate). If a new pin is genuinely needed, it must derive its list and prove itself red by mutation.
5. **PROVE IT.** Mutation: perturb the arg name and show the gate goes red, then restore. Capture real red output.

## RULES
- Never fabricate a contract, a capability, or an arg. This project's core red line is that nothing advertised may be unreachable, and nothing claimed may be unverified.
- Do NOT weaken or delete an existing assertion. In particular the test currently pins the generated signature `bool $new_chat = null` — if your conclusion is that the name must change, you are changing what an existing assertion asserts, which is a CONTENT decision: state it loudly and justify it, do not slip it in.
- Do NOT weaken compiler strictness, add `@ts-ignore`, or edit any tsconfig. Keep `npm run typecheck` at 0 errors — note `test/lang-php.test.ts` currently has a `RegistryPackage.verified` field and a `RegistryTool` carrying `workType`/`reloadAfterSuccess`/`argsDeclared`/`dispatch` that were recently filled in with values mirroring `buildRegistry()`; preserve all of that.
- New pins inside real top-level `test(...)` — never inside a bare `describe` body.
- Do not run the full suite (CI's lane). Do not launch a browser. Do not commit.

## VERIFY — report REAL numbers
- `npx tsx --test --test-timeout=120000 test/lang-php.test.ts` — real `tests`/`pass`/`fail`. It was 8/8 and it runs real PHP against a loopback daemon stand-in, so those pins are live, not skipped; say whether that was still true for you.
- `npx tsc --noEmit` and `npm run typecheck` → both clean.
- `npx tsx --test --test-timeout=120000 test/registry-args-drift.test.ts` → real counts (another agent may be editing it; if so, report interference rather than fighting it).
- The mutation: real red output + confirmation you restored it.

## REPORT BACK
- Your MEASURED confirmation of the zero-read claim, with the exact greps and their output.
- **The key question answered: is the `newChat` → `$new_chat` translation deliberate PHP-side naming, or a real defect?** Lead with this. If it is deliberate, say so plainly and explain what the pin should protect.
- What `scripts/derive-capability-args.ts` actually derives for that capability, and how you ran it.
- Your decision and the diff.
- Whether `test/registry-args-drift.test.ts` already covered this, and what you added or why nothing new was needed.
- Mutation proof, all test counts, both tsc results.
- Anything that contradicts this brief.
