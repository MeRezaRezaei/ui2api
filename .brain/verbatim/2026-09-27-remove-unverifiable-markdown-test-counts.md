Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. No other agents are running.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY these three files and must not touch any other:
  docs/AUDIT.md, docs/function-api-ui-map.md, capabilities/README.md
Do NOT touch any `test/**` file, any `src/**` file, `AGENTS.md`, `README.md`, `.brain/`, `package.json`, or any CI config. If a fix needs one of those, REPORT file:line + the exact change.

## WHAT IS RED, and why these four lines matter more than they look

A new gate — `test/doc-unverifiable-counts.test.ts` — refuses, in EVERY shipped markdown surface, a test/suite count whose shape nothing can re-derive. It is currently RED on exactly four lines, all of them yours:

```
capabilities/README.md:167   [per-file-ratio] ".test.ts` (18/18)"
docs/AUDIT.md:47             [per-file-ratio] ".test.ts` 18/18"
docs/function-api-ui-map.md:38  [suite-total]  "817 tests / 44 suites"
docs/function-api-ui-map.md:38  [pass-plus-skip] "(816 pass + 1 env skip"
```

**Why this rule exists, because it is load-bearing and the reason is not "style":** the test files hold 3 and 2 *literal* `test(`/`it(` calls and generate the rest from `for` loops. So a hand-typed suite total is unverifiable from the repository — a loop that stops early keeps the file green while the number lies. The correct repair is **never to refresh the number; to delete it and point the reader at the run.** An earlier fix removed such a number from `AGENTS.md` for exactly this reason.

**All four numbers are also STALE**, which is the point: `18/18` when the file holds **14** `RUNNERS` entries; `817 tests / 44 suites` when the suite now runs **1346** tests. They rotted silently because nothing checked them.

## THE EXACT FIXES TO MAKE

1. **`docs/AUDIT.md:47`** — currently: ``| Package↔runner dispatch sync | **PASS** | `test/capability-dispatch.test.ts` 18/18, 1:1 with runner wiring in `src/prompt/http.ts` |``. Replace `18/18,` so the row reads as a PASS verdict plus the property being asserted, with the count DERIVED not restated. The runner count is already machine-pinned by `test/ci-contract-knob-cites.test.ts` — name that as the source of truth rather than repeating a figure.

2. **`capabilities/README.md:167-168`** — currently claims the dispatch gate is enforced `(18/18)` and then adds a `20/20` for a dated change. Both are stale. Keep the dated `+1 runner (tencent-aistudio)` fact (a dated record is fine and the gate classifies it as such) but delete the per-case totals, and point at the `RUNNERS` array as the derived count. **Read the surrounding text first** — it is an inventory table, so make the smallest edit that removes the unverifiable figures without losing the meaning.

3. **`docs/function-api-ui-map.md:37-39`** — currently: `Suite: **817 tests / 44 suites (816 pass + 1 env skip)** as of GOAL 82 (re-measured per flip — the doc's standing count is the node-only 'npm run test:unit' output, never prose).` This sentence **contradicts itself**: it calls the figure "re-measured per flip" and forbids prose counts in the same breath. Replace the whole block with the honest statement — that the suite size is not stated here, and the last lines of `npm run test:unit` print the real `# tests` / `# suites`. Delete the numbers.
   **CAREFUL:** this same file has a machine-pinned census block at the top (`PACKAGES: 33`, `CAPABILITIES: 161`, `REAL_RUNNERS`, `ROUTES`, `CHAT_PROFILES: 22`, …) parsed by `test/function-doc-truth.test.ts`. **Do not touch any `NAME: <int>` census token** — that gate will fail. Only the prose suite block at 37-39.

## ALSO WORTH DOING IF CLEAN

The same file, `docs/function-api-ui-map.md`, has other prose suite figures further down (the agent that wrote the gate reported a `561/561 tests` claim and a `154` function count in an earlier revision). Sweep your three files for any OTHER test/suite/per-file-count claim and fix them the same way — delete and point at a run. Then run the gate yourself to confirm.

## RULES
- **Never refresh a count. Delete it and point at the run.** Restating a new number re-creates the rot in one more place.
- Do NOT state a fact you did not measure or derive. If you keep a number, it must be derivable from the repo or from a command you cite.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages. A shorthand stage once swept four in-flight agents' files into my commit.
- Do not touch `.brain/`.

## VERIFY — report REAL numbers
- `npx tsx --test --test-timeout=120000 test/doc-unverifiable-counts.test.ts` → must be GREEN (11/11).
- `npx tsx --test --test-timeout=120000 test/doc-numbers-truth.test.ts` (16) and `test/doc-allow-list-liveness.test.ts` (7) → must stay green.
- `npx tsx --test --test-timeout=120000 test/function-doc-truth.test.ts` (3) → must stay green; this is the census gate protecting the file you are editing.
- `npm run check:verbatim` and `npm run check:verbatim:goals` → pass.
- `npx tsc --noEmit` and `npm run typecheck` → clean.

## REPORT BACK
- Every line you changed: file:line, old → new, and why that is a delete-and-point rather than a refresh.
- **Any further unverifiable count you found in your three files**, with file:line.
- Confirmation that no `NAME: <int>` census token in `docs/function-api-ui-map.md` was touched, and that `function-doc-truth` stayed green.
- Any stale count in a file you do NOT own (file:line + exact replacement) — reported, not fixed.
- All gate results and both tsc results.
