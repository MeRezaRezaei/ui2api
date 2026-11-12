Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn subagents (depth <= 5). Do NOT commit, do NOT run `git add`, do not restart services, do not run `deploy.sh`, do not write to `data/`.

## THE GOAL, verbatim
*"finding out how we can use those ai sites full feature by mapping to an open ai compatible so we can connect other ai agents to those sites without anything ever know how the behind the scene works."*

The load-bearing phrase is **"without anything ever know how the behind the scene works"**. The behind-the-scene is: a headed Chrome on a virtual display, a vault of replayed sessions, DOM selectors, anti-bot posture, replay-not-streaming semantics, and a warm page pool. **All of that must be invisible to a consumer.**

You own NO files. You may create `test/abstraction-leak-truth.test.ts` and reports under `scripts/audit/`. Report every fix you find; do not apply changes outside your own test file.

## YOUR JOB: find every place the abstraction LEAKS
Audit the live service at `http://127.0.0.1:9797` AND the code, and produce the definitive leak list. A leak is anything that forces a consumer to know the mechanism. For each, give `file:line`, the exact leaking text/field, and the honest fix.

Check at minimum:
1. **Error messages.** A consumer that receives an internal message learns there is a browser. Probe real failures and read the error bodies: a bad model, an unknown site, a restricted site (paywall/login wall), a timeout, a dead vault. **Does any response text leak mechanism?** This repo already redacts internal errors on one path and logs the rest — verify no OTHER path echoes a selector, a path like `/opt/ui2api`, a port, or a browser phrase.
2. **Response metadata.** `streamingMode: "replay"` is honest but is it a leak? A consumer that sees it now knows the stream is not really incremental. Decide whether honesty and abstraction conflict here, and say which you would choose and why. Same question for `requiresRealBrowser`, `provenance`, and `status` — which of these help a consumer and which merely expose the machinery?
3. **Timing and shape.** Is there a field or status code that differs when the answer came from a restriction wall versus a real answer, in a way a consumer must special-case to function correctly? A consumer that has to branch on internals has learned them.
4. **The `/v1/models` and `/registry` surfaces.** Can a consumer pick a model and get a working answer using ONLY these? Or must it read repo docs to know that some sites are anonymous, some need a real login, and some are regional?
5. **The capability gap.** We measured: `tools` is supported only SOFT (prompt-driven), and on a live test the model IGNORED the instruction and answered directly, so `tool_calls` was absent with `finish_reason: "stop"`. A consumer with an agentic client cannot distinguish "this model cannot call tools" from "the model chose not to". **Is that a leak, a silent-failure, or both?**

## WRITE `test/abstraction-leak-truth.test.ts`
Assert the properties that must not rot:
- no response body, on ANY error path, contains a browser-internal token (a filesystem path, a port, a selector-ish fragment, or a driver/browser word). Derive the forbidden list from the code's own vocabulary, not from a guess.
- `/v1/models` alone is sufficient for a consumer to select a servable model — i.e. every advertised id is actually servable, bidirectionally, with no hardcoded direction.
- anti-vacuity: it FAILS if the redaction is removed from the error path, and if the model-list/servable agreement is broken. Show both reds.
- **Do not assert that tool calling works.** It is measured at 0-for-1 cooperation. Assert only that its absence is HONEST, not that it succeeds.

## RULES
- Every leak must be VERIFIED — probed or read at `file:line`. If you cannot verify it, label it `unverified`.
- Never fabricate. `npm run typecheck` stays at 0. Do not run the full suite. No browser of your own (drive the service over HTTP).

## REPORT BACK
- Lead with: the definitive leak list, worst first, each with `file:line` and the exact leaking text.
- The one question the abstraction cannot answer, if there is one.
- Your verdict on streamingMode / requiresRealBrowser / provenance / status: leak or legitimate.
- Your gate: `tests`/`pass`/`fail` + both mutation reds.
- What you could not measure, and why.
