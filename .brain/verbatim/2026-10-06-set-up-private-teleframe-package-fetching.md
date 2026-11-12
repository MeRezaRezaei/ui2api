You are lane `sp4-fetch-path`, LEVEL L1, working in `/home/me/Documents/projects/pubg-sell.ir`.

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal: make the private PHP package fetchable from CI, without installing it. You must NOT require the package, must NOT change the lock, must NOT touch Laravel, and must NOT spawn subagents.

## THE GOAL — the one hard blocker on SP-4
A read-only spike established: `merezarezaei/teleframe` is in **neither** `composer.json`, **nor** `composer.lock`, **nor** `vendor/`. The only `repositories` entry in `composer.json` is a `package`-type pin for the abandoned `dawson/youtube` (`composer.json:44-89`) — **no VCS entry, no vendored copy, no `COMPOSER_AUTH`, no token anywhere in `.gitlab-ci.yml` or `.ci/`.** Therefore **CI cannot fetch it today**, and SP-4 cannot start.

**The good news: the repo already has the exact idiom, so this is derivation, not invention.** Its own agent lanes authenticate to the same GitLab over HTTPS:
- `.gitlab-ci.yml:1493` — `git push "https://gitlab-ci-token:${GITLAB_TOKEN}@${CI_SERVER_HOST}/${CI_PROJECT_PATH}.git" …`
- `.gitlab-ci.yml:1463` / `:1547` — the fail-closed guard `test -n "$GITLAB_TOKEN" || { echo "FATAL GITLAB_TOKEN not in scope for agent-write"; exit 1; }`
- `.gitlab-ci.yml:1390` — a read-scope variant using `GITLAB_READ_TOKEN` with `read_api`.

**Host correction you must honour.** The spike verified the clone's remote is **`gitlab.pubg-sell.ir/MeRezaRezaei/teleframe.git`**, NOT GitHub. Therefore `docs/W350-teleframe-integration.md:56-72`, which documents a GitHub-VCS + `COMPOSER_AUTH` recipe, is **wrong on the host**. Say so in your report; do not silently follow it, and do not edit that doc (it is not yours).

## WHAT TO DO
1. **Read the existing pattern first** — `.gitlab-ci.yml` around `:1380-1400` and `:1455-1500`, plus any `.ci/*.sh` that already talks to GitLab. Match its structure, variable naming, and its fail-closed guards. **Do not invent a second auth idiom.**
2. **Add the `repositories` entry to `composer.json`** for the private package, pointing at the **GitLab** host, using the same `gitlab-ci-token` + `${CI_SERVER_HOST}` shape the repo already uses where that is possible, and a form that also works for a developer running it locally. **Read the spike's finding that a local clone exists at `/home/me/Documents/projects/teleframe` and that `~/.git-credentials-teleframe` (0600) exists** — decide and justify whether the `repositories` entry should be VCS-based (canonical) or whether a local path repository is also needed for offline dev. Say which you chose and why.
3. **Wire the CI auth for composer specifically.** `git push` over HTTPS works because git reads the token from the URL; **composer does not** — it needs `auth.json` or `COMPOSER_AUTH`. Add the smallest correct wiring in the install step of the CI job, reusing `$GITLAB_TOKEN`/`$CI_SERVER_HOST`, and make it **fail closed** with a named message when the token is absent, exactly like the existing guards. **Never echo the token, never write it to a file inside the repo, never commit it.**
4. **Prove the fetch path works — WITHOUT installing into this project.** Do **not** run `composer require` or `composer update` in the main checkout and do not modify `composer.lock`. Instead verify the mechanism in a **throwaway directory outside the repo** (e.g. under `/tmp`): a minimal `composer.json` with only your `repositories` + `auth` wiring, then `composer show --available merezarezaei/teleframe` or `composer require --dry-run` to prove the package is *resolvable*. If it needs a real token you do not have locally, **say so and prove everything up to that point** — an unproven fetch path reported honestly is the correct outcome, not a failure.
5. **Verify you broke nothing.** `bash -n` any shell you touched; `composer validate --no-check-all --no-check-publish` (or `composer validate`) must still pass on `composer.json`; and `git diff --stat composer.json` must show **only** the `repositories` addition.

## HARD CONSTRAINTS
- You may edit `composer.json` and `.gitlab-ci.yml` (and a `.ci/*.sh` install script **only if** that is where the repo actually installs — check first and say which).
- **Do NOT** run `composer require` / `composer update` / `composer install` in the main checkout. **Do NOT** modify `composer.lock`. Do NOT create `auth.json` inside the repo.
- **Do NOT** add `merezarezaei/teleframe` to `require` — this lane builds the fetch path, not the dependency. The plan's install policy (exact tag `1.3.2` first) is a later, separate step.
- **Do NOT** edit `.gitlab-ci.yml`'s existing agent lanes, `app/**`, `config/**`, `database/**`, `bin/**`, `storage/**`, or `.worktrees/**` (another lane owns `refactor/pkg-sp1-naming` there, and `ci/ext-sodium-loop` lives in `/home/me/Documents/projects/.wt-pkg-line-ci-sodium`).
- Work on a branch, never commit to `dev`. `dev` carries uncommitted files from a concurrent workstream.
- Stage explicit paths; never `git add -A`. **After writing any file, run `git diff --stat <path>` and confirm it holds only your change before staging it.**
- Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.

## VERIFICATION — quote the REAL output
1. The existing pattern you are matching, quoted with `file:line`.
2. Your `composer.json` diff, quoted in full; `composer validate` result; `git diff --stat composer.json`.
3. Your CI wiring diff, quoted in full; `bash -n` exit code on anything shell you touched.
4. The fail-closed guard demonstrated: run the install step's guard with the token unset and show it refuses with your named message.
5. **The resolvability proof from the throwaway dir**, quoted — including the honest outcome if you lack a local token.
6. Confirmation `composer.lock` is untouched (`git status --short composer.lock` empty) and that no token appears anywhere in your diff (`git diff | grep -c` for the token var is a *reference* to the variable name only, never its value).
7. Your statement about `docs/W350-teleframe-integration.md:56-72` being wrong on the host.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `/home/me/Documents/projects/pubg-sell.ir/.brain/AGENT_REGISTRY.md` (append-only — append only, never rewrite or sed): agent id `sp4-fetch-path`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `composer.json + .gitlab-ci.yml`, start time (ISO), status `running`. Flip that row to `done` when you finish.

## COMMIT
Commit on your branch, lowercase imperative, e.g. `build: make the private teleframe package fetchable from CI over the GitLab host`. Report branch and sha.

## REPORT BACK (≤300 words)
- the existing auth idiom you matched, quoted with file:line
- your `repositories` entry, quoted, and why that shape over a local path
- your CI auth wiring, quoted, and why composer needs it where git did not
- the fail-closed demonstration, quoted
- the resolvability proof, quoted — or the honest point at which it stopped and why
- `composer validate` + `bash -n` + `composer.lock untouched`, quoted
- the W350 doc host correction, stated
- branch + commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
