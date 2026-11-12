You are an L2 investigation lane in /home/me/Documents/projects/ui2api. ONE job: diagnose `test/vault-permission-census.test.ts`, which fails 3 of 6 tests. You produce a DIAGNOSIS and a minimal fix PROPOSAL. Do NOT spawn subagents. You may make the fix IF you can prove it, but see the honesty rules.

## THE MEASURED FACT

    test/vault-permission-census.test.ts    pass 3   fail 3

Critically, this failure is **PRE-EXISTING and unrelated** to the two commits that landed just before you (`dd01336`, `189a503`). I confirmed it by reverting the working tree to `dd01336`'s parent and re-running: baseline also gives `pass 3 fail 3`. So this is old rot that a previous session's verification never covered.

## WHAT THIS FILE IS SUPPOSED TO DO

`ui2api` keeps captured browser sessions in a data vault (`data/<host>/<slug>/state.json`) containing REAL credentials — cookies, localStorage, Bearer tokens. A "permission census" is a gate that asserts the OS filesystem permissions on those files and directories are tight enough that other local users cannot read another person's logged-in sessions. The project's stated rule is that a session snapshot holds real credentials and must be treated as secret material.

Read the test and find the sibling gates that DO pass and cover the same territory — good candidates are `test/vault-integrity.test.ts`, `test/vault-tighten-pass.test.ts`, `test/vault-credential-mode.test.ts`, `test/vault-path-independence-gate.test.ts`, and anything matching `*permission*` or `*mode*` under `test/`. Several of these pass; compare how a passing sibling sets up its fixture and what a failing one does differently. **A gate that passes next to an identical gate that fails is nearly always a fixture bug, not a policy disagreement.**

## THE DIAGNOSIS I NEED

1. The 3 failing test names, quoted, and the exact assertion each fails on with the real values.
2. For each failure, the ROOT CAUSE, and specifically: is the gate failing because **the code is genuinely wrong** (a real permission hole — high severity, report loudly), because the **fixture is unrealistic** (a test that cannot pass in this environment), or because the **gate is stale** (asserting a policy the project has since deliberately changed)? These three demand very different responses and I need the right one.
3. Whether the failure is ENVIRONMENT-DEPENDENT — e.g. it depends on the current user, umask, a filesystem that does not support the mode, running as root, or a `data/` dir that does not exist in the test environment. If it only fails here and would pass in CI, that is a materially different bug from one that fails everywhere.
4. The MINIMAL correct fix, as a concrete diff proposal. If the honest fix is "this gate is asserting a policy we deliberately abandoned, delete or rewrite it", say that plainly and justify it — a stale gate is a real defect and removing it is a legitimate outcome. Do NOT weaken an assertion just to make it green.
5. Whether the vault's ACTUAL current permissions are safe. Check the real thing: `ls -la` and `stat -c '%a %U:%G %n'` on the vault path (`data/`, `data/sessions/`, and a sample `state.json` if one exists — DO NOT print file CONTENTS, and never print a token or cookie value). If the real permissions are too loose, that is the headline finding and it outranks the test fix.

## HONESTY RULES (binding)

- **Never print secret material.** No cookie values, no tokens, no Authorization headers, no snapshot JSON contents. Reference paths and modes only. If you must show that a value exists, show its LENGTH or a hash prefix.
- **Do not weaken an assertion to get green.** A gate that asserts something false and passes is the exact failure class this project keeps hitting.
- If the correct answer is "this test is wrong and should be deleted or rewritten", that is a valid and often correct answer. Say so rather than inventing a fixture that satisfies a bad assertion.
- Do NOT run `git add`, `git commit`, `git checkout`, or `git stash`. Other lanes are working in this tree right now. Leave changes in the working tree and report the file list.
- Every command bounded with `timeout -k 5 <secs>`. Exit 124 is a NAMED FAILURE to report, not a silent retry.

## DELIVER
1. Failing test names + real assertion output.
2. Root cause per failure, classified as code-bug / fixture-unrealistic / stale-gate, with the evidence for that classification.
3. Environment-dependence verdict.
4. Real-world vault permissions, measured, no secrets printed.
5. Minimal fix diff proposal (or the delete/rewrite case, argued).
6. Commands + real output.
7. What you could NOT determine, named plainly.
