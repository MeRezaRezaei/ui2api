Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Three other agents are working in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY: `README.md`, `docs/ONBOARDING.md`, `docs/VISION.md`, `docs/AUDIT.md`, `docs/ENGINE.md`.
Do NOT touch `AGENTS.md` (another agent owns it), any `test/**` file, any `src/**` file, or `.brain/`.

## THE DEFECT — a live-world lie, measured by a gate that was just turned on

`test/registry-doc-truth.test.ts` contains a GOAL 116 reachability probe that was previously hardcoded to expect a 404. It is now opt-in behind `UI2API_REGISTRY_LIVE=1` (the same idiom as `test/install.test.ts:141`, and CI sets the knob) — and when it actually RAN, it found:

- `api.github.com/repos/MeRezaRezaei/ui2api-registry` → **HTTP 200**
- `raw.githubusercontent.com/…/master/index.json` → **HTTP 200**
- `fetchRegistryIndex(DEFAULT_REGISTRY_URL)` → **33 entries**
- `private: false`, pushed 2026-09-24

**Your docs still say no public registry is published yet.** That is now false, and it is the most consequential kind of doc rot: a copy-paste consumer reads it, concludes `ui2api install <site>` cannot work, and never tries. Known sites: `README.md:128`, `docs/ONBOARDING.md:492`, `docs/VISION.md:156`. **Verify each yourself and sweep your other three files for the same claim** — search for "not published", "no public registry", "registry is clear", "no registry yet", 404, and any sentence that describes the registry's existence status.

## WHAT TO DO

1. **Establish the truth from the code and the network, not from the docs.** The docs are the thing that is wrong, so do not use them as evidence. Determine what the registry ACTUALLY is today: the repo URL, whether it is public, how many packages it holds, what branch/path serves it, and what `ui2api install <site>` does against it. Cite what you measured.
2. **Fix the claim everywhere it appears**, and make each one carry the truth plus the way to RE-DERIVE it, because a bare claim about the world's state rots exactly like a bare count. If a doc has a convention for dated measurements, follow it.
3. **Add a gate so this cannot lie again — by PROPOSING it, not writing it.** You do not own `test/**`. Write the predicate you would add and report it: the honest shape is a pin that asserts the docs' registry-existence claim AGREES with the live world in whichever direction they differ, so it goes red for exactly one reason — the docs and the world disagree — and it defaults to a skip in `test:unit` while CI (which sets `UI2API_REGISTRY_LIVE=1`) runs it for real. `test/registry-doc-truth.test.ts` already has that predicate in its live half; your proposal should be the part that keeps the DOCS honest, which nothing currently does. Report the exact assertions, where the file belongs, and its mutation proof.
4. **While you are in the docs, fix the two doc defects the same wave measured**, both in your files:
   - `docs/ENGINE.md:33,34,36` — a `Runtime path` column cites `.js` where the shipped source is `.ts` (`src/generator/generate.js`, `src/hub/serve.js`, `src/registry/package.js`). The same table cites `src/analyzer/explore.ts` with `.ts`, so it is not a convention. Fix, or state the real convention.
   - `docs/AUDIT.md:56` — names `src/prompt/trust.ts`, which exists NOWHERE in the tree. Find what it meant (there is a `test/trust.test.ts`, so find the real module) and fix the cite.
5. **Report the allow-list entries that become obsolete** once you fix these, so the gate that allow-listed them can drop them. Entries are content-keyed; give the exact replacement text.

## RULES
- Never state a fact about the world you did not measure. If you cannot reach the network, say so and mark the claim unverified rather than guessing.
- Do NOT weaken or delete any existing assertion (you own no tests, so this is about not editing anything else).
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- Do not use `git add` at all — the orchestrator stages. That rule exists because a shorthand stage once swept four in-flight agents' files into my commit.

## VERIFY — report REAL numbers
- `npm run check:verbatim` and `npm run check:verbatim:goals` → pass (doc edits must not break the corpus gate).
- `npx tsc --noEmit` → clean.
- The live measurements you made, with the commands.
- Confirm which doc lines you changed, old → new.

## REPORT BACK
- The measured truth about the registry: URL, visibility, entry count, branch/path, and what `ui2api install` does against it — with commands.
- Every claim you corrected, file:line, old → new, and whether you added a re-derivation instruction.
- Any ADDITIONAL registry-existence claim you found in your files that I did not list.
- The two doc defects fixed.
- Your proposed docs-vs-world gate: the exact assertions, the file it belongs in, and its mutation proof.
- The obsolete allow-list entries to drop, with replacement text.
- check:verbatim results and tsc.
