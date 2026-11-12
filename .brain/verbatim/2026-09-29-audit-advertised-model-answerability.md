Repo: /home/me/Documents/projects/ui2api. SPEED. NESTING: spawn subagents freely (depth <= 5). Do NOT commit, do NOT run `git add`, do not restart services, do not run `deploy.sh`, do not write to `data/`. You own NO existing source file; reports under `scripts/audit/`.

## THE FINDING THAT MATTERS MOST
`GET /v1/models` advertises **22 models**. A consumer — an AI agent — is expected to build a provider from that list. Measured just now against the deployed service, one request each:

    duckduckgo  OK      usage total 17   "PONG"
    gemini      OK      usage total 11   "PONG"
    kimi        FAIL    "no answer appeared on kimi within 60000ms. This site requires sign-in."
    deepseek    TIMEOUT

**Advertised is not the same as ANSWERS.** The existing gates check that every advertised id is *accepted* by `/v1/chat/completions` (not 404 `unknown_model`) — which is a routing check, not a working check. An agent that materialises one provider per advertised model will build on a list where some fraction silently cannot answer. That is the same failure class as the silently dropped image: not an error, a plausible thing that is false.

## YOUR JOB
1. **Establish the true working set, by measurement.** For EVERY model in `/v1/models`, send ONE real request: `{"model":"<id>","messages":[{"role":"user","content":"Reply with exactly: PONG"}]}`. Use a REAL timeout (a browser round trip is 45–90s) and **at most one retry per model**. Classify each: `ANSWERS` / `SIGN-OUT` / `TIMEOUT` / `ERROR` / `NOT SERVED`. Record the server's own message. **Never fabricate.** If it times out, that IS the result — do not retune until it passes.
2. **Group the failures by CAUSE, not by symptom.** `kimi` is a vault/ownership problem (known); a timeout may be a slow SPA, a dead pool slot, an anti-bot wall, or a selector rot. The cause is what tells us what to fix, and several are probably different bugs wearing the same face.
3. **Rank by blast radius x cheapness** and say which are quick wins and which are deep.
4. **RECOMMEND the honest surface.** This is the judgement I need from you: should `/v1/models` advertise a model that cannot answer? Options, with your recommendation and reasoning:
   - (a) advertise all, add a live `status` a consumer must check;
   - (b) advertise only the verified-working set, so the list is a promise;
   - (c) advertise all, but mark unverified ones distinctly and document it.
   Weigh: a consumer that builds against a list of 22 and gets 12 is worse than one that gets an honest 12. But a list that shrinks is unstable and can break a consumer's config.
5. **Write a gate** `test/model-actually-answers.test.ts` ONLY IF you can make it meaningful without a browser or network — otherwise say so and write only the report. A gate that needs 22 live browser round trips is a CI test that will be red or flaky forever, and shipping that is worse than no gate. If it cannot be hermetic, propose instead a **stamped verification record** (a dated JSON of which models were measured answering, with the evidence) plus a gate that the record is CONSISTENT with `/v1/models` — no model may be advertised without a recorded verification, and a record for a model that no longer exists fails.

## RULES
- READ-ONLY on the vault. Bound every request. Do not restart anything.
- Every claim from a command you ran. "NOT MEASURED" beats an estimate.
- `npx tsc --noEmit` stays 0. Do not run the full suite.

## REPORT BACK — SHORT AND NUMERIC
- The full table: model, class, server's message. Lead with the counts.
- Failures grouped BY CAUSE.
- Your recommendation on the surface question, with reasoning.
- Whether the gate is hermetic; if not, the stamped-record alternative.
- What you could not measure.
