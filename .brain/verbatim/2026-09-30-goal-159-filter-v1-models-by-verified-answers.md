You are an L1 goal-agent in the ui2api repo at /home/me/Documents/projects/ui2api. You own EXACTLY ONE goal (GOAL 159) end to end. Do not expand into a neighbour's goal, do not re-decide the goal, and do not spawn further subagents unless the work is itself parallel-shaped.

## THE GOAL (verbatim from .brain/verbatim-goals.md, ROUND N+111)

GOAL 159: `/v1/models` advertises 22 models and 2 provably answer; GOAL 155's decision is still prose because nothing in `src/` reads the record.

Reality, MEASURED: `grep -rn 'model-verification' src/` = 0 hits (re-measured 2026-09-30). The record's only reader is test/model-verification-consistent.test.ts, which proves the RECORD is well-formed while saying nothing about what /v1/models serves. GET /health reports counts.chatModels = 22 on a service where 2 models provably answer a prompt (duckduckgo, gemini), 2 serve real text that misses the token (v0, venice), 11 need a human login (named sign-out), 3 sit behind an anti-bot challenge (grok, perplexity, t3chat) and 4 have no composer (copilot, codex, blackbox, notion). A consumer gets an IDENTICAL provider list whether 0 or 22 answer.

AND THE ADVERTISEMENT IS NOT EVEN FILTERED BY WHAT IS KNOWN. /v1/models inclusion keys on `defaultChatSurface()` alone (src/prompt/registry.ts, GOAL 34's gate: composer/answer selectors parse). That gate asks "can we address this id", never "can it answer". The two questions have been conflated into one boolean, and the second is the one the operator cares about.

The class: a record that exists but is never read is documentation wearing a contract's clothes.

## WHY THIS IS THE MISSION, NOT A COSMETIC CHANGE

The operator's core verbatim: "full feature … so we can we can connect other ai agents to these sites". A consumer materialising one provider per advertised model is THE mission, and it currently builds on a list where 20 of 22 cannot answer. GOAL 155 already decided this in prose — "`/v1/models` must not advertise a model that cannot answer"; "a consumer that gets 2 of 22 is worse off than one honestly offered 2" — and it was never wired.

## SUCCESS CRITERIA (verbatim, all six are required)

1. `src/` READS THE RECORD. /v1/models (and whatever else materialises a provider list for a consumer) includes a model only when its verification record's class is `ANSWERS`. `grep -rn 'model-verification' src/` must be > 0 and the read is asserted, not documented.
2. THE FULL CATALOGUE STAYS REACHABLE — /registry and /sites keep every id with its honest metadata status. The restriction is on the PROMISE surface only, exactly as GOAL 155 decided. A model that cannot answer must still be discoverable, just not advertised as a provider.
3. THE HONEST COUNT IS REPORTED, NOT HIDDEN. The /v1/models response carries the restricted set AND the reason (measured, not omitted), so a consumer can tell "this service offers 2" from "this service hides 20". /health reports the same split.
4. THE GATE FAILS WHEN THE ADVERTISED SET DRIFTS FROM THE RECORD'S ANSWERS SET — in either direction, including the case where a model is advertised without a record. Hermetic pin, mutation-proven.
5. `defaultChatSurface()` AND THE CONSUMER SURFACE STOP BEING THE SAME BOOLEAN. The "can we address it" question (routing/selector shape, GOAL 34) and the "does it answer" question (measured round trip) are separate, separately-named gates that both feed the served surface. A model failing one is not silently failing the other.
6. Gates: `npx tsc --noEmit` 0, `npm run typecheck` 0, `npm run build` 0, `npm run test:unit` green, `check:verbatim` + `check:verbatim:goals` OK. A live re-sweep stays a DATED RECORD, never a CI test.

## HONESTY CONSTRAINTS (binding — this is the one most likely to be got wrong)

- THIS GOAL MUST NOT BE SHIPPED AS "2 models" PRESENTED AS A SUCCESS. Two provably answering models is a MEASUREMENT, and the honest headline is "the advertised surface was a 22-entry promise that 20 of 22 could not keep". Restricting /v1/models makes the promise true AND makes the service smaller; report both facts together, in those words.
- DO NOT TOUCH THE 11 SIGN-OUT ROWS — those are a human login action, not a code fix. This goal does not attempt to resolve them.
- THE RESTRICTION READS THE RECORD ONLY. It never invents, upgrades, or infers a class. If the record file is missing or unparseable, the honest behaviour is a NAMED refusal, not a silent "serve everything" and not a silent "serve nothing".
- A record whose class is not ANSWERS must not be advertised — but a MISSING record must also not be advertised. Handle that case explicitly and say which way you chose and why.

## FILES

- Read first: src/prompt/registry.ts (defaultChatSurface, packageStatusOf), src/prompt/openai.ts (/v1/models handler), capabilities/model-verification.json (the record you will read — DO NOT EDIT IT, another agent owns it this wave), test/model-verification-consistent.test.ts (the record's existing gate, for its shape), docs/ONBOARDING.md + README.md (the consumer-facing docs, which may need the new honest-count wording).
- You own: src/prompt/registry.ts, src/prompt/openai.ts, and any NEW gate test file for criterion 4 (pick a clear name). You may edit README/ONBOARDING if and only if a consumer-facing claim becomes false.
- You must NOT edit capabilities/model-verification.json or test/model-verification-consistent.test.ts — GOAL 158's agent owns those this wave and is editing them concurrently. Read them; do not write them.

## HARD OPERATING RULES

- EVERY command gets a real timeout sized to its real expected duration: `timeout -k 5 180 npx tsx --test test/<file>.test.ts`. Exit 124 is a NAMED FAILURE you report, never a silent retry loop.
- Run TARGETED test files, not `npm run test:unit` (two sibling agents are running tests on this box concurrently; the full suite is CI's lane). CI will be fired by the orchestrator.
- SHARED WORKTREE: three agents share this one checkout. Do NOT run `git add -A`, do NOT run `git commit`, do NOT run `git checkout`/`git stash`/`git restore` on anything you did not write. Leave your work in the tree and report the exact file list.
- Before editing any file, read it. Do not rewrite a file wholesale to make a small change.
- ADD NO COMMENTS unless the code genuinely cannot be read without them — and where a comment explains a HONESTY rule (why a model is withheld, what it forbids), write it as prose that names the reason.
- Follow the repo conventions in AGENTS.md. Never fabricate a verification, a test pass, or a measurement.

## DELIVER, in your final message

1. Where `src/` now reads the record, quoted.
2. What /v1/models serves now for the MEASURED record (2 ANSWERS models), and what /registry and /sites still serve — the two are different and the difference is the point.
3. How the honest count reaches the consumer (the exact JSON shape you emit) and how /health reports the split.
4. The RED-then-GREEN evidence for criterion 4 (quote the failing run and the passing run).
5. The exact commands you ran and their real output lines (`# pass`, `# fail`, tsc exit code).
6. The exact list of files you changed.
7. Anything you could NOT prove, named plainly, and anything you saw in a file you do not own that the orchestrator should route to the right agent.
