You are an L2 audit agent in /home/me/Documents/projects/ui2api (read-only; you own no file — write nothing, edit nothing, commit nothing, start no service, do not drive a browser).

GOAL: answer one question with evidence — CAN a consumer, using ONLY `GET /v1/models` and `POST /v1/chat/completions`, pick a model and get a working answer, without reading repo docs?

A live promptd runs on 127.0.0.1:9797. Use `timeout -k 5 <secs>` on EVERY command. You may GET /v1/models, /registry, /requirements, /capabilities/<site> (read-only). Do NOT POST to /v1/chat/completions with a real model (that drives a browser); you may POST only clearly-invalid bodies (unknown model, missing messages) which are refused before any browser work.

DELIVER, each with evidence (quoted JSON field or file:line):

1. The exact advertised id list from GET /v1/models (count them).
2. Bidirectional agreement with the servable set: compute the servable set from the code (src/prompt/registry.ts — `defaultChatSurface()`, and whatever /v1/models uses to filter) and diff it BOTH ways against the advertised ids. Report: advertised-but-unservable, servable-but-unadvertised. State whether /v1/models and the serve gate read the same source function (a shared source cannot prove agreement by comparison alone — say so explicitly if true).
3. For EACH advertised model, the machine-readable fields a consumer could use to decide "will this actually answer for me?": loginRequired, status, requiresRealBrowser, provenance, verified, plus anything else present. Then judge per model whether those fields are SUFFICIENT to know if the round-trip will succeed. Specifically assess: tencent-aistudio (headless-blocked), google-ai-search, hunyuan, duckduckgo (anonymous), and every model whose status is not "verified".
4. For every advertised model, dump its `verified.via` string and say whether that string names the mechanism (vault replay, headed Chrome, Xvfb, cookie names, localStorage keys, request headers, anti-bot vendors). List the exact offending phrases.
5. Verdict: what single derived field (e.g. `answerable: "yes"|"needs-login"|"needs-headed-chrome"|"never-verified"`) would let a consumer branch on capability instead of mechanism, and from which existing code seam could it be computed?

Report back concisely with the evidence inline. Do not write any file.
