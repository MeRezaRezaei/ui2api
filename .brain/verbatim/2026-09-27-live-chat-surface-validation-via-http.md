Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn your own subagents (depth <= 5) to parallelise independent sub-checks — the operator has asked for maximum subagent width. Do NOT commit, do NOT run `git add`. Do not restart services, do not run `deploy.sh`, do not write to `data/`. You own NO files except one new test you are told to create.

## TASK: prove the chat surface by LIVE OBSERVATION, not by tests
The operator's verbatim instruction: *"validate all things yourself not by automated tests only"*. Two production bugs lived happily inside a 1502-test green suite, so a passing suite proves nothing here. Drive the RUNNING service at `http://127.0.0.1:9797` and report what actually came back.

1. `curl -s http://127.0.0.1:9797/v1/models` → get every id (expect ~22).
2. For EVERY id, attempt a real completion:
   `curl -s -m 240 -X POST http://127.0.0.1:9797/v1/chat/completions -H 'content-type: application/json' -d '{"model":"<id>","messages":[{"role":"user","content":"Reply with exactly: PRODCHECK"}]}'`
   Use a REAL timeout — a browser round trip is slow, and a short timeout looks like a failure when it is just slow. **At most one retry per site.**
3. Classify each: REAL ANSWER (body contains the echoed text) / SIGNED-OUT or NO-ANSWER / ERROR / TIMEOUT / NOT SERVED (404 unknown_model).
4. **The worst possible state for a consumer is a model advertised by `/v1/models` that `/v1/chat/completions` will not serve** — a consumer materialises one provider per advertised model. Name every such mismatch explicitly. That is a contract violation and the registry gate claims they agree.
5. For at least 5 sites, also try `POST /capability/<site>` with a capability named in `/registry`, and report the server's own reason string. **Never fabricate** — login-gated and blocked are legitimate answers and must be reported as such.

## WRITE `test/prod-live-chat-surface.test.ts` (the ONLY file you own)
Using ONLY the live service over HTTP:
- every id `/v1/models` advertises must be ACCEPTED by `/v1/chat/completions` (not 404 `unknown_model`) — checkable WITHOUT an answer;
- the advertised count must equal the count of registry packages carrying `chat.model`;
- every response must be JSON with either a real answer or a NAMED failure — never a bare 500, never an HTML error page;
- anti-vacuity: it must FAIL on an empty model list or an unreachable endpoint, never report a clean pass.
- **Do NOT assert that every site answers correctly.** Some are honestly blocked (login-gated, regional, anti-bot); asserting otherwise would demand a lie. Assert the CONTRACT and report the per-site truth separately.

## RULES
- Every result must be a response you actually received. If it times out, that IS the result.
- No browser of your own — drive the deployed service over HTTP only.
- `npm run typecheck` stays at 0. Do not edit a tsconfig. Do not run the full suite.

## REPORT BACK
- Per-site table: id, status, class, and the server's own message. Lead with the counts.
- Every advertised-but-unservable model, named.
- Capability spot-check results.
- Your gate: `tests`/`pass`/`fail` + one mutation red.
- What you could NOT measure, and why.
