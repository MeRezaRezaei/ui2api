READ-ONLY verification. Repo /home/me/Documents/projects/ui2api. Do NOT modify, commit, or push any file. Every command must carry a real timeout: `timeout -k 5 <secs> <cmd>`.

CHILD LEVEL: L2. You verify ONE narrow claim: the CONSUMER-ABSTRACTION-LEAK test the operator named. You may nest further (depth cap 5) if genuinely needed.

CONTEXT — this is the operator's own definition of done, quoted from the archive (.brain/verbatim.md ~line 2266-2283):
  "this is the goal. finding out how we can use those ai sites full feuture by maping to a open ai compatible so we can connect other ai agents to thoses sites wihtout anything ever know how the beind the sence works"
and the archive's own reading of it: "the test of whether it is done is a single question: can a consumer be added to this system with zero knowledge of ui2api, and have every feature work? If adding a consumer requires knowing there is a vault, a headed Chrome on :99, a replayed session, or a DOM read, the abstraction has leaked and the goal is unmet."

The project serves OpenAI-compatible /v1 at http://127.0.0.1:9797 plus /registry, /capability/<site>, /accounts, /requirements, /health, /status.

MEASURE AND REPORT (exact commands + exact file:line):
1. Enumerate EVERY daemon route: grep src/prompt/http.ts for path matching / route registration. Produce the full list of served paths with file:line.
2. Classify each route by how much ui2api-internal knowledge a consumer must already have to use it. For each, answer: does a consumer have to know about the VAULT / an account slug / a Chrome / a session / a site-id convention / a DOM capability name to call it? Quote the code that proves it.
3. The decisive test: is there ANY end-to-end consumer artifact in the repo that a third party could use with ZERO knowledge of ui2api? Candidates to inspect: the generated PHP client (src/generator/lang-php.ts, GOAL 144 fixed its portability), the generated ACP/MCP servers (src/generator/acp-template.ts), any docs/ONBOARDING.md copy-paste flow, any example. For each: does the consumer have to read UI2API_* env vars, a data dir, a vault path, or a site id? Enumerate EXACTLY which knowledge is still required.
4. Read src/generator/lang-php.ts and src/generator/acp-template.ts and report: what env vars / paths / site ids they bake in or require; whether they default sanely when unset. Quote lines.
5. Is there a test that asserts the abstraction does not leak (a consumer-zero-knowledge gate)? grep test/ for such a gate and report honestly whether one exists.

DELIVERABLE (text only, no files): the full route table with the internal-knowledge column; the list of consumer artifacts and exactly what knowledge each still demands (file:line evidence); and a clear verdict — does the abstraction leak today, and at which specific seam is the WORST leak. Rank the leaks by blast radius. State explicitly what you could not measure.
