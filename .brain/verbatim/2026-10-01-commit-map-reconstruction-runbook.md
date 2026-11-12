You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: write the RECONSTRUCTION RUNBOOK that does not exist, and make the commit-map actually usable. You may nest subagents. Do not work on other goals.

## THE GAP, AS MEASURED AND HANDED OVER

A lane auditing CI found this and deliberately did NOT fix it, naming it as bigger than the bug it was sent for. Verbatim:

> The commit-map is the operator's explicitly stated mechanism for *"later on make the full repo again"* (`.brain/verbatim-goals.md`). It is currently captured **nowhere** — not in the artifact, not in either repo. That is a real gap and a bigger problem than the 500. I am not fixing it here because: the map is regenerable, the source is intact, nothing reads it, and **there is no reconstruction runbook** — so capturing bytes nobody can use is not durability.

I have since fixed the CAPTURE side (the CI was copying from `maps/` when the sanitizer writes `commit-maps/`, so 12 of 12 artifacts were 190-byte empty directories). So the bytes now flow. **What does not exist is the procedure that CONSUMES them.**

Two other facts from that lane, both verified and both load-bearing for your design:
- The map is **regenerable but only byte-identically under the same `git-filter-repo` version**, and CI installs it **unpinned**.
- The map's columns are `old -> new`. `make-public-repo.sh:314-315` says "REWRITTEN->old" and the script's own `pub_new`/`pub_old` variables at `:672-674` are **inverted to match** — so the DOCUMENTATION of the map's orientation is wrong, and two claims in the config (that the maps are "committed into both repos") are false: they are in neither, because both halves are bare `--mirror` clones with no working tree.

## WHAT TO BUILD

1. **Establish the ground truth about the map itself.** Read `scripts/ci/make-public-repo.sh` and find what it actually writes: the exact filename(s), the exact column order and header, how many rows, and which direction each column points. **Verify the orientation empirically** — do not trust the comment, the variable names, or this brief, because they are known to disagree with each other. State which artifact of the evidence you trust and why.

2. **Establish what reconstruction actually requires**, from the code, not from imagination. Concretely: to take the sanitized public history and relate it back to the original, what does an operator need — the map alone, or the map plus the original repo, plus a specific `git-filter-repo` version, plus the exact `public-repo-paths.txt` and the `--replace-text` rules in force at the time? **Every input must be identifiable, or the runbook is a wish.** Note that `scripts/ci/public-repo-paths.txt` and the replace-text rules are versioned IN the source, so "the rules in force" is a commit, not a file you must find.

3. **Write the runbook as a real document in `docs/`**, matching the conventions of the docs already there. It must contain a **procedure an operator can actually follow**, with literal commands bounded per this repo's `timeout -k <secs>` convention, and it must:
   - say plainly WHICH artifacts are required and where each comes from;
   - state the git-filter-repo version constraint as a REQUIREMENT, with the command to check it and what to do when it does not match;
   - include a **worked verification** — how to confirm afterwards that a reconstructed commit really corresponds to the original (not merely that a row exists in the map);
   - state what the map does NOT let you do (be precise: it is a SHA correspondence, not a content diff, and it does not restore history the sanitizer DROPPED — commits that became empty are pruned and have no row).

4. **Make the map self-describing enough to be used without this repo.** Right now a reader must already know the project. State plainly whether the artifact is usable standalone, and if it is not, say what would have to accompany it — and if that is a change to what CI publishes, propose it precisely (I will apply the YAML).

5. **Fix the two false claims** you find: the map's documented orientation, and "committed into both repos". A config comment that describes a mechanism that does not exist is the same defect class as a gate that asserts something untrue — it is read as coverage by the next person.

6. **Prove red-then-green for anything you make testable.** If a claim in the runbook is machine-checkable, make it so: e.g. a test that the documented column order matches what the script writes, so the two cannot drift. That is the highest-value thing you can leave behind, because it is the one class of error here that has already happened.

## CONSTRAINTS (binding — each has bitten this session)

- Do NOT run `git add`, `git commit`, or `git push`. Leave work in the tree; report the file list.
- Do NOT `git checkout`/`git stash` anything you did not write. Other lanes may work in this tree.
- Do NOT edit `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `package.json`, or `README.md`. Report the exact edit needed — for `.gitlab-ci.yml`, give exact YAML.
- You MAY edit `scripts/ci/make-public-repo.sh` for the false-comment fixes ONLY, and only the comments/doc text — **not** the scan logic, the flavour handling, or the marker file. That file has caused three separate production incidents this session and is not to be restructured.
- **Prefer extending an EXISTING test file** (`test/brain-publication-gate.test.ts` already owns the sanitizer's contract and reads its text). If you truly need a new `test/*.test.ts`, do NOT edit `package.json` — report the exact line. (A previous lane regex-edited `package.json`, deleted the `node --import tsx --test-concurrency=4 --test-timeout=120000 --test ` prefix, and broke the whole suite with `sh: test/...: Permission denied`.)
- **TWO typescript projects**: `npx tsc --noEmit` AND `npx tsc --noEmit -p tsconfig.test.json` must both be clean.
- **Never invent a map format.** If the script does not write what the comments claim, the finding is that the COMMENTS ARE WRONG, and reporting that is the correct outcome — not manufacturing a format to match the prose.
- **Prove any gate you add goes red by mutation, and name the mutation.** A mutation that does not fire may mean the gate is broken OR that you mutated the wrong thing; both happened three times today, so establish which before concluding.
- Every command bounded `timeout -k 5 <secs>`; exit 124 is a NAMED FAILURE to report.
- Never print secret material.

## DELIVER
1. The map's ACTUAL format: filename, columns, order, direction, row count — verified empirically, and which evidence you trusted over which.
2. Every input reconstruction requires, and how an operator identifies each one.
3. The runbook path and its structure, with the verification step quoted in full.
4. What the map does NOT let you do, stated precisely.
5. The false claims you fixed, quoted before and after.
6. Red-then-green for the machine-checkable claim, with the mutation named.
7. Any change CI must make, as exact YAML — do not apply it.
8. What you could NOT prove, named plainly.
