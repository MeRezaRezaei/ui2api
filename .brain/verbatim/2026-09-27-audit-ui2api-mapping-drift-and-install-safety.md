Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Two other agents work in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY: `src/registry/install.ts`, `src/registry/*.ts` except `package.ts`, `src/hub/api.ts`, `src/hub/ui.ts`, `src/hub/publish-contract.ts`, and you may create `test/install-*.test.ts` and `test/registry-contract-*.test.ts`.
Do NOT touch `src/cli.ts`, `src/prompt/**`, any existing `test/**` file, any `docs/**` file, `AGENTS.md`, `README.md`, `.brain/`, `package.json`, or any CI config. If a fix needs one of those, REPORT file:line + the exact change.

## CONTEXT — the two shapes this repo keeps finding, and both are in your files

**Shape 1 — something a human typed, where a derivation was available, that nobody could see drift.** Today's confirmed instances: the arg-contract derivation missed delegation, so two manifests declared `{}` for a runner that genuinely reads an arg; the hub publish template declared `ui2api 0.1.0` on a `0.2.0` build; the daemon declared `invalid_json` and `payload_too_large` while the code path made them unreachable; the daemon's private Chrome ladder could not see a Chrome that exists on this box, so `ui2api requirements` said *ready* while `ui2api chrome start` said *"not found"* — two commands an operator runs back to back, contradicting each other.

**Shape 2 — a pin that hardcodes ONE WORLD-STATE rather than testing an AGREEMENT.** The registry doc-truth pin asserted "the docs say X and the world is X", so when the registry was legitimately published it went red for the wrong reason. The fix was to test agreement in both directions and hardcode no direction in the hermetic half.

## YOUR TASK

1. **Inventory every hand-maintained mapping, list, or lookup in your files** — env-knob tables, site→url maps, capability-id sets, required-file lists, error-code maps, `Record<…>` literals, a `switch` a human keyed by id. For each: keys DERIVED or TYPED, values DERIVED or TYPED, and **whether it has actually drifted** (measure it; a measured zero is a real result I want reported, and this repo now has a lot of them).
2. **MEASURE the drift.** Throwaway script in /tmp. If something HAS drifted, that is your headline, with the exact entries and the real consequence for a consumer.
3. **Fix the safe ones by DERIVATION**, with these disciplines:
   - Behaviour-identical on today's data; prove identity across the full surface.
   - **Check for import CYCLES before adding an edge**, and say what you checked. `src/hub/api.ts` already imports `src/hub/ui.ts`, so an edge in that direction closes a loop — that is exactly why the publish contract lives in its own leaf today.
   - **A published contract is not rot.** If a value is a machine code, a wire name, a path a consumer writes, or an env-knob name, the VALUE stays literal even when the key set becomes derived. Derive the keys, keep the values typed, and say why. Precedent from today: the pool's message PREFIX follows the emitter because it is prose; the published CODE stays typed.
   - If a mapping genuinely cannot be derived it is POLICY — pin it with a test that fails LOUD on disagreement, plus a comment saying what would invalidate it.
4. **The install path deserves specific attention, because a consumer depends on it.** `ui2api install <site>` fetches from a registry and writes to disk. Check: (a) is the set of files a package must have derived from what `src/registry/package.ts` writes, or typed independently? (b) is the "which files are safe to write" containment decision derived, and can it be fooled by a path that resolves outside the destination? (c) does anything a package declares get trusted before validation? Report what you find with evidence, and fix only what is safe.
5. **Pin EVERYTHING you change or find**, inside a real top-level `test(...)` — never inside a bare `describe` body (this repo's rule: a pin nobody counts is a pin nobody reads). Prove each RED by mutation on a real file, then restore and confirm with `git status --short`.

## RULES
- **Never fabricate a contract, a code, or a capability. Nothing advertised may be unreachable; nothing claimed may be unverified.** This is the repo's core red line and its install path is where a consumer's filesystem meets a third party's data.
- Do NOT weaken or delete any existing assertion. Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not start any daemon. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages. A shorthand stage once swept four in-flight agents' files into my commit.
- New test files must be reported so I can wire them into `scripts["test:unit"]` — I own `package.json`, and a gate no script runs is a gate that does not exist.

## VERIFY — report REAL numbers
- The inventory table with drift measured.
- `npx tsc --noEmit`, `npm run typecheck`, `npm run build` → all clean.
- Each new gate: real `tests`/`pass`/`fail` + the mutation red output.
- Every existing test covering your files, individually, with real counts.
- `npm run check:verbatim` → pass.

## REPORT BACK
- **Any drift found, with exact entries and the consumer consequence.** Lead with this.
- The mapping inventory table.
- The install-path findings (a)/(b)/(c) with evidence.
- Each change: derived or pinned, the keys/values split, the cycle check.
- Every new test file named, for wiring.
- Mutation proofs with real output, restoration proof.
- Anything that contradicts this brief — an agent in this run reported a false premise in its brief and that was more valuable than the fix.
