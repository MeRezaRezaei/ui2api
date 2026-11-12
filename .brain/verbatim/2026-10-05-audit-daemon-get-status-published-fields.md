READ-ONLY research. Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test, npm). You are LEVEL L2: do exactly this one narrow thing. Do NOT edit ANY file. Do NOT run a browser. Do NOT touch data/sessions/**. Do NOT ask questions. Do NOT widen scope.

GOAL: produce an exhaustive, file:line-cited inventory of EVERY field that the daemon's `GET /status` response can publish, and classify each value's SHAPE as: (a) named code / enum constant, (b) measured number or boolean, (c) raw internal text (an Error.message, a file path, a stack line, or free prose derived from a thrown value).

The /status handler is `src/prompt/http.ts` — grep for `req.url === "/status"` (around line 1435). It returns:
  { ok: true, pool: st, liveness: livenessBlock(st), posture: daemonPosture(process.env, bindAddr), bootWarm }

For EACH of these, find its declaration and enumerate EVERY field it publishes, with file:line for each:
1. `pool.status` (the `PoolStatus` / whatever type `pool.status` is) — find the getter in src/prompt/pool.ts. Enumerate every key of the object it returns. For each key say where the value comes from and whether it is a number/boolean/enum/named-string/derived-from-a-thrown-value.
2. `livenessBlock(st)` — declared in src/prompt/http.ts or imported. Enumerate every key.
3. `daemonPosture(process.env, bindAddr)` — likely in src/prompt/posture.ts. Enumerate every key. Note explicitly whether it ever emits a token VALUE or only names/shapes (the repo claims "shapes/counts only — never a token value" — verify that claim).
4. `bootWarm` — find its declaration (likely src/prompt/pool.ts or http.ts). It reportedly can carry a reason containing the text "boot warm THREW". Quote the EXACT lines that build it, and show exactly what value gets carried when the warm-up THROWS — is it `e.message`, `String(e)`, a stack, or a fixed string?

Also note: for `pool.status`, whether it can carry a field whose value is derived from any caught exception anywhere in the pool.

DELIVERABLE (plain text, no files written):
- A flat table: field path | file:line | shape (named-code | number/bool | raw-text | constant) | the exact expression that produces it, quoted.
- Then a short list titled "RAW TEXT CANDIDATES" of every /status field that can carry raw internal text, with file:line and a one-line why.
- Then a short list titled "SAFE" naming the fields that are already named codes or measured numbers.

Every claim must have a file:line you actually read. Do not speculate. If you cannot find something, say "NOT FOUND" rather than guessing.
