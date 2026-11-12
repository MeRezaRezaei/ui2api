You are child level **L2**. You own ONE artifact: two assertions in `/home/me/Documents/projects/ui2api/test/registry-doc-truth.test.ts` that PIN A FALSE CLAIM into the source. Fix them, or prove they should stay.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`test/registry-doc-truth.test.ts`), start time, and that first action's timestamp.

## The defect — a gate that encodes a lie as an invariant
This file is a gate: it holds the DOCS honest against reality. It worked. But it **also required the source to keep asserting something false**, which is why nobody noticed the source was wrong.

Measured, live, today: the default registry **is** published and served —
`https://raw.githubusercontent.com/MeRezaRezaei/ui2api-registry/master/index.json` → **HTTP 200**, 7198 bytes, **33 entries**, `install --catalog` exits 0; the API reports `private: false`, `default_branch: master`, `pushed_at: 2026-09-24`.

A sibling lane has just corrected `src/registry/install.ts`: the header comment and the `isDefault` branch's runtime hint no longer claim "no public community registry is published yet … an INTENTIONAL placeholder that always 404s". The hint now names the REAL failure (offline/DNS/proxy, a 5xx or rate limit, a non-JSON body) instead of telling a user the registry does not exist.

That leaves this file **RED** — 25 pass / 2 fail — because it asserts the opposite:

1. Around **line 688**: `assert.match(INSTALL_SRC, /no public community registry is published/i)` — requires the false comment to be present in the source.
2. Around **line 900**: `assert.match(err.message, /no public community registry is published/i)` — requires the false runtime hint. Note that assertion's own **stated intent** (around line 904) is *"sent readers hunting for a repo that does not exist"* — the intent is **right**; only the regex is wrong, because the new message now names the actual fetch failure.

## Required fix
Invert both from "must contain the lie" to "must NOT contain it", and assert the truth instead:
- the source and the hint must **not** claim the registry is unpublished / a 404-by-design placeholder;
- the hint **must** name a real, actionable cause (connectivity / DNS / proxy, an upstream 5xx or rate limit, a non-JSON body) and, if it still offers an escape hatch, that `--registry` / `UI2API_REGISTRY_URL` still works;
- keep asserting the behavior the second test was actually written to protect (a user must not be sent hunting for a repo that does not exist) — just assert it against the corrected message.

**Read the whole file first.** There is likely a helper (`srcClaimFiles()`) that classifies source files by a *publishedness* direction, and there may be other assertions leaning on the same fiction. Fix the class, not just the two lines the sibling's diff happened to break. If some other assertion in this file also encodes the old belief, correct it too and say so.

**A caution that matters:** this file exists to stop the DOCS lying. Do not weaken it into meaninglessness. A test that only asserts a string is absent proves little. Every assertion you write must fail if someone reintroduces a false "this registry does not exist" claim, and must fail if the error hint stops telling the user anything actionable.

## Rules
- Fix ONLY `test/registry-doc-truth.test.ts`. Do NOT edit `src/**`, `docs/**`, `skills/**`, `AGENTS.md`, `package.json`, `scripts/**`, or any other test. (`src/registry/install.ts` is a sibling's artifact — read it, do not touch it.)
- Do NOT `git add`, commit, or push.
- Assert inside real top-level `test(...)` calls, never a bare `describe` body — `test/assertions-are-counted.test.ts` enforces this and the repo was bitten by it before.
- Match the file's existing style and comment density; the repo values gates that explain *why* they exist.
- Every command carries `timeout -k 5 <secs>`. Network calls get a real bound. Scratch under `/tmp/codeg-acp/` only.

## Verify before reporting
1. `timeout -k 5 200 npx tsx --test test/registry-doc-truth.test.ts` — ALL pass; report the real count (it was 27 before the sibling's change).
2. **Prove your assertions bite.** In `/tmp/codeg-acp/`, copy the source/hint text, reintroduce the false claim, and show your assertions FAIL; then remove it and show they pass. A test you cannot make fail is not a test.
3. Confirm the file still gates the DOCS: show which doc claims it checks and that they are still checked.
4. `timeout -k 5 180 npx tsc --noEmit -p tsconfig.test.json` — clean.
5. `timeout -k 5 200 npx tsx --test test/assertions-are-counted.test.ts` · `test/gate-wiring.test.ts` · `test/doc-numbers-truth.test.ts` — all pass.
6. `timeout -k 5 200 npx tsx --test test/skills-truth.test.ts` — report the real count.
7. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` — OK.
8. `timeout -k 5 30 git diff --stat` — confirm you changed only this file (plus your registry line).

## Return
Terse: the before/after of each assertion you changed and why, any OTHER place in the file that encoded the old belief, your fail-the-test proof from step 2, and each verification output.
