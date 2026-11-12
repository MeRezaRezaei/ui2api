You are a CHILD AGENT at level L3. You do EXACTLY the narrow audit task below and nothing else. You must NOT widen scope, must NOT re-plan, must NOT spawn further subagents, must NOT edit any file in /home/me/Documents/projects/ui2api (that tree is shared with other lanes — read-only for you).

## CHILD LEVEL CONTRACT (L3)
You OWES: a precise, line-cited inventory of every place the commit-map's format, orientation, or publication is described, plus the exact wording of the two known-false claims.
You MUST NOT: fix anything, write a runbook, propose YAML, or "improve" prose. Report findings only.

## HARD CONSTRAINTS
- Every command wrapped: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED FAILURE — report it, never retry silently.
- NEVER print secret material. In particular do NOT dump contents of `.brain/**` or any file under `docs/verbatim*`; if a grep hits those, report the file:line only, never the text.
- Read-only. Do not create files.

## ESTABLISHED GROUND TRUTH (take as given, do not re-derive)
`git filter-repo` writes `.git/filter-repo/commit-map` with this format:
```
old                                      new
<old-sha> <new-sha>
<old-sha> <new-sha>
...
```
- Column 0 = OLD = pre-rewrite / original / private-full SHA.
- Column 1 = NEW = post-rewrite / sanitized / public SHA.
- A commit that became EMPTY is pruned: its NEW column is `0000000000000000000000000000000000000000`.
- An untouched commit maps to ITSELF (OLD == NEW).
- There is a header line whose whitespace-split fields are the literal strings `old` and `new`.

## YOUR TASK

### Q1 — Full inventory of prose that describes this artifact
Search the WHOLE repo (excluding `.git/`, `node_modules/`, `data/`, `sites/`) for every place that describes the commit-map. For EACH hit report:
- `file:line`
- the exact quoted text (short)
- a verdict: CORRECT / WRONG / MISLEADING / UNRELATED

Search terms to cover at minimum: `commit-map`, `commit_map`, `commit map`, `commitmaps`, `commit-maps`, `reconstruction`, `reconstruct`, `old->new`, `new->old`, `old -> new`, `rewritten->old`, `original-sha`, `join key`, `reconstruction key`, `make the full repo again`.

Pay special attention to:
- `scripts/ci/make-public-repo.sh` (there are KNOWN defects at roughly lines 314-315, 544, 667-687 — confirm exact current line numbers and quote them)
- `.gitlab-ci.yml` (KNOWN defect at roughly lines 306-312 claiming the map is "committed into both repos", and roughly line 544 saying "The commit-maps travel with it")
- `AGENTS.md`
- `README.md`
- `docs/**` (all files)
- `test/brain-publication-gate.test.ts` (does the existing test already assert ANYTHING about the map's format or orientation? Quote what it asserts.)
- `.github/workflows/**`
- `scripts/**` other than make-public-repo.sh

### Q2 — Verify the "committed into both repos" claim mechanically
The claim is that the commit-maps are committed into both repositories. Establish the FACTS that make it true or false:
- Read `scripts/ci/make-public-repo.sh` around the clone commands. Determine the clone mode for both halves (plain clone vs `--mirror`) and state whether each half has a working tree. A bare repo cannot receive a commit, which is the crux.
- Read the `.gitlab-ci.yml` `public_mirror` job in full (roughly lines 320-558) and report EXACTLY what is pushed to which remote, and exactly what the `artifacts:` block publishes (paths, expire_in, when).
- Report whether the maps end up in: (a) the GitLab repo, (b) the GitHub private-full repo, (c) the GitHub public-sanitized repo, (d) the CI job artifact store. For each, cite the line that proves it.
- Quote the EXACT current text of the two known-false claims, verbatim, so the parent can diff before/after.

### Q3 — docs/ conventions
The parent is writing a new runbook in `docs/`. Read `docs/SIGN_OUT_LOGIN_RUNBOOK.md` and `docs/GIT_WIRING.md` and report their STRUCTURAL conventions so the new doc matches: heading style, whether they use `timeout -k` in command blocks, how they cite `file:line`, whether they have a "what this does not do" section, section naming style, and approximate length. Give a compact skeleton of the house style, and note any AGENTS.md rule about docs that a new doc must obey (search AGENTS.md for rules about docs/ or documentation).

## DELIVERABLE
1. The Q1 inventory as a table: `file:line` | quoted text | verdict.
2. Q2: the mechanical facts with line citations, plus the two exact quotes.
3. Q3: a compact style skeleton with the exact heading names/style used, and the AGENTS.md doc rules that apply.
4. What you could NOT prove, named plainly.
