You are an L1 goal-agent in /home/me/Documents/projects/ui2api. You own ONE slice (SLICE 161-B). Do NOT expand into the other slice, do NOT re-plan the goal, do NOT spawn subagents. Get to the FIX fast — three previous lanes at this goal died in the analysis phase before writing anything, so read only what you need and edit early.

## THE GOAL, AND YOUR SLICE OF IT

The operator's own decisive test: *"can a consumer be added with zero knowledge of ui2api?"* Nothing gates it. GOAL 161 measures the leak.

**Your slice is the CONSUMER ACCOUNT PROJECTION and the SOURCE-SIDE LEAK SITES** — everything that puts ui2api internals into a response or a doc OTHER than the /v1 error-body sink. A sibling lane (161-A) owns the /v1 + /capability error-body redaction sink in `src/prompt/http.ts` and `src/prompt/openai.ts`. You must not touch those two files.

## ALREADY ON DISK — DO NOT REWRITE IT

`test/probe-leak.test.ts` (326 lines, a closed leak-set gate) and `src/prompt/consumer-surface.ts` (62 lines, a `ConsumerAccount` projection: `consumerAccountFields()`, `consumerAccount(row)`, `consumerAccounts(rows)`) are already on disk from a killed lane, plus a modified `test/consumer-abstraction-gate.test.ts`. `test/probe-leak.test.ts` currently FAILS. Read its `LEAKS` table — that table is your work list.

The failures YOU own are these:

    LEAK #3 (disclosure): a 200 on the consumer surface carries NO vault row verbatim
    LEAK #3 (why it is a leak and not a convenience): the row is USABLE without the internals
    ABSTRACTION GATE: a consumer needs zero knowledge of ui2api internals
    every forbidden token still resolves at its cited site (anti-rot for the blacklist itself)
    ABSTRACTION LEAK: the forbidden list is derived from the code, not guessed
    bidirectional agreement, no hardcoded direction, both sets non-empty

The `the driver error is not echoed: …` and `ABSTRACTION LEAK: no /v1 error body may carry a browser-internal token` failures belong to lane 161-A and will still be RED when you finish. **Expected. Do not fix them, do not weaken the gate to make them green.**

## YOUR JOB, IN PRIORITY ORDER

1. **The vault-row disclosure.** `GET /capabilities?site=&account=` (and `/registry`, `/sites`) currently publish raw `StoredAccount` rows: 7 internal fields including `profileDir`, an absolute host path, plus the credential-store vocabulary (`no cookies and no localStorage`). Wire `src/prompt/consumer-surface.ts` in at that seam so the wire shape is `ConsumerAccount` and the internals never leave the process. The gate requires the row to stay USABLE without the internals — a consumer must still be able to select an account by it.

2. **`GET /capabilities?site=&account=` REFUSING without a vault identity.** A consumer asking a legitimate question about a CAPABILITY currently gets a vault/account error. Fix the seam so the capability answer is the answer, and an unknown or withheld account produces a NAMED refusal that names the ACCOUNT the caller asked for and nothing about the vault's internals.

3. **The source-side leak sites** in the `LEAKS` table that are yours: `src/runtime/session-store.ts` (`profileDir`, `no cookies and no localStorage`), `src/prompt/driver.ts` (`GOAL 46`, `stale-echo`, `--login`, `src/profile/profile.ts`, `--profile`), `src/prompt/posture.ts` (`UI2API_HEADED`, `chrome sandbox disabled`), `src/runtime/requirements.ts` (`UI2API_ATTACH_PORT`, `headed (`), `src/prompt/pool.ts` (`no browser handle`, `browser.isConnected()`, `pool saturated`, `pool_queue_timeout`), `src/runtime/browser.ts` (`connectOverCDP`), and the `capabilities/**/metadata.json` prose blobs (`vault replay`, `headed real-Chrome`, `Xvfb`, `EdgeOne`, `BARD_EMBED_CHAT_STORAGE_KEY_V2`, `x-msh-shield-data`) which the registry republishes verbatim to every consumer.

4. **The anti-rot pin itself.** `every forbidden token still resolves at its cited site` and `the forbidden list is derived from the code` are BROKEN and you own repairing them. Their line cites rotted when concurrent lanes shifted those files. Make the cites content-anchored — resolve a token by SEARCHING the file for it, not by trusting a hardcoded line number. A line cite is what rotted, three times now. The pin exists so the blacklist cannot rot into meaninglessness; a pin that rots on every unrelated edit trains the next reader to ignore it.

5. Why the PARKED gate `.brain/parked-gates/abstraction-leak-truth.test.ts` was parked. Read it. If it fails because the leak is real, that is the work. If it fails mechanically, say which, plainly. Do not just un-park it and declare victory.

## HARD CONSTRAINT ON HONESTY

**NEVER WIDEN THE AUTH SURFACE.** If a fix tempts you to "let anyone query any account", that is exactly wrong — it trades a leak for a credential-boundary failure. An unauthenticated caller asking about another user's account must still be refused. Fix the WORDING and the SHAPE of the refusal, not the permission. And a refusal that names MORE than it should is still a leak; one that names LESS is the silent-failure defect. The middle is: name what the caller can act on, leak nothing else.

**A REDACTED MESSAGE MUST NOT BECOME A USELESS ONE.** Keep the diagnosis, drop the internals. The model to hit is `no answer appeared on <site> within <n>ms — the page may be behind a consent wall`: what happened, which site, what the caller can do.

## FILES

- You own: `src/prompt/consumer-surface.ts`, `src/runtime/session-store.ts`, `src/prompt/driver.ts`, `src/prompt/pool.ts`, `src/prompt/posture.ts`, `src/runtime/requirements.ts`, `src/runtime/browser.ts`, `capabilities/**/metadata.json`, `test/probe-leak.test.ts`, `test/consumer-abstraction-gate.test.ts`, `.brain/parked-gates/abstraction-leak-truth.test.ts`, `src/prompt/registry.ts`, `scripts["test:unit"]` + README's file count.
- You must NOT edit: `src/prompt/http.ts`, `src/prompt/openai.ts` — lane 161-A owns them RIGHT NOW.
- If you add a test file, wire it into `scripts["test:unit"]` AND update README's unit-test file count, or the GOAL 145 pin reports it unrun.
- Repo state: everything else is committed. Do not `git add -A`, do not commit, do not `git checkout`/`git stash` anything you did not write.

## RULES

- EVERY command gets a real timeout: `timeout -k 5 200 npx tsx --test test/<file>.test.ts`. Exit 124 is a NAMED FAILURE you report.
- Run TARGETED test files. The full suite is CI's lane.
- Read before editing. No wholesale rewrites. ADD NO COMMENTS unless the code cannot be read without one; where a comment explains a HONESTY/SECURITY rule, write prose that names the reason.
- If you cannot prove something, say so. A named unproven beats a confident guess.

## DELIVER

1. Why the parked gate was parked — mechanical truth, not a guess.
2. The closed leak set with each entry's before/after, ranked worst-first.
3. The account projection: the exact wire shape before and after, and why the row is still usable without `profileDir`.
4. The exact refusal wording you landed for the `/capabilities?site=&account=` case and your reasoning.
5. How you de-rotted the anti-rot pin, quoted.
6. Commands run and real output (`# pass`, `# fail`).
7. Files changed.
8. What you could NOT prove, named plainly.
