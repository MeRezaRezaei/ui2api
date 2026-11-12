Repo: /home/me/Documents/projects/ui2api. Do NOT commit, do NOT run `git add`. Do not restart services, do not run `deploy.sh`, do not write to `data/`. NESTING: you may spawn your own subagents (depth <= 5) for independent sub-checks. Work bounded — aim to finish within ~25 tool calls.

## FILE OWNERSHIP
You own `src/prompt/http.ts` and you may create `test/prod-health-truth.test.ts`.
Do NOT touch any other `src/**` file, any other `test/**` file, `.brain/**`, `docs/**`,
`AGENTS.md`, `README.md`, `package.json`, or CI config.

## THE FRICTION — a health check that cannot fail is decoration
`GET /health` at `src/prompt/http.ts:861-864` returns **`ok: true` as a LITERAL**. There is
no conditional in the handler. `livenessBlock` (`:291-300`) is the same: `daemon: "up"` is
a literal that consults nothing. The handler never opens the vault, never stats it, never
counts packages or models, never checks a session is usable.

**This is not theoretical — it cost 23 minutes of production today.** Measured: with the
vault owned by the wrong user, `POST /prompt {"site":"kimi"}` failed four times
(21:45, 21:58, 22:07, 22:08) with "no answer appeared on kimi within 60000ms. This site
requires sign-in", and `GET /health` returned `ok: true` **throughout**, while `/registry`
served 33 packages and `/v1/models` served 22 models that could not actually be driven.

**The detector already exists and is honest, and is simply not wired in.** 
`src/runtime/session-store.ts` returns `usable:false` with a NAMED reason —
`VAULT_SNAPSHOT_UNREADABLE`, and `VAULT_ANONYMOUS` for a session with zero auth — and
`/accounts` consumes it today. `/health` does not.

## YOUR TASK — make `ok` COMPUTED
1. Replace the literal with a real computed verdict. The payload must keep `ok` and
   `liveness` (other things read them) but `ok` must now be **derived**, and must be
   `false` when the thing that is actually broken is broken.
2. Add a **`vault` block** to the payload with the real numbers: how many accounts were
   found, how many are `usable`, how many are not, and the NAMED reason per unusable one.
   Read it from the SAME honest seam `/accounts` uses — do not re-implement.
3. `ok` should be `false` when: the vault is unreachable, OR every account is unusable,
   OR zero accounts exist while the surface advertises chat models. Be careful and
   deliberate: `ok:false` when there are genuinely no accounts and no chat models is
   CORRECT, not a false alarm. Decide the exact rule, and **defend it in your report** —
   a health check that cries wolf gets ignored, which is the other way to be useless.
4. Also surface what it can cheaply know: the registry package count and the chat model
   count, so a deploy can assert them.
5. Keep `/health` FAST and non-throwing. A health endpoint that hangs or throws is worse
   than a literal. It must never throw, and must bound whatever IO it does.

## WRITE THE GATE in `test/prod-health-truth.test.ts`
- it must FAIL against the current literal `ok: true` (prove the mutation is red, and show
  the red output);
- it must FAIL when the vault is unreachable/missing, and when every account is anonymous;
- it must PASS when accounts exist and are usable;
- it must assert the vault block carries REAL counts, not zeros;
- **anti-vacuity**: it must fail if the `vault` block is missing entirely — a gate that
  finds nothing because the thing it checks was deleted must not report success;
- do NOT require a live daemon or a real vault — use a temp vault root via a dependency
  seam or by constructing the state directly, so it runs on CI.

## RULES
- READ-ONLY on the real vault and `/opt/ui2api`.
- Never weaken compiler strictness or edit a tsconfig; `npm run typecheck` stays at 0.
- Assert inside real top-level `test(...)`, never a bare `describe` body.
- Do not run the full suite (CI runs it in the background).
- Report your new test file name so I can wire it into `scripts["test:unit"]`.

## VERIFY — real numbers
- your gate: `tests`/`pass`/`fail`, plus the red output for BOTH mutations (literal ok,
  and vault block deleted);
- `npx tsc --noEmit` and `npm run typecheck` → clean;
- `curl -s http://127.0.0.1:9797/health` AFTER your change is live (I will redeploy; just
  report what your code would produce for the current box state and why).

## REPORT BACK
- Lead with the exact rule you chose for `ok`, and why it will not cry wolf.
- The measured before/after payload shape.
- Both mutation reds.
- What `/health` still cannot detect even after your change — be honest, this is the
  point of the task.
- Real counts, both tsc results.
