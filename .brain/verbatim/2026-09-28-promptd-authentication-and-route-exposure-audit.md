Repo: /home/me/Documents/projects/ui2api. READ-ONLY task. You own NO files; do not modify anything, do not commit, do not run git add.

GOAL: Establish the exact authentication posture of the promptd HTTP daemon and enumerate EVERY route with its effect, precisely enough to state the unauthenticated exposure.

Do this:
1. Read src/prompt/http.ts. Find the auth gate: the bearer token check (UI2API_PROMPTD_TOKEN). Report the exact file:line where the gate is enforced, and EVERY route path the server registers. For each route report: method, path, and whether it (a) only reads local state, (b) launches/attaches a browser and causes traffic to a real third-party site, or (c) MUTATES something (posts/comments/likes/subscribes/uploads, publishes to hub, writes files, changes daemon state).
2. Determine the bind: which host(s) the server listens on by default, and whether any env knob widens it (e.g. a host/port knob). Give file:line.
3. Determine precisely what an UNAUTHENTICATED caller reaching 127.0.0.1:9797 can DO, distinguishing read-only (e.g. /registry, /status, /sites, /requirements) from site-touching (POST /prompt, POST /capability/<site>) from mutating (any capability that posts/likes/subscribes/uploads/publishes). Name the specific mutating capabilities by id if any.
4. Note whether the gate is applied BEFORE the handler body (i.e. genuinely enforced) or after, and whether ANY route is exempted from the gate.

RULES: Bound every command with a real timeout (e.g. `timeout -k 5 20 ...`). Do not launch a browser. Do not run the test suite. Do not curl the live service. Read-only file reads and rg are all you need.

RETURN: a compact structured report: (a) gate file:line + how it is applied, (b) a table of route -> method -> effect-class (read-local / site-touching / mutating), (c) bind default + any widening knob with file:line, (d) the precise sentence describing unauthenticated reach, (e) any route exempt from the gate. Quote line numbers. Do not speculate: if something is unproven, say UNPROVEN.
