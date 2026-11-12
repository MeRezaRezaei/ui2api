Repo: /home/me/Documents/projects/ui2api. READ-ONLY audit (do NOT edit any file, do NOT commit, do NOT run the test suite, do NOT start services).

CONTEXT: This project turns AI chat websites into an OpenAI-compatible API. The mechanism (browser, session vault, DOM selectors, warm page pool) must be invisible to consumers. We hunt "abstraction leaks".

YOUR SCOPE: the NON-/v1 service surfaces — the HTTP server src/prompt/http.ts routes other than /v1/*, plus src/prompt/registry.ts, src/hub/*, src/prompt/requirements.ts, src/prompt/requirements*, src/runtime/*. Specifically: /status, /health, /sites, /accounts, /registry, /capabilities, /requirements, /prompt, /capability/<site>, GET / (hub).

Already-known leaks I want you to CONFIRM at file:line and find more like them — do not just restate these, hunt for the rest:
- /status and /health expose a `vault.root` filesystem path, `pool.workers[].site/account`, `browserProbe: "browser.isConnected() === true"`, `posture.headful/headless/chromeNoSandbox/realProfileInPlay/attachRootsCount`, and `vault.unusableReasons[].reason` prose mentioning "the GOAL 49 write gate".
- /v1/models entries carry a `verified` object with a `via` field whose prose names the mechanism.

TASK — for EACH of these routes, report with exact `file:line`:
1. Every field in the JSON response that reveals a browser, a filesystem path, a port, a DOM selector, a cookie/session concept, an internal gate name (like "GOAL 49"), a UI2API_* env var name, or a site-internals name. Quote the literal strings.
2. Which of those are on an UNAUTHENTICATED route reachable by any consumer.
3. For /registry and /sites: can a consumer decide from these ALONE whether a model will actually answer? Specifically: is anonymous-vs-login-required stated, and is regional/anti-bot blocking (e.g. a site that needs a real headed Chrome) stated anywhere a consumer can see, or only in repo docs? Report exactly which sites are unanswerable-by-a-normal-consumer and whether the surface says so.
4. Any response that lists internal identifiers (site ids of non-dispatched packages, account emails/slugs, file paths) that the consumer did not ask for.

METHOD: read the code and, where useful, curl the LIVE service on http://127.0.0.1:9797 (read-only GETs only, plus one POST /prompt if needed) with `timeout -k 5 30`. Do NOT run npm test/build, do NOT start or restart the daemon, do NOT write to data/.

OUTPUT: ranked list worst-first: `file:line` — exact leaking text/field — one-sentence leak — honest fix. Mark unconfirmed items `unverified`.
