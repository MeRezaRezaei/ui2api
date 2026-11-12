Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Another agent is working in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY `test/registry-doc-truth.test.ts`. Do NOT touch `README.md`, `AGENTS.md`, `docs/**`, any other `test/**` file, or `src/**`.

## THE FAILURE — measured on GitLab CI, pipeline 218, job 437

The full unit suite ran **1299 tests / 1292 pass / 2 fail**. Two failures are yours:

```
✖ GOAL 116 — the not-published claim is pinned to the 404 it is written for (hermetic: no third party's uptime) (254ms)
✖ LIVE: the docs' published/not-published claim matches what the registry actually serves (opt-in; UI2API_REGISTRY_LIVE=1) (253ms)
```

**WHY THEY ARE RED, and it is not a bug in the test — the world changed.** Measured today, by a command, not by reading a doc:
- `https://api.github.com/repos/MeRezaRezaei/ui2api-registry` → **HTTP 200**
- `private: false`, `fork: false`, `archived: false`, last push **2026-09-24T08:10:31Z**
- default branch **`master`** (NOT `main` — `…/main/index.json` answers 404, so the code's wrong-branch hint is real)
- `https://raw.githubusercontent.com/MeRezaRezaei/ui2api-registry/master/index.json` → **HTTP 200**, **33** entries (29 `unreviewed`, 4 `reviewed`)
- `fetchRegistryIndex(DEFAULT_REGISTRY_URL)` resolves 33 entries; `ui2api install --catalog` works with no `--registry` and no env var

**The docs have already been corrected** (committed by the orchestrator, not by you): `README.md`, `docs/ONBOARDING.md` and `docs/VISION.md` now state the registry IS published, with a dated measurement and a re-derivation command. Nine claims were fixed.

So your file's two halves are now red **because they encode the OLD world**:
- the hermetic half asserts the docs claim "not published" and that the world 404s — a direction it hardcodes, so it goes red the moment the docs are corrected;
- the live half does the same.

## WHAT TO FIX — and the judgement matters more than the edit

The GOAL 116 intent is: **the docs' claim about the registry must agree with what the registry actually serves.** A test hardcoded to ONE direction does not test that; it tests a snapshot of the world, and it fails for the wrong reason when the world legitimately changes. Your job is to make it test the AGREEMENT, in both directions, so that the only reason it can go red is "the docs and the world disagree" — which is the defect worth failing on.

Requirements:
1. **Hermetic half: no network, and it must still have teeth.** It must assert that every doc in the claim set states a claim (silence is NOT agreement — a doc stripped of its claim must fail), and that all docs state the SAME one. **Do not hardcode which direction is correct** — the hermetic half should pass in either world state, because the live half is what supplies the truth. That split is the whole point.
2. **Live half (opt-in on `UI2API_REGISTRY_LIVE=1`, which CI sets):** assert every claiming doc's direction matches the world, AND that a doc's printed entry COUNT matches `index.json`, AND that a printed count carries a `measured <date>` (an undated world-fact cannot be audited), AND that any command the doc offers to re-derive the claim is still dispatched by `src/cli.ts` — a renamed subcommand otherwise turns "re-derive this" into a command that errors, leaving the claim un-falsifiable while looking self-verifying.
3. **Derive the doc set from disk** (`readdirSync` over `README.md` + `AGENTS.md` + `docs/*.md`, and any code file that makes the claim), so a NEW doc joins the audit automatically. Do not hardcode the current three or four filenames. A gate that only knows the files that existed when it was written is the same rot in a different shape.
4. **Keep the existing "no third party's uptime in `test:unit`" contract** — the default `test:unit` run must still skip the network half. That constraint is why the hermetic half has to carry the weight on its own.
5. **PROOF.** Mutation-prove each new assertion against the real predicates: a flipped direction, a doc stripped of its claim (the anti-vacuity one — without it a doc could be deleted of its claim and pass), a wrong count, an undated count, and a dead derivation command. Capture the real red output for each.
6. **Note the coverage gap that caused this to be possible**, and close it if it is cheap: the claim set was only `README.md` + `docs/ONBOARDING.md`, while `docs/VISION.md` made the same claim and was in no set — and the offline half even hardcoded the OPPOSITE requirement for VISION/STEALTH. A doc outside the set could not fail.

## RULES
- Do NOT weaken or delete any existing assertion; you are re-expressing a pin that hardcoded a world-state, and the re-expression must be STRONGER (more docs, more directions, plus count/date/derivation) than what it replaces.
- Never assert a fact about the world you did not measure.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Pins inside real top-level `test(...)` — never inside a bare `describe` body.
- **Do not couple to `test/helpers/` or another gate's exports** — several agents edit those concurrently, and this file already has a local-derivation rule for that reason. Derive what you need locally.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages.

## VERIFY — report REAL numbers
- `UI2API_REGISTRY_LIVE=1 npx tsx --test --test-timeout=120000 test/registry-doc-truth.test.ts` → must be green with the knob ON.
- The same file with the knob OFF → green, network half skipped, fast.
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- `npm run check:verbatim` → pass.

## REPORT BACK
- Why the file was red (the direction it hardcoded) and what you did about it.
- Every assertion now present, and which of them can fire for which reason.
- The five mutation proofs with real output.
- How the doc set is derived, and what a new doc would do.
- Real counts both ways, both tsc results, verbatim gate.
