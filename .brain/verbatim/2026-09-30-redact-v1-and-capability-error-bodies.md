You are an L1 goal-agent in /home/me/Documents/projects/ui2api. You own ONE slice (SLICE 161-A). Do NOT expand into the other slice, do NOT re-plan the goal, do NOT spawn subagents. Get to the FIX fast — three previous lanes at this goal died in the analysis phase before writing anything, so read only what you need and edit early.

## THE GOAL, AND YOUR SLICE OF IT

The operator's own decisive test: *"can a consumer be added with zero knowledge of ui2api?"* Nothing gates it. GOAL 161 measures the leak.

**Your slice is the ON-WIRE ERROR REDACTION SEAM: the /v1 and /capability error body.** This is the highest blast radius of the two slices and it is yours ALONE.

## ALREADY ON DISK — RESTORE-FREE, IT IS ALREADY THERE

`test/probe-leak.test.ts` is on disk (326 lines, a closed leak-set gate) and `test/probe-leak.test.ts` currently FAILS. Do not rewrite it. Read its `LEAKS` table and its `REAL_DRIVER_ERRORS` array. The relevant failures you own are these, replayed through a real daemon and currently RED:

    the driver error is not echoed: "no composer found on copilot (https://copilot.microsoft.co"…
    the driver error is not echoed: "no composer found on huggingchat (https://huggingface.co/c"…
    the driver error is not echoed: "page died reading the composer — Target page, context or b"…
    the driver error is not echoed: "no stored session for gemini account \"x\" on gemini.google."…
    the driver error is not echoed: "copilot: newChat reset not verified on copilot: after clic"…
    ABSTRACTION LEAK: no /v1 error body may carry a browser-internal token

The other failures in that file (`every forbidden token still resolves at its cited site`, `the forbidden list is derived from the code, `, and the `/capabilities` vault-row ones) belong to SLICE 161-B and the other lane. **They will still be RED when you finish. That is expected and correct. Do not try to fix them, and do not weaken the gate to make them green.**

The sixth message in `REAL_DRIVER_ERRORS` — `no answer appeared on copilot within 30000ms. The page may be behind a consent wall — tune the profile's 'dismiss' selectors.` — is the model of what a NON-leaking message reads like. Aim every redaction at that level of usefulness.

## YOUR JOB

1. Find the seam where a driver's thrown error becomes a JSON error body. It is in `src/prompt/http.ts` (and `src/prompt/openai.ts` for /v1) — grep for where `e.message` or the driver error reaches the `error.message` field of a response.
2. Redact at that ONE seam, not at each throw site (the other lane owns the throw sites' own files; you own the sink). Every one of the six messages above must survive the redaction with its DIAGNOSIS intact while losing every internal token: the repo source file, `--profile`/`--login` CLI flags, `UI2API_*` env knobs, internal gate names (`GOAL 46`, `stale-echo`), Playwright verbatims (`Target page, context or browser has been closed`), DOM-locator language (`no composer found on`, `Page title:`, selector syntax), the session/vault vocabulary, absolute paths, and request headers like `x-msh-shield-data`.
3. **THE CRITICAL CONSTRAINT: a reduced message must not become a useless one.** `no answer appeared on <site> within <n>ms … may be behind a consent wall` is the shape to hit: what happened, which site, what the caller can do. Compare your redacted copilot message against the model one, in writing, in your report. A redaction that strips the whole diagnosis is over-correction — the same mistake CI caught in the PHP generator, and it is a failure, not a safety win.
4. Make the redaction a NAMED, testable thing in the repo (a function with a name that says it redacts), not a scatter of `.replace()` calls. A sink nobody can unit-test is a sink that rots.
5. Prove RED-then-GREEN for the six messages, quoting both runs.

## HARD CONSTRAINT ON HONESTY

**NEVER WIDEN THE AUTH SURFACE.** If a redaction tempts you to expose more, that is backwards. An unauthenticated caller asking about another user's account must still be refused — fix the wording and the shape of the refusal, not the permission. No cookie, token, absolute path, prompt text or answer text may appear in any error body, ever.

## FILES

- You own: `src/prompt/http.ts`, `src/prompt/openai.ts`, and the redaction module you create.
- You must NOT edit: `src/prompt/registry.ts`, `src/prompt/driver.ts`, `src/prompt/pool.ts`, `src/prompt/posture.ts`, `src/runtime/requirements.ts`, `src/runtime/session-store.ts`, `src/runtime/browser.ts`, `src/runtime/dom-primitives.ts`, `src/profile/profile.ts`, any `capabilities/**`, `test/probe-leak.test.ts`, `test/consumer-abstraction-gate.test.ts`. Another lane is editing some of those RIGHT NOW.
- If you add a test file, it MUST be wired into `scripts["test:unit"]` in package.json AND README's unit-test file count updated, or the GOAL 145 pin reports it unrun. Prefer extending `test/probe-leak.test.ts`'s existing structure ONLY IF it does not conflict — it does conflict (other lane owns it), so prefer a new file, wired correctly, OR no new file.
- Repo state: everything is committed except the three untracked/modified files named above. Do not `git add -A`, do not commit, do not `git checkout`/`git stash` anything you did not write.

## RULES

- EVERY command gets a real timeout: `timeout -k 5 200 npx tsx --test test/<file>.test.ts`. Exit 124 is a NAMED FAILURE you report.
- Run TARGETED test files. The full suite is CI's lane.
- Read before editing. No wholesale rewrites. ADD NO COMMENTS unless the code cannot be read without one; where a comment explains a HONESTY/SECURITY rule, write prose that names the reason.
- If you cannot prove something, say so. A named unproven beats a confident guess.

## DELIVER

1. Where the redaction lives, quoted.
2. For each of the six messages: the exact bytes before, the exact bytes after, and one sentence on why the after-message is still actionable.
3. RED-then-GREEN evidence quoted.
4. Commands run and real output (`# pass`, `# fail`).
5. Files changed.
6. What you could NOT prove, named plainly.
