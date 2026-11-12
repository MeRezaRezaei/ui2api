Repo: /home/me/Documents/projects/ui2api. The live DEPLOYED service is at http://127.0.0.1:9797. Do NOT commit, do NOT run `git add`, do NOT restart any service, do NOT run `deploy.sh`, do NOT write to `data/` or `/opt/ui2api`. You own NO files — this is an OBSERVATION task. You may create `test/prod-live-chat-surface.test.ts`.

## THE POINT OF THIS TASK
The operator said, verbatim: *"validate all things yourself not by automated tests only"*.
Every readiness claim so far has been a claim about a test suite or a health check, and two
real production bugs lived happily inside a green suite. So your job is to **send REAL
requests to the running service and report what actually came back.** A passing test proves
nothing here.

## TASK 1 — the chat surface, site by site, through the DEPLOYED service
For EVERY site id in `curl -s http://127.0.0.1:9797/v1/models` (expect ~22), attempt:

    curl -s -m 240 -X POST http://127.0.0.1:9797/v1/chat/completions \
      -H 'content-type: application/json' \
      -d '{"model":"<id>","messages":[{"role":"user","content":"Reply with exactly: PRODONLY"}]}'

Use a real timeout — a real browser round trip is slow, and a short timeout will look like
a failure when it is just slow. Do NOT retry more than once per site.

Record for each: the HTTP status, and whether the body contains a real answer or an error.
Classify into: REAL ANSWER / SIGNED-OUT or NO-ANSWER / ERROR / TIMEOUT / MODEL NOT SERVED.

**Also cross-check**: a site that `/v1/models` advertises but cannot serve is a contract
violation, and the registry gate claims they agree. Report every mismatch — advertised but
unservable is the worst possible state for a consumer that materialises a provider per
model.

## TASK 2 — the capability surface
    curl -s http://127.0.0.1:9797/registry
Report: how many packages, and for each whether `chat.model` is present. Then spot-check at
least 5 `POST /capability/<site>` calls for a capability you can name from the registry, and
report what came back. **Never fabricate** — if a capability is login-gated or blocked,
report it as such with the server's own reason string.

## TASK 3 — write the gate, in the file you own
`test/prod-live-chat-surface.test.ts` must, using ONLY the live service over HTTP:
- assert every id `/v1/models` advertises is actually accepted by `/v1/chat/completions`
  (not 404 `unknown_model`) — **this is the contract, and it is checkable without an
  answer**;
- assert the count of advertised models equals the count the registry marks with `chat.model`;
- assert every one of those requests returns a JSON body with either a real answer or a
  NAMED failure — never a bare 500 and never an HTML error page;
- include the anti-vacuity direction: it must FAIL if the model list is empty or if the
  endpoint is unreachable, rather than reporting a clean pass.
- **Do NOT assert that every site answers correctly.** Some are honestly blocked
  (login-gated, regional, anti-bot). Asserting that would demand a lie. Assert the
  CONTRACT, and report the per-site truth separately in your findings.

## RULES
- Every result must be a response you actually received. Never invent, infer, or
  "reasonably assume" an answer. If a request times out, that IS the result.
- Do not weaken compiler strictness or any tsconfig; `npm run typecheck` stays at 0.
- Do not run the full test suite (CI runs it in the background).
- Do not launch your own browser — drive the deployed service over HTTP only.

## REPORT BACK
- A per-site table: id, status, class, and the server's own message. Lead with the counts.
- Every advertised-but-unservable model, named.
- The capability spot-check results.
- Your gate: real `tests`/`pass`/`fail` + one mutation red.
- Explicitly list what you could NOT measure and why.
