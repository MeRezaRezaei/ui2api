READ-ONLY friction hunt in the TypeScript repo /home/me/Documents/projects/ui2api. Repo root: /home/me/Documents/projects/ui2api.

CHILD LEVEL: L2. You owe ONE thing: a ranked list of findings. Do NOT edit any file, do NOT commit, do NOT spawn agents.

LENS: VERDICT HONESTY — THE PROJECT'S CORE INVARIANT. Its stated non-negotiable is "no fabricated
traffic" and honest failure: a blocked/restricted/absent answer must be ok:false WITH A NAMED reason,
never a success-shaped result carrying empty, partial or invented data. Hunt for every place that could
return a success shape it has not earned:
- a success-shaped result whose content is empty, partial, stale, or a fallback
- an answer, row list, or record read from the WRONG source when the real one was unavailable
  (a fallback path that silently substitutes demo/seed/cached/example data for real data)
- a `catch` that turns a failure into an empty array/object with a 200
- a classification that defaults to a benign class when the real class is unknown
- an "unverified"/"candidate" marker that is dropped somewhere before it reaches the consumer
- a count, list, or capability claim computed from an empty input and reported as authoritative

Key places: src/capabilities/*.ts (per-site runners), src/capabilities/gated.ts, src/prompt/driver.ts
(awaitAnswer, readRestrictions, doneReason), src/prompt/registry.ts (chatOmittedReason, record
classes), src/prompt/http.ts, src/plugin/*.ts, src/mapper/*, src/analyzer/*, src/hub/*.ts.

METHOD: read the code. For each candidate, name the exact input that would trigger it and what the
caller would BELIEVE they got. A finding is only real if a consumer would be misled.

ALREADY FIXED — do not re-report, but DO verify and say so in one line each:
the wigolo domFetch refusal (challenge_class/error now refuse instead of returning "" as a blank
success); araprat's login-gated refusal folded onto gated.ts loginGatedResult(); GOAL 159's
record-class gate that withholds chat.model from non-ANSWERS packages (20 withheld, 2 stamped).

FOR EACH FINDING report exactly:
1. file:line
2. the exact quoted code
3. the triggering input, and what a caller would wrongly believe
4. whether an existing gate covers it (name it if so)
5. cheapness of fix + the gate that would keep it fixed

RANK by blast_radius x likelihood x cheapness, WORST FIRST. If an area is clean, say so plainly.
Max 350 words.
