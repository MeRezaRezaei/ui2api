You are child level **L2**. Read-only research. Repo: /home/me/Documents/projects/ui2api. You write NO files. Do not edit anything. Every command uses `timeout -k 5 N`.

TASK: Extract EXACT ground-truth facts about the ChatDriver from the code. Quote code, give file:line citations. Do not guess.

A) `src/prompt/driver.ts`:
1. The fresh-answer / stale-echo guard: find `awaitAnswer`. Report exactly how it snapshots a pre-ask baseline of the answer region and how it judges only NEW text. Quote the key lines with line numbers. What field/option controls it?
2. Model selection verification: find where a model is selected and how it VERIFIES the selection took (exact-row click, selected-state check). Quote the lines + line numbers. What happens on a FAILED selection — is there a silent-wrong-model path, or does it refuse?
3. `newChat`: what does it do and how is the reset VERIFIED after the click (answer region emptied or composer cleared)? Line numbers.
4. How restriction walls are surfaced: `readRestrictions()`, `matchRestrictionMarkers`, `doneReason:"restricted"`. Exact field names + line numbers.
5. The `doneReason` / `ok` field names the driver returns, verbatim.

B) `src/prompt/registry.ts`:
1. `defaultChatProfiles()` — what exactly is the gate that decides which packages are "driveable" chat? Quote the predicate/function name + line numbers.
2. Why is `chat.model` ABSENT from `/registry` for capability-only / url-less / dormant / dead-end packages? Name the function that does this exclusion and give line numbers.
3. The `chat` object shape on a registry package (exact field names).

C) `src/profile/profile.ts`:
1. `BUILTIN_PROFILES` — list the EXACT keys (site ids) as an array literal.
2. The `--profile FILE` override mechanism: the function name, what it validates, and the fact that a `file.id` mismatching the requested site fails loudly. Line numbers.
3. `UI2API_AI_SITE` — what it accepts (a builtin site id OR a *.json profile path). Line numbers.

D) `src/prompt/pool.ts`:
1. `UI2API_DEFAULT_MIN_INTERVAL_MS` — the exact default value and the exact code that applies it (line numbers).
2. `UI2API_SITE_MIN_INTERVAL_MS` — the JSON shape it accepts, and the fallback behaviour for an unlisted site and for a malformed object (line numbers).
3. Other pool knobs with their defaults: `UI2API_POOL_MIN`, `UI2API_POOL_MAX`, `UI2API_POOL_MAX_WAITERS`, `UI2API_POOL_WAITER_TIMEOUT_MS`, `UI2API_REAPER_INTERVAL_MS`.

Return a compact structured report with verbatim quotes and `path/file.ts:LINE` citations for every claim. Precision over prose.
