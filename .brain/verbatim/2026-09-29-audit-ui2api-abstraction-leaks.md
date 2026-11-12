Repo: /home/me/Documents/projects/ui2api. THE OPERATOR'S GOAL, verbatim: *"so we can connect other ai agents to those sites without anything ever know how the behind the scene works"*

NESTING: you MAY spawn subagents (depth <= 5). Do NOT commit, do NOT run `git add`, do not restart services, do not run `deploy.sh`, do not write to `data/`. You own NO existing file; reports under `scripts/audit/`.

## A PREVIOUS ATTEMPT AT THIS EXISTED AND FAILED — 8 pass / 6 fail, parked at `.brain/parked-gates/abstraction-leak-truth.test.ts`. READ IT FIRST and find out why it was red, because the answer is probably that the abstracting leaked for real.

## YOUR JOB: the definitive LEAK LIST. A leak is anything that forces a consumer to know the mechanism.
The mechanism is: a headed Chrome on a virtual display, a vault of replayed sessions, DOM selectors, anti-bot posture, replay-not-streaming semantics, a warm page pool.

Audit the live service AND the code. For each leak: `file:line`, the exact leaking text/field, and the honest fix.

Check at minimum:
1. **Error messages.** A consumer receiving an internal message learns there is a browser. Probe real failures — bad model, unknown site, restricted/paywall wall, timeout, missing vault, refused browser spawn — and read the bodies. **The refused-spawn error I just added literally names the chrome user, the daemon and the port.** Is that acceptable (it is an operator-facing CLI message) or a leak (it is on the HTTP surface)? Decide per path.
2. **Response metadata.** Is `streamingMode:"replay"` a leak or honesty? Does `requiresRealBrowser`, `provenance`, `status`, `verified` help a consumer or expose machinery? Rule on each.
3. **Timing and shape.** Does any status code or field differ between "restriction wall" and "real answer" in a way a consumer must special-case? A consumer forced to branch on internals has learned them.
4. **`/registry`, `/capabilities`, `/requirements`** — can a consumer using ONLY `/v1/models` + `/v1/chat/completions` pick a model and get a working answer? Or must it read repo docs to learn that some sites are anonymous, some need login, some are regional?
5. **The `/v1/models` ↔ servable agreement** — is it genuinely bidirectional right now, with 22/22 and 0 unservable? A consumer materialises one provider per advertised model.

## THEN: finish or replace the parked gate
Write `test/abstraction-leak-truth.test.ts` (you may replace the parked one — say what you did with it). It must:
- assert no response body on ANY error path contains a browser-internal token (a filesystem path, a port, a selector fragment, a driver/browser word), with the forbidden list DERIVED from the code's own vocabulary, not guessed;
- assert `/v1/models` alone suffices for a consumer to select a servable model, bidirectionally, no hardcoded direction;
- anti-vacuity: it FAILS if the redaction is removed, and if the model-list/servable agreement breaks. Show both reds.
- **Do NOT assert that tool calling SUCCEEDS** — native is proven for kimi, soft is measured at 0-for-1 cooperation. Assert only that its absence is HONEST.

## RULES
- Every leak VERIFIED (probed, or `file:line`). Unprovable → label `unverified`.
- Never fabricate. `npm run typecheck` stays 0. Do not run the full suite. No browser of your own.

## REPORT BACK
- The leak list, worst first, `file:line` + exact text.
- Your verdict per metadata field: leak or legitimate, with reasoning.
- The one question the abstraction cannot answer, if any.
- Your gate: `tests`/`pass`/`fail` + both mutation reds, and what you did with the parked version.
- What you could not measure, and why.
