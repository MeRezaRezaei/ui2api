You are an **L2 lane** in the ui2api repo at `/home/me/Documents/projects/ui2api`. **ONE narrow job: INVESTIGATE AND DECIDE. You are explicitly NOT asked to implement anything.** Do exactly this and nothing else. Do NOT dispatch sub-agents.

## HARD RULES

1. **Every command carries a real timeout**: `timeout -k 5 300 <cmd>`. Exit 124 is a NAMED FAILURE you report.
2. **Write NO production code and NO test files.** Your output is a decision. If you catch yourself editing `src/` or `test/`, stop — you have misread the job.
3. **DO NOT touch `package.json` or `README.md`.**
4. **NEVER commit or read `data/` or `.brain/` session material.**
5. **"This cannot be gated soundly, and here is why" is a FULLY ACCEPTED result** and will be treated as a success, not a failure. Do not manufacture a gate to appear productive.

## THE QUESTION

**Should this repo have a gate that FAILS when a commit changes source behaviour without changing any test?**

## WHY IT IS BEING ASKED — the measured incident

Goal text: `.brain/verbatim-goals.md` under `GOAL 183`. A delegated lane rewrote the credential-injection path in `src/runtime/session-store.ts`, was cut off mid-task, and returned the literal string *"Now the gate test file:"* — it died between writing the behaviour change and writing its gate.

**Its residue compiled cleanly, passed every test that existed, and shipped a renamed copy of the exact bug the goal existed to kill** (a cookie-free snapshot whose replay script was refused returned `"partial"` instead of throwing — a channel never attempted was counted as an acceptance). The orchestrator verified it by hand, found `tsc` clean and the covering tests green, and described it as "coherent and correct".

**The lesson is not "verify harder". It is that compiling and passing the tests that exist are NOT verification of a change that has no test.**

## WHAT TO INVESTIGATE

1. **Does the repo already have this?** Several gates already parse git history — the brain-publication gate runs `git filter-repo`, and there is a commit-map/ancestor pin. Search for existing commit-range gates and say whether one already covers this. **If it is already covered, that is the answer and you stop.**
2. **The hard part is the scope boundary, and it is the whole decision.** A repo legitimately changes comments, docs, generated files, and formatting with no test. Find, by measurement, how many commits in this repo's recent history change `src/**` with no `test/**` change — **and then look at what those commits actually were.** If they are all comments/refactors/docs, a gate is feasible. If a meaningful number are real behaviour changes that shipped untested, the gate is catching a live problem and you should say so with the count.
3. **Then judge soundness.** For each such commit you inspect, could a *sound* detector have distinguished it from a comment edit? Consider: does the repo generate code; are `sites/`, `data/`, `dist/` derived; is a "behaviour change" even decidable from a diff without running something.
4. **State the false-positive cost honestly.** This repo has a documented history of gates shipping vacuous and of gates crying wolf — a sibling goal (GOAL 184) just declined to build a gate precisely because every green scoping also hid a real finding. **A gate here that misfires on comment edits will be switched off, and switching it off is worse than never having built it.**

## WHAT "DONE" MEANS

A written answer, in your report, with:
- **YES** (build it) or **NO** (do not build it) — one, not both;
- if YES: the behaviour-change definition you propose, the false-positive argument, and the commits your detector would have flagged (with their SHAs and what they were);
- if NO: the specific condition under which it becomes worth building, so the decision is reversible rather than a shrug;
- the measured denominator (how many commits you looked at).

**Do not soften it to be agreeable.** A NO here is as valuable as a YES, and this session has four lanes return truncated or empty results already; a clear NO with evidence is worth more than a hedge.

## REPORT BACK (this IS the deliverable — be complete but tight)

- the verdict, first line
- what you measured
- the evidence, with SHAs where relevant
- your confidence, and the single strongest argument against your own verdict
