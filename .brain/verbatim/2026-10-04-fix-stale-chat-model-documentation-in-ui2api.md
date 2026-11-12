You are an L1 goal-owner in the TypeScript repo /home/me/Documents/projects/ui2api (node:test, tsx runner, git). Repo root: /home/me/Documents/projects/ui2api.

CHILD LEVEL: L1. You own EXACTLY ONE goal end to end: plan it, edit the files, run the bounded checks, commit, and report. You must NOT fix anything outside your file region, must NOT spawn further agents.

=== YOUR GOAL (GOAL 233) ===
A published doc states a number that is off by an order of magnitude, and the doc block it sits in is UNGATED — which is why it survived. This project treats stale prose as a real defect class, so this is a first-class fix, not a typo.

=== THE MEASURED DEFECT (re-derive it yourself; do not trust my number blindly) ===
docs/AUDIT.md:91 claims, inside a quoted transcript block at ~lines 82-88:
  # registry packages: 33 | carrying chat.model: 22
Running that block verbatim today yields:
  registry packages: 33 | carrying chat.model: 2   (ids: duckduckgo, gemini)
The other two lines of the SAME block (22 = builtin 10 + packaged 12, and BUILTIN_PROFILES: 11) still reproduce exactly.

WHY it drifted: GOAL 159 added a record-class gate (chatOmittedReason, src/prompt/registry.ts:132) — a package on the chat surface whose measured record class is not ANSWERS gets NO chat key at all. 20 of the 22 surfaced ids therefore carry none. The doc was written before that gate and nobody re-ran the block.

=== ALSO IN SCOPE (same defect class, same region) ===
- capabilities/README.md:89 calls google-ai-search one of "The 11 builtin chat profiles". It is a builtin PROFILE but is NOT a chat model: defaultChatProfiles() yields 22 total / 10 builtin / 12 packaged, with google-ai-search explicitly NOT surfaced (GOAL 147 withdrew it from the chat surface; AGENTS.md:553 and docs/VISION.md:55 already say so). Fix this inventory line so it matches.
- README.md:357 and docs/VISION.md:60 say chat.model is present "only on the servable chat ids GET /v1/models lists (22...)". Literally an upper bound so not false, but with 2 stamped it now reads as 22. Report what you find and fix if it is genuinely misleading.

=== WHAT TO DO ===
1. Re-derive every number you touch with a bounded command and quote the REAL output in your report. Use the same idiom the doc block itself uses:
   cd /home/me/Documents/projects/ui2api && timeout -k 5 200 npx tsx -e 'import { defaultChatProfiles, buildRegistryPackages } from "./src/prompt/registry.ts"; ...'
   (measure; do not guess. If the real number differs from 2, USE THE REAL ONE and say so.)
2. Fix docs/AUDIT.md so the transcript block matches reality, and add ONE short sentence explaining WHY only 2 carry chat.model (the GOAL 159 record-class gate). A bare corrected number teaches the reader nothing and will drift again; the reason is what keeps it true.
3. Fix the capabilities/README.md and README.md / VISION.md lines as measured above.
4. CLOSE THE GAP THAT LET IT SURVIVE: the block is ungated. Extend the existing gate test/registry-doc-truth.test.ts (or add one focused new test file if that is cleaner — your call, justify it) so this transcript block is asserted against the code, not trusted. The gate must be real: prove it by mutating the doc number and showing the gate FAILS (do the mutation, observe the real exit code, restore it). Report both exit codes.
5. Be careful with test/doc-numbers-truth.test.ts and test/host-independence-gate.test.ts GOAL149(b) — the doc-truth gates are sensitive to what you add. A new network fetch in a unit test will fail the host-independence gate; use a loopback or offline approach only.

=== CONSTRAINTS ===
- Every command MUST be bounded with `timeout -k 5 <secs> ...`. A hang must be a named failure (exit 124).
- Do NOT run the full suite (test:unit) — the orchestrator owns that. Run only the gate files you touch (bounded).
- Do not weaken or edit any gate's INTENT. Do not add an allow-list entry.
- Do NOT edit src/ runtime code. If you believe a src change is needed, REPORT it, do not do it.
- Other agents are concurrently editing OTHER files in this same tree. Do not touch, revert, or `git add -A`. Stage EXPLICIT paths only and re-check `git status --short` immediately before committing.

=== WHAT TO REPORT BACK ===
- every number you re-derived, with the command and its REAL output
- the exact doc edits, quoted
- the new gate's design and its mutation-proof exit codes (both directions)
- pass/fail counts
- the commit sha
- anything contradicting the brief (say so plainly)
Keep it under 350 words.
