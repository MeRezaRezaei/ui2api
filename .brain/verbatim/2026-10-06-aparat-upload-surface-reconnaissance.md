You are lane `prep-ararat-upload-recon`, LEVEL L1, working in `/home/me/Documents/projects/ui2api`.

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal: find out, by reading and by safe live observation, what an Aparat upload actually requires. You must NOT expand into the YouTube path, must NOT do any other lane's work, and must NOT spawn subagents. **You must NOT perform an upload, not even a test one** — see the hard rule below.

## CONTEXT — what is already known (do not re-derive it)
- `capabilities/araprat/manifest.json` declares `araprat_upload`. In `src/capabilities/araprat.ts:237` that capability is a **login-gated STUB** — it returns `loginGatedResult(this.profile.id, capability)` at `:260`. **There is no working Aparat upload implementation.** Anything you conclude must account for that.
- YouTube is a different lane's scope. Ignore it.
- This work prepares an automated advertisement-video uploader for the sibling Laravel project `/home/me/Documents/projects/pubg-sell.ir`. Read `AGENTS.md` there only if you need the product context; **change nothing in that repo.**
- A live daemon runs on `127.0.0.1:9797` and `araprat` is a **measured, working** read surface (`araprat_search` returns real rows).

## YOUR TASK — reconnaissance, not implementation
1. **Establish what the real Aparat upload surface looks like.** Aparat has no public upload API for ordinary accounts, so an automated uploader must drive the site's own web UI. Read the existing runner (`src/capabilities/araprat.ts`) to learn the house pattern: how `openPage()` works, how the vault account is resolved, how `setInputFiles` is used, how refusals are named. Report the shape an `araprat_upload` runner must follow, **without writing it**.
2. **Observe the live upload page — SAFELY.** Using the existing real session through the repo's own launch seam, navigate to the Aparat upload page and report, as observations: the URL, what auth state the page reports (logged in or not), the form fields present, whether the file input exists and what it accepts (accept attribute / allowed extensions / size limit if stated), whether there is a title/description/category/visibility/tag field, and what the publish control is called. **STOP at the file input. Do not select a file. Do not submit. Do not click publish.**
3. **Report the account reality.** Aparat posting is account-bound. Check `GET /accounts?site=araprat` and `/registry` for whether a usable stored account exists, and state plainly whether an upload could even authenticate today. Do not log in to anything, do not enter credentials, do not change any account state.
4. **Name the unknowns honestly.** If you cannot observe something without performing an irreversible action, say so and leave it open rather than guessing.

## HARD RULES — the first one overrides everything
- **NEVER upload, submit, publish, or select a file for upload.** Not a test video, not an empty file, not anything. An upload is **irreversible and public**; there is no undo and no draft to inspect afterwards. Observing the form is in scope; performing the operation is not, and no operator authorisation exists for it yet.
- **Never fabricate a success.** If a step fails or is blocked, that is a named refusal, not a hopeful note.
- **Never write to `data/`** and never launch a browser outside the repo's own seam (`launchBrowser` in `src/runtime/browser.ts` — do not call `chromium.launch` ad hoc). Prefer attaching to the already-running daemon where that answers the question; if you must observe the page directly, use the repo's seam and headed-on-Xvfb posture the repo documents, or state why you could not.
- **DO NOT edit any file.** This is a read-only reconnaissance lane. Deliver a report, not a diff. If you believe a runner must be built, describe it; do not write it.
- Do NOT touch `src/prompt/pool.ts`, `src/cli.ts`, `package.json`, `test/error-redaction.test.ts`, or the four untracked `test/*.test.ts` files — other lanes/concurrent work own those.
- Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` for any node/tsx command.
- Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `/home/me/Documents/projects/ui2api/.brain/agent-registry.md` (append-only and CONTENDED — append only, never rewrite or sed): agent id `prep-ararat-upload-recon`, level L1, rung VERIFY (read-only reconnaissance), parent `L0-brain-restart`, artifact `none (report)`, start time (ISO), status `running`. Flip to `done` when you deliver.

## REPORT BACK (≤400 words)
- what an `araprat_upload` runner must look like under the house pattern, `file:line` for each claim
- the live upload page observations: URL, auth state, file input + its accept/size, every form field, the publish control's label
- the account reality: is a usable stored account present; could an upload authenticate today
- **the specific unknowns you could not resolve without an irreversible action, named**
- a one-line VERDICT: `UPLOAD PATH EXISTS — needs a runner` / `NO PATH — account or auth blocker` / `BLOCKED — <named reason>`

Do not ask questions. Do not re-plan. Do not wait for approval.
