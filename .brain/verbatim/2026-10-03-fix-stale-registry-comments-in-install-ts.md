You are child level **L2**. You own ONE artifact: stale/false comments in `/home/me/Documents/projects/ui2api/src/registry/install.ts`. Fix them, or prove the report wrong.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`src/registry/install.ts`), start time, and that first action's timestamp.

## Context
A verification pass over `docs/ONBOARDING.md` established, by a LIVE run, that this file's comments are **false**:

- Around **lines 9-13** a comment asserts that the default registry URL is "an INTENTIONAL placeholder that always 404s" — that no public community registry is published yet (it carries a GOAL number).
- Around **lines 112-116**, the `isDefault` branch's error hint repeats the same claim, telling a user who hits a fetch error that the registry "is 404 by design" and does not exist.

**Both are false as of now.** Measured by the verifying lane: the default registry `index.json` returns **HTTP 200**; `install --catalog` exits 0 and prints **33** entries; the API reports `private: false`, `default_branch: master`, `pushed_at 2026-09-24`. `docs/ONBOARDING.md` documents this accurately and `test/registry-doc-truth.test.ts` gates the DOCS against reality — so the gate is green while the SOURCE lies, which is why this went unnoticed.

**Why it matters:** a user who trips any unrelated fetch error (offline, DNS, a transient 5xx) is told by the tool itself that the registry does not exist. That is a fabricated verdict — the exact defect class this repo treats as a failure, in a user-facing error path.

## Your task
1. **Verify the facts yourself before editing.** Do not take the numbers above on trust: check the default URL constant, and run the real catalog command (bounded, with a timeout) to see what it returns today. Report what you measured, including whether the count matches the docs.
2. **Correct the comments** so they state the truth: the default registry is real and served; it is maintained by the project; it may still change/be small. Do NOT invent a stability guarantee the code cannot support — say what is verifiable.
3. **Fix the user-facing error hint at ~112-116.** A user hitting a fetch error must be told the truth about *that* failure (network, DNS, non-200, malformed payload) rather than a false claim about the registry's existence. Keep the hint actionable. Be careful: this may be a **runtime string**, not a comment — if so, it is a real behavior change, which is in scope for you here (this file is your artifact), but it must be a minimal, surgical change to the message only.
4. Check whether the same false claim appears elsewhere in this file, and in `src/registry/*.ts` and `src/hub/*.ts`. Fix within your file; **report** any occurrence outside it rather than editing it — siblings may own those.

## Rules
- Fix ONLY `src/registry/install.ts`. Do NOT edit `src/registry/*.ts` other files, `src/hub/**`, `src/prompt/http.ts`, `docs/**`, `test/**`, `skills/**`, `AGENTS.md`, `package.json`, or `.brain/**` (except your registry line).
- Do NOT `git add`, commit, or push.
- Do NOT change package-install behavior, the validation/refusal gates, or any refusal verdict string other than the one false hint. The install write-gate is load-bearing and must be untouched.
- Every command carries `timeout -k 5 <secs>`. Network calls get a real bound. Scratch under `/tmp/codeg-acp/` only.

## Verify before reporting
1. Show the measurement: the default URL constant, and the bounded catalog run with its real output and exit code.
2. `timeout -k 5 30 grep -n "404\|INTENTIONAL placeholder\|no public" src/registry/install.ts` — after your fix, nothing may still assert the registry does not exist.
3. `timeout -k 5 180 npx tsc --noEmit` — clean (src tree).
4. `timeout -k 5 180 npx tsc --noEmit -p tsconfig.test.json` — clean.
5. `timeout -k 5 180 npx tsx --test test/registry-doc-truth.test.ts` — must pass; report the real count.
6. `timeout -k 5 180 npx tsx --test test/validate-packages.test.ts` — must pass (it gates package shape).
7. `timeout -k 5 180 npx tsx --test test/skills-truth.test.ts` — report the real count.
8. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` — OK.
9. `timeout -k 5 30 git diff --stat src/registry/install.ts` — and confirm no other file changed by you.

## Return
Terse: what you measured (with the real command output), the before/after of each changed comment and the error hint, whether the hint was a string or a comment, any occurrence of the same false claim elsewhere (file:line, not edited), and each verification output. If the registry turns out to be genuinely unreachable today, say so and change nothing.
