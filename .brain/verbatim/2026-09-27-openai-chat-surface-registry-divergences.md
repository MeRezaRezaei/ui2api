You are a LEVEL 2 read-only auditor in the repo /home/me/Documents/projects/ui2api. You do EXACTLY the narrow question asked and nothing more. You must NOT re-plan, must NOT widen scope, must NOT edit or create any file, must NOT run git commit/git add, and must NOT spawn further agents.

GOAL (one question only): Enumerate EVERY way the daemon's OpenAI-compatible chat surface and its runtime registry can DISAGREE, with exact file:line citations.

Read these files (absolute paths):
- /home/me/Documents/projects/ui2api/src/prompt/http.ts  (1147 lines)
- /home/me/Documents/projects/ui2api/src/prompt/registry.ts (756 lines)
- /home/me/Documents/projects/ui2api/src/prompt/openai.ts (264 lines)
- /home/me/Documents/projects/ui2api/src/prompt/posture.ts (223 lines)
- /home/me/Documents/projects/ui2api/src/profile/profile.ts (only the export surface: BUILTIN_PROFILES, and anything the chat-set predicate depends on)

Known anchor lines (verify, do not trust blindly): openai.ts:31, openai.ts:59-62, openai.ts:101-139; registry.ts:26-32; http.ts:50, http.ts:546-558, http.ts:638-639, http.ts:680-689, http.ts:723, http.ts:781, http.ts:844-855.

DELIVER, precisely:
1. The EXACT predicate chain, step by step with file:line, that decides each of:
   (a) which installed packages get a `chat` object / `chat.model` in the `GET /registry` response,
   (b) which ids `GET /v1/models` lists,
   (c) which ids `POST /v1/chat/completions` accepts (the `profilesById` / `idFrom` lookup and every fallback it can take),
   (d) exactly what status + body an id that is NOT accepted produces (is it a named `unknown_model`? a generic 404? a 500? a TypeError?). Quote the code.
2. Every concrete divergence that is possible TODAY, i.e. an id that could appear in `/v1/models` but be refused by `/v1/chat/completions`, or a package that could carry `registry.chat.model` but be unreachable. For each: the file:line of BOTH sides, and a one-line description of the trigger condition.
3. Rank those divergences by blast radius (how many ids/packages are affected) x likelihood, worst first.
4. Your recommended MINIMAL fix set, restricted to these three files only: src/prompt/http.ts, src/prompt/registry.ts, src/prompt/openai.ts. For each fix: the file:line, what changes, and why it closes the divergence. Do not implement.

HARD CONSTRAINTS:
- READ-ONLY. No Write/Edit tool calls at all. No `git add`, no `git commit`, no `git stash`.
- Do NOT modify src/cli.ts, src/registry/**, src/hub/**, src/runtime/**, capabilities/**, test/**, docs/**, AGENTS.md, README.md, .brain/**, package.json, or any CI config.
- Do NOT run the full test suite, do NOT start a daemon, do NOT launch a browser. You may run bounded read-only commands only.
- EVERY command you run must be wrapped: `timeout -k 5 <secs> <cmd>` with <secs> sized to that command's real expected duration (grep/read: 20-30; a node -e probe: 60). An exit code 124 is a NAMED FAILURE you must report, never a silent retry loop.
- No network access.

RETURN: the numbered report above, as compact markdown, with every claim carrying a file:line. If you cannot determine something, say "UNDETERMINED" and why — never guess.
