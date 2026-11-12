You are child level **L2**. You own ONE artifact: reconcile `/home/me/Documents/projects/ui2api/skills/*/SKILL.md` with the CLI contract that has changed underneath them since they were written.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`skills/*/SKILL.md` contract reconciliation), start time, and that first action's timestamp.

## MANDATORY WRITE DISCIPLINE
**Six agents have died on nearby slices by building everything in context before writing.** Make one edit, run `npx tsx --test test/skills-truth.test.ts`, then the next. Never hold more than one edit before writing.

## Why you exist — the specific gap
The skills were written when `generate --acp` was a silent no-op. Since then the CLI's
**contract changed substantially**, and the skills were not updated:
- `skills/ui2api-operate/SKILL.md:196` says *"ACP comes via `hub run --acp`"* — that was a
  **provably dead path** when written (store keyed by `ui2api-site-<host>`, origin built from
  the store key). It is **now live and verified**, so the line became true by accident rather
  than by being written.
- **Nothing in `skills/` mentions `UI2API_ACP_BIND`** — the TRUST knob added with the ACP bind
  gate. An agent that widens the bind would not know it needs a deliberate opt-in, or that the
  default is loopback.
- **Nothing mentions the unknown-flag refusal.** `ui2api prompt "hi" --bogus` now exits 1 with
  a named message. An agent whose harness passes an extra token will hit an error it cannot
  explain from the skill.
- **Nothing mentions `--data-dir` on `hub publish`**, which now matters: the flag is honored
  (it was inert), and without it publish targets `resolve(cwd,"data")` — on a dev machine that
  is the repo's own credential vault.

**And the deeper gap you should judge:** `test/skills-truth.test.ts` checks that every route,
knob and site id a skill names is REAL — it polices **tokens**, not **semantics**. It would
never catch a skill that is accurate about every name it uses while omitting a refusal that now
exists. **Say so plainly in your report if you agree**, because that is a real limit of a gate
that looks comprehensive.

## What to do
1. **Verify each claim above against the code first** — I have measured all four, but do not take my word for it.
2. Update the skills so an agent following them today is not surprised. Specifically: the ACP path must be described as **verified working** (and, if you re-verify it cheaply, say so with evidence — **never claim a round trip you did not run**); `UI2API_ACP_BIND` must appear with its loopback default and deliberate-opt-in nature in the skill that covers running/integrating; the unknown-flag refusal must be stated so an agent knows an unknown token is now a **named error, not a silent ignore**; and `--data-dir` on publish must be pointed at where it matters.
3. Check whether any OTHER statement in the four skills is now stale, and fix or report it.

## Rules
- Fix ONLY files under `skills/`. Do NOT edit `src/**`, `test/**`, `docs/**`, `AGENTS.md`, `package.json`, or `scripts/**`. If a skill's claim is wrong because the CODE is wrong, **report it — do not edit code.**
- Do NOT `git add`, commit, or push.
- **`test/skills-truth.test.ts` still binds you.** Frontmatter stays EXACTLY `name` + `description`; no bare counts; the contract line `Derive live state; never trust a count in this file.` stays verbatim in each; every code claim cites `path/file.ts`; every `UI2API_*` name must exist as a literal in `src/**` or `scripts/**` (`UI2API_ACP_BIND` does — `src/agent/acp.ts`); every route must be registered; every site id must resolve.
- **NEVER fabricate a round trip.** If you run the ACP path to confirm it, use a throwaway `--data-dir` under `/tmp/codeg-acp/`, a free high port proved free first, and real Chrome **headed under the existing `Xvfb :99`** (a headless run is a forgery in this repo). Kill everything you start. **If you do not run it, say the line is updated from the committed code, not from a fresh round trip** — that distinction is the whole point.
- Every command carries `timeout -k 5 <secs>`.

## Verify before reporting
1. `timeout -k 5 200 npx tsx --test test/skills-truth.test.ts` — **all pass**; report the count.
2. `timeout -k 5 200 npx tsx --test test/doc-numbers-truth.test.ts` · `test/knob-effect-truth.test.ts` — pass, real counts (the knob gate will check any `UI2API_*` you name).
3. `timeout -k 5 200 npx tsc --noEmit` — clean (you should not have touched src, but prove it).
4. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` — OK.
5. The skills' own honesty check: **for every claim you changed, state whether it is verified-by-running, verified-by-reading, or unverified.**
6. `timeout -k 5 30 git diff --stat` — confirm only `skills/` changed.
7. Machine left clean: no stray listeners, no Chrome of yours.

## Return — terse, lead with the VERDICT
1. **Which skill claims were stale, and what is each now?**
2. Whether you ran the ACP path or read it from code — **be explicit, this is the honest core of your report.**
3. Whether you agree the gate polices tokens and not semantics, and what the cheapest fix for that limit would be (do not implement it).
4. Any claim you found wrong because the CODE is wrong (reported, not fixed).
5. Each verification output.

Do not end mid-sentence.
