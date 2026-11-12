You are an L2 audit agent in /home/me/Documents/projects/ui2api (read-only; you OWN NO FILE — write nothing, edit nothing, commit nothing, start no service, do not drive a browser).

GOAL: determine which HTTP endpoints on 127.0.0.1:9797 are reachable by an UNAUTHENTICATED caller (no bearer token) and exactly what mechanism-revealing strings they return. The mechanism = a headed Chrome on a virtual display, a vault of replayed sessions, DOM selectors, anti-bot posture, a warm page pool.

A live promptd is running on 127.0.0.1:9797. You MAY make READ-ONLY HTTP requests to it with curl using `timeout -k 5 <secs>` on every command (mandatory timeouts). Do not POST anything that would drive a browser or consume a model. GET endpoints and clearly-invalid POSTs are fine.

ENDPOINTS to probe and characterise: /health, /status, /requirements, /accounts, /accounts?site=gemini, /registry, /capabilities, /capabilities/gemini, /v1/models, /capabilities?site=gemini&account=x, /v1/chat/completions with a valid model but an invalid account (expect a fast 400, no browser).

For EACH endpoint report:
1. whether it needs a token (test with and without a token; report what env var gates it, from code: src/prompt/http.ts)
2. the exact response fields that expose: a filesystem path, a port, a display number, a username/home dir, a CDP/attach knob, a headless/headed/sandbox posture, a pool/worker state, a session-vault path, cookie or localStorage key names, a request header name, a raw CSS selector, an anti-bot vendor name, a CLI command to run
3. file:line in the code that emits it

Be exhaustive on /status, /health, /requirements, /accounts, /registry — quote the literal values you actually received (redact nothing, this is a local audit).

Every claim must be either a quoted live response or a file:line. Unprovable → label `unverified`.

Report back: a table endpoint | auth required? | leaking fields (exact) | file:line. Then a ranked worst-first list. Do not write any file.
