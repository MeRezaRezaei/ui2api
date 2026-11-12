You are an **L2 lane** in the ui2api repo at `/home/me/Documents/projects/ui2api`. **ONE narrow job: make a ledger tell the TRUTH about its own open items.** Do exactly this and nothing else. Do NOT dispatch sub-agents.

## HARD RULES

1. **Every command carries a real timeout**: `timeout -k 5 300 <cmd>`. Exit 124 is a NAMED FAILURE you report.
2. **NEVER `git add -A`, never `git commit`.**
3. **DO NOT touch `src/`, `test/`, `package.json`, or `README.md`.** Your deliverable is **one file: `docs/ACTIVE-WAVE.md`.** If reconciling an item would require a code change, that is a finding to REPORT, not work to do.

## WHY THIS JOB EXISTS

`docs/ACTIVE-WAVE.md` is this project's wave ledger. It ends with two "STILL OPEN" lists (a 7-item list and a 7-item list that overlap), written across earlier sessions. **The orchestrator has just spot-checked the first item and found it already fixed:**

- Item #5 claims *"error-redaction.ts has a module-level `g`-flagged regex shared across calls; safe today only because `String.replace` resets `lastIndex`."*
- **In the real file this is already handled.** `src/prompt/error-redaction.ts` has an explicit doc block on `RESIDUAL_INTERNAL` saying it is a **separate non-global regex** because *".test() on a `g` regex is stateful: sharing the scrub's `g` instance would make the verdict depend on how many times the scrub had run before it."* The only `g`-flagged regexes live in `MECHANICAL` and are used exclusively through `.replace()`.
- **So the ledger is carrying an open item that the code already resolved.**

**That is the defect class: a stale doc that contradicts the code, in the one file a maintainer reads to decide what to work on next.** It wastes the next lane's entire budget rediscovering that the item is done.

## THE JOB

For **every item in both "STILL OPEN" lists** (they duplicate — deal with that too):

1. **Establish the current state from the code**, not from the ledger's wording and not from the ledger's age.
2. Classify it as exactly one of:
   - **DONE** — the code already does this. Cite the file:line that proves it.
   - **DELIBERATELY DECLINED** — someone decided not to, and the reasoning is recorded. Cite where.
   - **STILL OPEN** — genuinely undone. Say what specifically remains.
3. Rewrite the list so it contains **only the items that are genuinely still open**, each with the evidence for its status. **Delete the DONE and DECLINED ones from the open list** — but do not erase the record: if an item was closed, keep one short line saying it closed and where, because this repo's standing lesson is that a list nobody trusts is a list nobody reads.
4. **Merge the two duplicated lists into one.**

**A `grep` hit is not evidence that an item is still open.** Several items in that list are about *hand-typed lists that should be derived* — the fix may already have shipped as a derivation while the ledger still says "hand-typed". Check what the code does now.

## THE HONESTY REQUIREMENT

**Do not close an item because it looks plausible.** If you cannot establish an item's state, leave it open and say what you could not determine. **An item wrongly marked done is worse than one wrongly marked open** — it removes work that still needs doing, and this session has already recorded a case of exactly that: an analysis concluded "no leak, flip approved", the conclusion was wrong, and the operator's private brain was public for two minutes.

## WHAT "DONE" MEANS

1. `docs/ACTIVE-WAVE.md` has **one** open list, containing only items you proved are open, each with the evidence for its status.
2. Every item you closed names the file:line that closes it, so the next reader can check you.
3. Items you could not determine are listed as such, with what blocked you.
4. `git diff docs/ACTIVE-WAVE.md` is the ONLY change. Verify that with `git status --short` before reporting.

## REPORT BACK (concise — this is what survives)

- a table: item → DONE / DECLINED / STILL OPEN / UNDETERMINED, with the evidence for each
- how many of the original 7+7 you believe were stale
- anything you found that contradicts this brief, said plainly
