You are lane `sp4-doc-truth-repair`, LEVEL L1, working in `/home/me/Documents/projects/pubg-sell.ir`.

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal: correct the measured-false instructions in one integration doc so they stop sending the next agent down a dead path. You must NOT implement any of the plan, must NOT touch code or config, and must NOT spawn subagents.

## WHY THIS IS URGENT — a doc that cannot work is an active trap
`docs/W350-teleframe-integration.md` is the document an agent or engineer reads to install the private package. Two of its claims are now **measured false**, and following them wastes a lane:

**(1) The install recipe names the WRONG HOST and a mechanism that does not work.**
```
"url": "git@github.com:MeRezaRezaei/teleframe.git"
```
Measured: the package's authoritative remote is **`https://gitlab.pubg-sell.ir/MeRezaRezaei/teleframe.git`** — GitLab, not GitHub. And the doc's `COMPOSER_AUTH` approach **does not authenticate a `vcs` clone at all**: with a fresh HOME and a valid `COMPOSER_AUTH`, the clone still failed with `could not read Username for 'https://gitlab.pubg-sell.ir'`, and embedding the token in the URL made composer hand git the *literal* `${CI_SERVER_HOST}`. The working mechanism is a **git credential store** at `$HOME/.git-credentials` (umask 077, mode 0600, written outside the repo, token never echoed).

**(2) A fabricated binary claim.** Lines ~124-128 assert:
> `bin/` is excluded **individually**, and **`bin/teleframe-worker` ships** — it is the only way to serve a Temporal tick. So a dist install has `vendor/merezarezaei/teleframe/bin/teleframe-worker`, and it must not be copied in from a repo checkout.

**Measured: it does not exist at tag `v1.3.2`.** The workers are `src/Teleframe/Daemon/AccountWorker.php` and `src/Teleframe/Backfill/BackfillWorker.php`. The project's own plan (`docs/superpowers/plans/2026-10-04-ddd-laravel13-teleframe-platform.md`) already flags this as *"a fabricated claim, the same class of error as the fabricated advisory id"* — but this doc still carries it. The doc's own framing ("Keep this file as the in-repo record of what they said") means you must **strike the false claim while preserving the record that it was made** — do not silently delete the provenance.

## WHAT TO DO
1. **Read the whole file first**, and `docs/superpowers/plans/2026-10-04-ddd-laravel13-teleframe-platform.md` around its fact-correction table, so you match how this project already handles a corrected claim.
2. **Correct the recipe to the measured reality.** GitLab host; the git credential-store mechanism (not `COMPOSER_AUTH`); the fail-closed guard shape the repo already uses at `.gitlab-ci.yml:1463`. Cross-reference the branch that implemented it: `build/sp4-teleframe-fetch-path` @ `68ff32a6` (composer.json `repositories` entry + `.ci/install-tools.sh` wiring). Say in the doc that this is what is **built and proven**, and mark clearly what is **not yet done** (the `require` itself, and the tag question below).
3. **Strike the fabricated binary claim**, leaving the record that it was asserted and is now measured false. Cite where the workers actually are.
4. **Add the measured tag reality** as an explicit, prominent fact: `git ls-remote --tags` against the GitLab host returns **only `refs/tags/v1.3.0`**, while the plan pins exact `v1.3.2` (which exists on GitHub only), and the local clone is at `951e1e88` = `v1.3.2-385-g951e1e88`. **Record this as an OPEN DECISION, not a resolution** — whether to push the tag or relax the pin is the operator's call and is still open. Do not choose.
5. **Also record, briefly, the `^1.3`-is-unsafe reason** so nobody "helpfully" widens the constraint: at the tag `temporal/sdk` is absent from `require` but is a hard `require` at HEAD, and providers go 5 → 6.
6. **Do NOT restate anything you have not verified.** Every correction must cite the measurement it rests on. If you assert something not in the list above, mark it UNKNOWN.

## HARD CONSTRAINTS
- You may edit **`docs/W350-teleframe-integration.md` only**. Do not edit any other doc, plan, `INDEX.md`, or `.brain/**`.
- **Do NOT** edit `composer.json`, `composer.lock`, `.gitlab-ci.yml`, `.ci/**`, `app/**`, `config/**`, `database/**`, `bin/**`, `tests/**`, `storage/**`.
- **Do NOT** run `composer require`/`update`/`install`, do not install teleframe, do not push anything to any remote.
- **Do NOT** modify `.worktrees/**` (`refactor/pkg-sp1-naming`), `/home/me/Documents/projects/.wt-pkg-line-ci-sodium`, `/home/me/Documents/projects/.wt-sp4-plan`, or any `build/sp4-*` branch.
- Work on your own branch off the current base. **Never commit to `dev`** — it carries uncommitted files from a concurrent workstream.
- Stage explicit paths; never `git add -A`. **After writing, run `git diff --stat <path>` and confirm it holds only your change before staging.**
- Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.

## VERIFICATION — quote the REAL output
1. The two false claims quoted from the file **before** your edit, with `file:line`.
2. Your full `git diff`, quoted.
3. **Prove the corrected recipe is the one that was actually proven**: quote the `repositories` entry and the credential-store lines from `build/sp4-teleframe-fetch-path` (`git show 68ff32a6 -- composer.json .ci/install-tools.sh`) so the doc and the implementation agree. **A doc that drifts from the code is the same defect you are repairing — so this check is the point.**
4. `git status --short` and `git diff --stat`, confirming one file.
5. Every UNKNOWN you marked rather than asserted.
6. Explicit statement that the tag decision is recorded as OPEN and not resolved.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `/home/me/Documents/projects/pubg-sell.ir/.brain/AGENT_REGISTRY.md` (append-only — append only, never rewrite or sed): agent id `sp4-doc-truth-repair`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `docs/W350-teleframe-integration.md`, start time (ISO), status `running`. Flip that row to `done` when you finish.

## COMMIT
Commit on your branch, lowercase imperative, e.g. `docs: the teleframe install recipe named the wrong host and a mechanism that cannot authenticate a vcs clone`. Report branch and sha.

## REPORT BACK (≤280 words)
- the two false claims, quoted, with file:line
- what the corrected recipe now says, and the proof it matches the implementation (quoted from 68ff32a6)
- how you struck the fabricated binary claim while preserving its provenance
- the tag reality as recorded, and confirmation you did NOT resolve it
- your diff, quoted
- every UNKNOWN you marked
- branch + commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
