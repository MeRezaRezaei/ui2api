Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. One other agent works in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY: `src/runtime/`, `src/prompt/browser*.ts` if it exists, `src/prompt/smoke.ts`, `src/prompt/smoke*.ts`, `src/prompt/registry.ts`, `src/prompt/openai.ts`, and you may create `test/runtime-*.test.ts`.
Do NOT touch `test/requirements.test.ts`, `test/requirements-seam-honesty.test.ts`, `test/helpers/requirements-seams.ts`, `test/host-independence-gate.test.ts`, `test/gate-wiring.test.ts`, `test/doc-*.test.ts`, or any docs. If a fix needs one of those, REPORT file:line + the exact change.

## CONTEXT — the pattern this run has established, and your files are the next place to look

Today's arc: every gate added was a gate that was CORRECT and never RAN. The root cause was that `tsconfig.json` excludes `test/`, so no compiler had ever looked at a test file — a fixture could omit a field its interface declares REQUIRED and the mistake only surfaced when CI ran it on a machine that was not the author's. That is now fixed (`tsconfig.test.json` + `npm run typecheck` in both CI configs), and the 25 errors it surfaced were mostly not annotations.

**The same shape has been found three more times in the CONSUMER layer**, all being "something a human typed, where a derivation was available, that nobody could see drift":
1. `scripts/derive-capability-args.ts` missed delegation, so two manifests declared `{}` for a runner that genuinely reads an arg.
2. The hub publish template declared `ui2api 0.1.0` on a `0.2.0` build; its six key names were a FOURTH hand-typed copy of a contract that also lived in two other files with no edge between them.
3. The daemon declared `invalid_json` and `payload_too_large` while the code path made them unreachable.

## YOUR TASK — the browser/posture layer, which is this project's highest-risk code

This project drives a REAL browser through a user's own logged-in session, and its own docs record that headless is what gets it blocked (measured: `--headless=new` → `ERR_CHALLENGE`; a HEADED Chrome on `Xvfb :99` → a real DOM-read answer). The launch seam is `launchBrowser()` in `src/runtime/browser.ts`, and the bench rule in this repo is that EVERY browser launch must go through it — never `launch()` a browser ad-hoc.

1. **Inventory every launch site.** Grep for `chromium.launch`, `launchPersistentContext`, `connectOverCDP`, `launchServer`, and any Playwright/Puppeteer entry point across the files you own AND, read-only, the rest of `src/`. For each: does it go through `launchBrowser()`, and does it inherit the posture (headed/headless, real-Chrome-vs-bundled-Chromium, attach-vs-launch, the owner's profile, the sandbox flag)? **A launch that bypasses the seam is this repo's most serious class of defect**, because it silently loses the stealth posture the whole project exists to provide. Report every bypass with file:line, or state plainly that you found none — and prove the "none" by a gate.
2. **Inventory every hand-maintained mapping or lookup** in your files: env-knob name→effect tables, profile paths, default ports, binary names, capability-id maps, site→url maps, a `Record<…>` literal, a `switch` that a human keyed by site id. For each, say whether the key set is DERIVED from code or TYPED by a human, and whether it has ACTUALLY drifted (measure; a measured zero is a real result I want reported).
3. **Fix the ones that are safe to fix, by DERIVATION**, in dependency order, with these disciplines:
   - Behaviour-identical on today's data; prove identity across the full surface.
   - Check for import CYCLES before adding an edge, and say what you checked. `src/runtime/browser.ts` is imported by many modules.
   - **A published contract is not rot.** If a value is an env-knob name, a wire code, a path a consumer writes, or a profile name, the VALUE stays literal even when the KEY set becomes derived. Derive the keys, keep the values typed, and say why. (Precedent from today: the pool's message PREFIX now follows the emitter because it is prose, while the published CODE stays typed.)
   - If a mapping genuinely cannot be derived, it is POLICY not rot — pin it with a test that fails LOUD when derived truth and the table disagree, plus a comment saying what would invalidate it.
4. **Pin EVERYTHING you change or find**, inside a real top-level `test(...)` — never inside a bare `describe` body (this repo's rule: a pin nobody counts is a pin nobody reads). The launch-seam pin is the highest-value one you can write: assert every launch in `src/` routes through `launchBrowser()` and therefore inherits the posture. Prove it RED by adding a bypass in a scratch file, then delete it.
5. **PROOF for every gate**: perturb a real file, capture the real red output naming the offender, restore, confirm `git status --short` clean for what you touched.

## RULES
- **Never weaken the stealth posture.** `UI2API_HEADED` without a display is `headless-degraded` and must stay a NAMED state, not a silent fallback. Never introduce a path that launches a browser headless because a display was "probably fine".
- **Never fabricate a result.** No test may assert `ok:true` from a mocked browser; a mocked seam must still assert the real contract (e.g. that a refusal is reported honestly).
- Do NOT weaken or delete any existing assertion. Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Do not run the full suite (CI runs it in the background). **Do not launch a real browser** — you do not need one; every check here is static or uses a fixture seam. Do not start any daemon. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages. A shorthand stage once swept four in-flight agents' files into my commit.
- New test files must be reported to me so I can wire them into `scripts["test:unit"]` — I own `package.json`, and a gate no script runs is a gate that does not exist.

## VERIFY — report REAL numbers
- The launch-site inventory: every launch in `src/`, and whether it routes through the seam.
- The mapping inventory: keys typed or derived, drifted or not, with the measured drift counts.
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- Each new gate: real `tests`/`pass`/`fail` + the mutation red output.
- `npm run check:verbatim` → pass.

## REPORT BACK
- **Every launch-site bypass, or a proof that there is none.** Lead with this — it outranks everything else in this brief.
- The mapping inventory table with drift measured.
- Each change: derived or pinned, the keys/values split, and the cycle check.
- Every new test file named, for wiring.
- Mutation proofs with real output, and restoration proof.
- Real counts, both tsc results, verbatim gate.
- Anything that contradicts this brief.
