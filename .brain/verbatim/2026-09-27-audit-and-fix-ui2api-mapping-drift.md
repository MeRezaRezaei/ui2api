Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Two other agents work in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own: `scripts/`, `src/hub/`, `src/registry/`, `src/agent/` if it exists, and you may create `test/scripts-*.test.ts` and `test/registry-*.test.ts` that do not already exist.
Do NOT touch `test/registry.test.ts`, `test/registry-doc-truth.test.ts`, `test/registry-args-drift.test.ts`, `test/registry-args-truth.test.ts`, `test/install.test.ts`, `test/hub*.test.ts` — those exist and other agents have owned them in recent waves. Do NOT touch `src/prompt/http.ts`, `src/prompt/pool.ts`, any `docs/**` file, `AGENTS.md`, `README.md`, or `.brain/`. If a fix needs one of those, REPORT file:line + the exact change.

## CONTEXT — what this repo has learned in the last few hours, because your work is the same lesson one layer over

The run started with a red pipeline whose cause was a test asserting verdicts while silently probing the REAL host: an optional dependency-injection seam (`deps.X ?? defaultX`) let a fixture omit a field, and the fallback read the machine. Two commits fixed the symptom. The structural fix is still landing.
The lesson generalises: **every place where behaviour is chosen by a hand-written table or a runtime lookup instead of derived from the code is a place that can rot silently.** Three have already been found and handled in this run:
- `scripts/derive-capability-args.ts` missed **delegation** (a runner's helper method's `args.X` reads were invisible), so two manifests declared `{}` for a runner that genuinely reads an arg — a fabrication by omission in the one place a consumer relies on `argsDeclared` to REFUSE a fabrication.
- `codeFor()` in the generated PHP turned out not to be runtime dispatch at all but an emitted consumer CONTRACT, and the honest answer was to pin it with a comment explaining why it cannot be derived — not to refactor it.
- `poolRefusal()`'s prose table was a hand copy of the pool's own message prefixes; it is now derived from exported constants, and the import graph was checked for a cycle first (`pool.ts`'s transitive closure is 9 files and never reaches `http.ts`).

## YOUR TASK — find and report the NEXT one, then fix the one that is safe

1. **Inventory every hand-maintained mapping in the files you own.** Grep for arrays/objects/records/switch maps keyed by site id, capability id, package name, route, host, or code, and for `?? default` / `|| default` / `Record<…>` literals that a human maintains. For each, answer: is the key set DERIVED from code (a manifest, a dispatch table, a directory) or TYPED by a human? A typed key set is a candidate.
2. **For each candidate, MEASURE whether it has ALREADY drifted** — write a throwaway script in /tmp comparing the typed set against the derived truth and print the differences. **Report the number even when it is zero**; a measured zero is a real result and I would rather have it than an assumption. If something HAS drifted, that is your headline, with the exact entries and the real consequence for a consumer.
3. **Then fix them by DERIVATION, in dependency order**, subject to this discipline:
   - A fix must be behaviour-identical on today's data. Prove identity across the full surface (the same sweep, green).
   - Watch for import CYCLES before you add an edge, and say what you checked. A cycle is worse than the duplication you are removing.
   - **A published contract is not rot.** If a mapping's values are machine codes, wire names, HTTP verbs, or paths that a CONSUMER depends on, then the values are a contract and must stay literal even after the key set becomes derived. Derive the KEYS, keep the VALUES written out, and say why. (This is exactly the split a previous wave arrived at on the pool prefixes: the prefix follows the emitter, the published code stays typed.)
   - If a mapping genuinely cannot be derived — it encodes an operator POLICY choice rather than a fact about the code — then it is not rot, it is policy, and the right move is to PIN it: a test that fails LOUD when derived truth and the table disagree, with a named reason per entry and a comment saying what would invalidate it.
4. **Pin whatever you change.** Every fix needs a gate inside a real top-level `test(...)` — never inside a bare `describe` body (this repo's rule: a pin nobody counts is a pin nobody reads). Prove each gate RED by mutation on a real file, then restore, and report the real red output.
5. **A pin that is always red is worse than no pin.** If your drift sweep finds drift, FIX it rather than allow-listing it — an allow-list entry is debt with a comment on it, and this repo has just emptied two of them on purpose. If you must allow-list something, give it a named reason and a literal budget that cannot grow.

## RULES
- Never fabricate a contract, a code, or a capability. Nothing advertised may be unreachable, and nothing claimed may be unverified.
- Do NOT weaken or delete any existing assertion.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not start any daemon. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages. A shorthand stage once swept four in-flight agents' files into my commit.
- New test files must be reported to me so I can wire them into `scripts["test:unit"]` — I own `package.json`, and a gate that no script runs is a gate that does not exist (that is GOAL 145's failure in this repo).

## VERIFY — report REAL numbers
- The drift sweep per mapping: keys compared / agreeing / differing.
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- Each new gate: real `tests`/`pass`/`fail` plus the mutation red output.
- The import-graph check for each edge you added.
- `npm run check:verbatim` → pass.

## REPORT BACK
- The inventory table: mapping, file:line, keys typed or derived, values typed or derived, drifted or not.
- **Every mapping that has ALREADY drifted, with the exact entries and the consumer consequence.** This is the most valuable part.
- For each change: derived vs pinned, the reasoning, and the keys/values split you chose and why.
- The cycle check per edge.
- Every new test file, named, so I can wire it.
- Mutation proofs with real output, all counts, both tsc results, verbatim gate.
- Anything that contradicts this brief.
