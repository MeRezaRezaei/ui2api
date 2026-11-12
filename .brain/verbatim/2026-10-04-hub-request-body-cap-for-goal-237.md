You are an L1 goal-owner in the TypeScript repo /home/me/Documents/projects/ui2api (node:test, tsx runner, git). Repo root: /home/me/Documents/projects/ui2api.

CHILD LEVEL: L1. You own EXACTLY ONE goal end to end: plan it, edit, run bounded checks, commit, report. Do NOT fix anything outside your file region (src/hub/api.ts + at most ONE new test file you create). Do NOT spawn further agents.

=== YOUR GOAL (GOAL 237) ===
The hub API reads its request body with NO byte cap and NO pause:

  src/hub/api.ts:110-111   (buf += c)   with no cap

So any process that can reach the hub port can stream an arbitrarily large request body and grow the
buffer until the process runs out of memory.

MEASURED CONTRAST (the precedent already exists in this repo — follow it, do not invent a shape):
  - src/prompt/http.ts:679  caps at MAX_BODY_BYTES, answers 413 `payload_too_large` at :715-733
  - src/prompt/openai.ts:1386 caps at 2 MB
This surface was simply missed.

Also relevant and ALREADY CORRECT in this repo (do not regress any of it):
  - src/hub/store.ts:68-75 gates a publish BEFORE mkdirSync, so a refused publish writes nothing
  - src/hub/module-gate.ts validatePublishedModule refuses a module the runtime cannot serve
  - the hub binds 127.0.0.1 by default (UI2API_HUB_BIND is a TRUST knob)
Read those before you change anything, so your cap does not accidentally move a validation to after a
write. If you find that the write already happens before validation somewhere in api.ts, REPORT it —
do not fix it, it is not your region.

=== WHAT TO DO ===
1. Read src/hub/api.ts around the request handling (roughly lines 90-140) and confirm the read really is uncapped. Report if the trace differs from this brief.
2. Port the EXISTING precedent's shape (src/prompt/http.ts:679 + the 413 `payload_too_large` response at :715-733) into the hub's body reader:
   - count bytes as they arrive,
   - call req.pause() (or equivalent backpressure) once the cap is exceeded,
   - respond with the same honest 413 `payload_too_large` error SHAPE the repo already uses — match it exactly,
   - destroy/end the request so memory does not keep growing,
   - and make sure a rejected oversized body can NEVER then be parsed as JSON (no partial-parse path).
3. Choose the cap honestly: look at what promptd's MAX_BODY_BYTES actually is, and note that the hub
   accepts PACKAGE UPLOADS (manifest/profile/recipes/session.lock JSON files via PUT /api/packages),
   so your number must be justified against a real upload payload size, not just copied blindly.
   Put the reasoning in a code comment.
   Do NOT add a new UI2API_* env knob: this repo gates that (test/ci-contract-knob-cites.test.ts + the
   AGENTS.md knob table fails when a knob exists without a documented row). Prefer a named exported
   constant with a comment.
4. Create ONE new test file, test/hub-body-cap.test.ts, proving BOTH directions (mutation-proven):
   - an oversized body gets the honest 413 and is NOT parsed,
   - a realistic package-upload-sized body still works (no over-blocking),
   - MUTATION: temporarily revert your src change, run the test, observe it FAIL with a real exit code, restore, observe it PASS. Report both real exit codes.
   Real loopback server on an ephemeral port. No browser, no network egress.

=== CONSTRAINTS ===
- Every command MUST be bounded: `timeout -k 5 <secs> ...`. A hang must be a named failure (exit 124).
- Do NOT run the full suite (npm run test:unit) — the orchestrator owns that. Run only your new test plus test/hub-mirror.test.ts, test/hub-runtime.test.ts, test/store*.test.ts if present, and any hub gate you affect (bounded).
- Do not weaken or edit any existing gate. No new allow-list entries.
- No new dependencies. Match surrounding style.
- test/gate-wiring.test.ts R4 requires every shipped test/*.test.ts to be named by an npm script in package.json — if you add a test file you MUST also add it to scripts["test:unit"], keeping the `node --import tsx ... --test ` runner PREFIX byte-for-byte intact (only the sorted file-token tail may change). test/doc-numbers-truth.test.ts has a related requirement. Verify BOTH gates after adding your file.
- Another agent is concurrently editing src/agent/acp.ts and its tests. Do NOT touch agent/ files. Stage EXPLICIT paths only, never `git add -A`, and re-check `git status --short` immediately before committing.

=== WHAT TO REPORT BACK ===
- the exact cap logic you added, quoted, and the number you chose with its justification against a real upload size
- proof the oversized body is never parsed (quote it)
- mutation exit codes, both directions
- pass/fail counts with REAL exit codes
- the commit sha
- anything that contradicts the brief (say so plainly rather than forcing the change)
Keep it under 350 words.
