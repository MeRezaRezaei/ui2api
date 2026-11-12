You are an L1 goal-owner in the TypeScript repo /home/me/Documents/projects/ui2api (node:test, tsx runner, git). Repo root: /home/me/Documents/projects/ui2api.

CHILD LEVEL: L1. You own EXACTLY ONE goal end to end: plan it, edit the files, run the bounded checks, commit, and report. You must NOT fix anything outside the file region named below, must NOT touch any other file except the one test file you create, and must NOT spawn further agents.

=== YOUR GOAL (GOAL 230) ===
A challenged/blocked page currently reads as a SUCCESSFUL BLANK page on the main wigolo DOM path. The project's own documented rule (AGENTS.md, "WHEN A SITE CHALLENGES YOU — reach for WIGOLO, not a retry loop") says: "If wigolo cannot get a real answer either, the result stays ok:false with the named reason" and "keep the honest verdict". That rule is currently violated on the main path.

=== THE MEASURED DEFECT (do not re-derive, but do verify) ===
In src/plugin/wigolo-context.ts:
  - line ~169: async function domFetch(actions, extra = {}) { ... assertAnswerOrigin(out?.url, baseUrl, "fetch answer"); return out; }
  - line ~63-65: function pageMarkdown(out) { return cap(out?.markdown ?? ""); }
The WigoloFetchOutput type (src/runtime/wigolo.ts:71-79) declares error, error_reason, challenge_class, solve_method, http_status. NONE of them is read on this path. wigoloRequest only throws on !res.ok or an {ok:...} envelope (wigolo.ts:395), so an HTTP 200 whose payload carries error/challenge_class sails straight through.
Affected callers that therefore return "" instead of refusing: dom.click (~:249), dom.type (~:259), dom.waitFor (~:272), dom.extract-full (~:319).
PROOF the field is real and meant to be honoured: the sibling path already checks it at ~:288 with `if (out && !out.error ...)`.

=== WHAT TO DO ===
1. Read src/plugin/wigolo-context.ts and src/runtime/wigolo.ts around those lines and confirm the trace above.
2. Make domFetch (or a single shared helper it uses) REFUSE when the response carries a failure signal, instead of returning markdown that silently reads as empty. The refusal must:
   - name the reason using the upstream field (prefer error, then error_reason, then challenge_class, then solve_method, then http_status),
   - be a thrown Error or an explicit refusal value that a caller CANNOT mistake for an empty-but-successful page,
   - NEVER leak a credential: do not echo any token/cookie/authorization value into the message,
   - keep the existing assertAnswerOrigin check intact and in place.
   Prefer a THROW (the sibling path's shape) unless there is a strong reason not to; if you throw, make sure you update every caller listed above so no caller swallows it into a "" success, and so no existing behaviour that legitimately returns "" (e.g. a genuinely empty section) starts throwing incorrectly.
3. Add ONE new test file, test/wigolo-honest-refusal.test.ts, that proves the refusal BOTH ways (mutation-proven, this repo's standard):
   - a response carrying error / error_reason / challenge_class / http_status => the call refuses, and the message NAMES the reason,
   - a clean response => still succeeds and returns the markdown (no over-blocking),
   - and the test must FAIL if you revert the src change (verify this by actually reverting it temporarily, running the test, seeing it fail, then restoring). Report the real exit codes you observed.

=== CONSTRAINTS ===
- Every command MUST be bounded with `timeout -k 5 <secs> ...` (use 120-200s for test runs). A hang must be a named failure (exit 124), never an open-ended wait.
- Do NOT run the full suite (test:unit) — the orchestrator owns that. Run only your own new test file, plus any pre-existing test file whose name contains "wigolo" (bounded).
- Do not weaken or edit any existing gate. Do not add an allow-list entry.
- Match the surrounding code style. No new dependencies.
- Do not commit data/, .agents/, .opencode/, or sites/*/server/ (gitignored, never commit).
- When committing, stage EXPLICIT paths only (never `git add -A`), and re-check `git status --short` immediately before committing so you do not sweep in another lane's work. Other agents are working in this same tree concurrently on OTHER files; do not touch or revert theirs.

=== WHAT TO REPORT BACK ===
- the exact diff you made (the refusal logic, quoted)
- the new test file's path and its pass/fail counts
- the mutation check result with REAL exit codes for both directions
- the commit sha
- anything you found that contradicts the brief above (say so plainly rather than forcing the change)
Keep it under 350 words.
