Repo: /home/me/Documents/projects/ui2api. Do NOT commit, do NOT run `git add`. Do NOT restart services, do NOT run `deploy.sh`, do NOT write to `data/`. NESTING: you may spawn your own subagents (depth <= 5). Work bounded — aim to finish within ~25 tool calls.

## FILE OWNERSHIP
You own `scripts/ops/deploy.sh` and you may create `test/prod-deploy-rollback.test.ts`.
Do NOT touch any other file under `scripts/**`, any `src/**` file, any other `test/**` file,
`.brain/**`, `docs/**`, `AGENTS.md`, `README.md`, `package.json`, or CI config. Another agent
owns `src/prompt/http.ts` (it is making `/health` a COMPUTED verdict) — do not edit it, and
do not assume its exact new shape; poll `/health` for a truthy `ok` rather than parsing
fields, so you survive their change.

## TWO MEASURED FRICTIONS, both in this one file

**1. `deploy.sh:112` admits it has no rollback.** A deploy that installs a bad release and
fails its health check leaves the BROKEN service in place and turns the pipeline red. So
the operator is left with a worse system than before the push: new code, still broken, and
now red CI. Measured risk is not theoretical here — the deploy lane exists because a
stale daemon kept serving 404s for new routes while `/registry` looked fine.

**2. `deploy.sh:102-115` polls `GET /health`, which today returns a LITERAL `ok: true`.**
Another agent is fixing that endpoint to be computed. Until they land, the deploy's only
signal is a constant — so the health poll cannot fail, and a deploy that leaves the
service dead still reports success. You must make the deploy's signal MEANINGFUL
regardless of what the endpoint returns: treat a non-2xx, an unparseable body, a
connection refusal, or a timeout as a FAILURE, and additionally assert the thing the
operator actually cares about — that the API is serving the expected surface.

## YOUR TASK
1. **Rollback.** Before the switch, preserve the current release (the live `/opt/ui2api`
   tree) so a failed health check restores it automatically. Requirements:
   - **NEVER copy or move anything from the vault.** The `data/` exclusion and its
     assertion (`deploy.sh:63-72`) must keep working, and the rollback must not weaken
     them. Assert it.
   - the restore must be bounded in time and must not itself loop;
   - it must be **reported loudly** — a silent rollback that leaves the operator believing
     the new version is live is worse than no rollback;
   - it must be safe to run when there was no previous release.
2. **Make the health signal meaningful.** Poll with a real timeout; treat connection
   refused, non-2xx, unparseable JSON, and `ok !== true` all as failures. Then also assert
   the surface is real: `/registry` package count and `/v1/models` count are nonzero, and
   the vault is actually visible to the service. That last one is the check whose absence
   let a broken service pass — the service was `health ok` and had **zero accounts**.
   Read accounts via `GET /accounts?site=<a chat site>` and require at least one usable
   account for a chat site that the registry advertises. If the operator has genuinely
   logged out of everything, this must be a WARNING and not a hard failure — say how you
   distinguish "not logged in" from "the vault is unreachable", because those are opposite
   problems and treating them the same is the bug you are fixing.
3. **Keep the existing guarantees intact** — do not regress: `set -euo pipefail`, the
   `data/` exclusion, the `$TARGET_DIR/data` absence assertion, build-before-switch,
   nonzero exit on health failure.

## WRITE THE GATE in `test/prod-deploy-rollback.test.ts`
Pure static/text analysis of `deploy.sh` (no systemd, no root, no real deploy) so it runs
on CI. Assert:
- a rollback path EXISTS and is reachable from the health-failure branch;
- the restore cannot touch the vault (the `data/` exclusion and absence assertion survive);
- connection-refused / non-2xx / unparseable / `ok!==true` are ALL treated as failure —
  four distinct cases;
- a failure exits NONZERO;
- anti-vacuity: it FAILS if the rollback block is deleted, and FAILS if the health poll
  is reduced to a bare `curl -s ... >/dev/null` with no status inspection.
Include mutation reds proving each.

## RULES
- Never run `deploy.sh` against the real box. Never touch `/opt/ui2api` or `data/`.
- `npm run typecheck` must stay at 0 errors. Do not edit any tsconfig.
- Report your test file name so I can wire it.

## VERIFY — real numbers
- your gate: `tests`/`pass`/`fail` + one mutation red per guarantee;
- `npx tsc --noEmit` and `npm run typecheck` → clean;
- `bash -n scripts/ops/deploy.sh` clean.

## REPORT BACK
- Lead with: what the operator now gets when a deploy breaks the service, in one sentence.
- How you distinguish "not logged in" from "vault unreachable", and why.
- The rollback design and its bounds.
- Every mutation red, with real output.
- What is still unprotected after your change.
- Real counts, both tsc results.
