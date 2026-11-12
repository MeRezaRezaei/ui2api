You are an L2 investigation lane (child level L2) in /home/me/Documents/projects/ui2api. Your job is EXACTLY ONE thing: find and characterise the 5 surviving operator-CONTENT leaks. You produce an ANSWER, not a refactor. Do NOT edit any file. Do NOT spawn subagents.

## WHY THIS MATTERS (read carefully — a previous analysis got this WRONG)

A previous lane concluded the public copy contained "zero distinctive operator prose" and closed the goal. That conclusion was WRONG. GitLab CI measured the real numbers on the sanitized public copy and found the operator's actual words surviving. The CI is right. Trust these measured numbers, not any prior prose:

    operator corpus CONTENT (their words)      priv=7      pub=5      FAIL
    path REFERENCES to the corpus (accepted)   priv=518    pub=104    PASS
    commit messages carrying corpus CONTENT    priv=0      pub=0      PASS
    measured infra addresses                   priv=58     pub=1      FAIL

Your job is the `pub=5` on the first row.

## WHAT "CORPUS CONTENT" MEANS HERE

- `.brain/verbatim.md` and `.brain/verbatim-goals.md` hold the operator's RAW, UNEDITED words. That is the most sensitive material in the repo. The person is Persian-speaking; the corpus includes English and Persian lines.
- "CONTENT" means the operator's actual prose from that corpus appearing in a file. It is NOT a filename, NOT a path string like "docs/verbatim/", and NOT a mention of the word verbatim.
- The path-stripping already removes these paths from the sanitized copy:
  `.brain/`, `docs/verbatim*`, `docs/verbatim/`, `VERBATIM.md`, `raw/VERBATIM-RAW.md`, and two `docs/handoffs/2026-09-20-*` files.
  So the 5 survivors are under some OTHER path that the list does not name.
- The operator has already made the call that path REFERENCES are acceptable metadata (518 in private, 104 public, PASS). Your job is ONLY the 5 content hits. Do not re-litigate the path-reference decision.

## THE DETECTOR (use it, do not invent your own)

`scripts/ci/make-public-repo.sh` is the sanitizer AND the verifier, and it holds the exact detection logic that produced the 5. Read it and find:
- the corpus-content regex/patterns it greps for (look for a variable or function naming the operator's distinctive phrases — the script deliberately uses phrases like "fisheries", "what should we do", "lets do it", "no further questions" as distinctive markers, plus any others),
- how it distinguishes CONTENT from a mere path reference,
- which of the two columns is `pub` (the sanitized copy).

## HOW TO REPRODUCE THE COPY (bounded — this is slow, plan for it)

`scripts/ci/make-public-repo.sh` takes roughly 10 minutes end to end, dominated by the two-column scan. The script builds both copies under a work dir (`/tmp/mirror-work` in CI; pass a different `--work` if the script supports one, or work in a copy of the script's own staging area). Bound it: `timeout -k 5 900`.

If a full run is too slow, a faster valid approach: build ONLY the sanitized copy (the `git filter-repo --invert-paths` step over `scripts/ci/public-repo-paths.txt` is seconds, not minutes) and then run the SAME content patterns from the script over that copy's full history. The expensive part in CI is scanning both columns; you only need the public one. Say clearly in your report which route you took.

To enumerate which FILES carry the hits, for each candidate commit/path you will need to look at blobs across history, e.g.:
  git -C <sanitized-copy> rev-list --objects --all   then cat-file each blob and apply the patterns.
Be careful: this repo has ~382 commits in the sanitized copy and thousands of blobs. Use `git grep` across all refs where you can, and fall back to per-blob scanning only for what git grep cannot reach (older commits): `git rev-list --all | while read c; do git grep -lE '<pattern>' $c -- ; done` is O(commits) but each is fast; bound the whole thing.

## DELIVER — this is an ANSWER, not a patch

1. The exact 5 hits: for each, the FILE PATH, the COMMIT SHA, and the QUOTED operator text (a short excerpt is enough — I need to recognise it, not republish it).
2. For each, WHY path-stripping missed it: is the path simply absent from `scripts/ci/public-repo-paths.txt`? Is the file a rename/copy of a corpus file? Is it embedded inside a larger file (e.g. a handoff doc that quotes the operator)? Is it in a commit MESSAGE rather than a blob (the CI says commit messages are 0, so probably not)?
3. Your judgement per hit: PATH-FIX (add the path to the strip list) vs CONTENT-FIX (the content is embedded somewhere the list can't reach, so a regex scrub is needed) vs FALSE-POSITIVE (the detector is matching something that is not really the operator's words). Be honest if a hit is a false positive — a wrong fix is worse than no fix.
4. The MINIMAL change that would take `pub` from 5 to 0, expressed as a concrete diff proposal (I will not apply it blindly; I will review it).
5. Commands you ran and their real output. Exit 124 from a timeout is a NAMED FAILURE to report, not something to retry silently.
6. Anything you could NOT determine, named plainly. Do not guess a path you did not observe.

CONSTRAINTS: every command bounded with `timeout -k 5 <secs>`. Read-only — you must not modify the repo, and you must not run `git checkout`, `git stash`, `git add`, or `git commit`. Other lanes are working in this tree concurrently.
