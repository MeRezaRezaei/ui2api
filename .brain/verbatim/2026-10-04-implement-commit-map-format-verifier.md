You are an L1 goal-owner in the TypeScript repo /home/me/Documents/projects/ui2api (bash + node:test, git). Repo root: /home/me/Documents/projects/ui2api.

CHILD LEVEL: L1. Own EXACTLY ONE goal. Stay in your region. Do NOT spawn agents.

**WORK BRISKLY AND COMMIT EARLY.** Four lanes on broad tasks in this session died without writing
anything. Keep this change SMALL. Do the minimum that genuinely closes the item, commit, then report.

=== GOAL (docs/ACTIVE-WAVE.md OPEN ITEM #5) — no consumer exists ===
`scripts/ci/make-public-repo.sh` only PRODUCES a commit-map (around :189-190 private-full, :354-359
public-sanitized). **Nothing in the tree CONSUMES it.** The map is a SHA correspondence (`old -> new`,
header `old  new`) — NOT a content diff — and `docs/RECONSTRUCTION-RUNBOOK.md` is prose plus a format
pin.

The runbook's own §8.1 records that the producer's ORIENTATION COMMENT was wrong before 2026-10-01,
which is the argument for a consumer that EXECUTES the documented procedure instead of a human
reading prose. Do NOT build anything like `scripts/ops/resume-state.sh` — the plan file explicitly
says it resumes a SESSION, not a REPOSITORY, and conflating them is "a gate that looks present and
fires on nothing".

=== DO EXACTLY THIS ===
1. Read ONLY the map-format parts: the section of `docs/RECONSTRUCTION-RUNBOOK.md` describing the
   map's format, and `scripts/ci/make-public-repo.sh` around :180-200 and :350-365. (Do not read the
   whole runbook — read the format section only.)
2. Write ONE small script `scripts/ci/verify-commit-map.sh` that takes a map file path as $1 and
   VERIFIES it, failing with a NAMED reason when it diverges from what the runbook documents. At
   minimum, and derived from the runbook rather than invented:
   - the header is exactly `old  new` in that orientation (this is the orientation the runbook says
     was once wrong — that is the whole reason this consumer is wanted);
   - every data row has exactly 2 whitespace-separated sha-shaped fields;
   - a sha that is all zeros (the pruned-commit case the runbook describes) is ACCEPTED, and you say
     so in a comment, because that is a real state, not an error.
   Make the checks honest: if the format has a shape you cannot verify, do not invent a check for it.
3. PROVE IT BITES, cheap and real, with exit codes both directions:
   - good synthetic map -> exit 0;
   - flip the header orientation -> must exit NON-ZERO with a named reason;
   - a row with a missing field -> must exit NON-ZERO.
   Use synthetic fixtures in a temp dir (`mktemp -d`). NEVER run git filter-repo against the real repo.
   NEVER push, NEVER touch a remote, never mutate the real repo history.
4. Add ONE node:test file that runs your script against a good and a corrupt synthetic map, proving it
   bites. Report its path — DO NOT register it in package.json (the orchestrator owns that) and do NOT
   run test/gate-wiring.test.ts or R4.
5. Commit explicit paths only (never `git add -A`).

=== CONSTRAINTS ===
- Every command bounded: `timeout -k 5 <secs> ...`. A hang is a named failure (exit 124).
- Do NOT run the full suite — the orchestrator owns it.
- Your region: the NEW `scripts/ci/verify-commit-map.sh`, your NEW test file, and
  `docs/RECONSTRUCTION-RUNBOOK.md` ONLY if a correction is strictly required (prefer not to edit it).
  Other lanes are concurrently editing src/cli.ts, src/registry/safe-segment.ts,
  src/prompt/verification-class.ts, src/prompt/error-redaction.ts, test/error-redaction.test.ts,
  test/prompt.test.ts, test/session-store.test.ts, test/helpers/. Do NOT touch those, and do not
  revert them.
- Other lanes' uncommitted work is in the tree — stage EXPLICIT paths only so you do not sweep it in.

=== REPORT (under 250 words) ===
- the map's real format as you verified it, and which checks you derived from the runbook vs invented
  (state this explicitly)
- the script's checks, briefly quoted
- exit codes for all three cases (good, flipped header, malformed row)
- your test file path (unregistered)
- the commit sha
- anything contradicting the brief — say so plainly
