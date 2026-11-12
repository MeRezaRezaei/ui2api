You are an L2 lane in /home/me/Documents/projects/ui2api. ONE job: add a VISIBILITY PROBE to the public mirror's push, so a repository that became public by accident is caught. You may nest subagents. Do not work on other goals.

## THE HOLE, AS MEASURED AND HANDED OVER

A writer-inventory lane enumerated everything that can write to the public destination `MeRezaRezaei/ui2api` and reported, verbatim:

> **`public_mirror`'s public push has no visibility probe**, unlike the superseded kit job which probed `.private` and refused. Safe only because the content is sanitized. *Fix: assert `api.github.com/repos/$GITHUB_REPO → .private == true` before pushing.*

And, on the writer inventory generally: the public destination has exactly ONE writer (the sanitizer's public half in `.gitlab-ci.yml`), after this session closed `pushToMirror` as a second ungated writer and repointed `origin` to GitLab.

## WHY THIS MATTERS MORE THAN IT LOOKS

Today the operator's own `.brain` was public for about two minutes because a push raced a rewrite. I reverted it, and the sanitized copy is now genuinely clean. But the *invariant* that makes a public flip safe is not "the content is clean" — it is **"nothing unverified is ever public"**. Right now the only thing standing between a future mistake and a public exposure is the `public-verified` marker, which gates the PUSH but says nothing about the repo's VISIBILITY. If the destination were already public when the sanitizer pushed, the marker would still be satisfied and the push would still proceed.

**A gate that must not fire is not a gate, and neither is one that can only be satisfied by the thing it is protecting.**

## YOUR JOB

1. **Read the current mirror step** in `.gitlab-ci.yml` (the `public_mirror` job, the public half, the `public-verified` marker) and `scripts/ci/make-public-repo.sh`'s contract, and establish exactly what is and is not verified today. Confirm the lane's claim rather than repeating it.
2. **Design the probe.** It must run BEFORE the public push and refuse when the destination is already public. Decide and justify:
   - what exactly is asserted (`private == true`? `visibility == "private"`? both?),
   - how the check authenticates, and what it does if the API is UNREACHABLE — **this is the crux. A probe that fails OPEN on a network error is worse than no probe, because it manufactures exactly the false confidence it exists to prevent.** It must fail CLOSED, and say so.
   - whether the probe is a separate script or part of the existing one. There is a real argument for keeping the sanitizer script free of network calls: its own header says it PUSHES NOTHING and it builds a sandbox tree. Do not quietly turn it into something that talks to GitHub — respect that boundary and say where the probe belongs.
3. **Prove it red-then-green, and prove BOTH directions:**
   - destination PUBLIC -> the push is refused, with a named reason;
   - destination PRIVATE -> the push proceeds;
   - **API unreachable -> the push is refused** (fail closed). This third case is the one that is easy to leave untested and it is the one that matters.
   Use a real HTTP call against a controllable endpoint or a stub, and name your mechanism. A test that asserts a shell string contains a URL has proved nothing.
4. **Decide and state the interaction with the operator's flip.** The repo IS now public. If this probe is added, the sanitizer's public push will be REFUSED on every subsequent run — which would break the pipeline permanently. This is the real design problem and you must solve it, not route around it. The options are genuinely different: the probe asserts "the push does not introduce NEW exposure" rather than "the repo is private"; or the sanitizer's push is retired once the flip is done; or the visibility invariant is asserted somewhere else entirely. **Choose, and argue it.** A fix that turns the pipeline permanently red is not a fix.
5. **Recommend what the steady state should be**, given the repo is deliberately public now: is a visibility probe on a deliberately-public destination meaningful at all, or is the real invariant something else (e.g. "the push only ever happens behind a verified marker")? Answer the question rather than assuming the handed-over fix is the right one.

## CONSTRAINTS (binding — each has bitten this session)

- Do NOT run `git add`, `git commit`, or `git push`. Leave work in the tree; report the file list.
- Do NOT `git checkout`/`git stash` anything you did not write. Other lanes may work in this tree.
- **Do NOT push to, or change the settings or visibility of, any GitHub repository.** The destination is deliberately PUBLIC now and must stay that way. Your work is the probe and its tests, nothing applied to a live repo.
- Do NOT edit `.brain/**`, `.gitlab-ci.yml`, `.gitlab/**`, `scripts/ci/make-public-repo.sh`, `package.json`, or `README.md`. Report the exact edit needed and I will apply it — for `.gitlab-ci.yml` in particular, give me the exact YAML.
- **Prefer extending an EXISTING test file.** If you truly need a new `test/*.test.ts`, do NOT edit `package.json` — report the exact line. (A previous lane regex-edited `package.json`, deleted the `node --import tsx --test-concurrency=4 --test-timeout=120000 --test ` prefix, and broke the whole suite with `sh: test/...: Permission denied`.)
- **TWO typescript projects**: `npx tsc --noEmit` AND `npx tsc --noEmit -p tsconfig.test.json` must both be clean.
- **A probe that fails open is worse than no probe.** If your design cannot fail closed, say so and do not ship it.
- Do not weaken an assertion to make a test pass.
- **Prove your gates go red by mutation and name the mutation.** A mutation that does not fire may mean the gate is broken OR that you mutated the wrong thing — both happened three times today, so establish which before concluding.
- Every command bounded `timeout -k 5 <secs>` (and `timeout -k 30 90` for anything touching a network). Exit 124 is a NAMED FAILURE to report.
- **Never print a secret.** `GH_TOKEN` is masked — reference the name only, never its value.

## DELIVER
1. Confirmation (or refutation) of the handed-over claim about what is verified today.
2. Your design: what is asserted, how it authenticates, and its fail-CLOSED behaviour.
3. Where the probe belongs, with the argument for keeping the sanitizer free of network calls.
4. **Your answer to the steady-state question**: the repo is deliberately public, so what is the real invariant, and what should the fix actually be?
5. Red-then-green in ALL THREE directions, including API-unreachable, quoted, with your test mechanism named.
6. Real command output: test counts and BOTH tsc runs.
7. The exact YAML for `.gitlab-ci.yml` if your design needs it — do not apply it yourself.
8. What you could NOT prove, named plainly.
