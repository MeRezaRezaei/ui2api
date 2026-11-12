READ-ONLY research. Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test, npm). You are LEVEL L2: do exactly this one narrow thing. Do NOT edit ANY file. Do NOT run a browser. Do NOT touch data/sessions/**. Do NOT ask questions. Do NOT widen scope.

GOAL: answer THREE precise questions about the NAMED-CODE VOCABULARY this repo already publishes, so a change elsewhere can REUSE those words instead of inventing a parallel set. Every claim needs a file:line you actually read.

QUESTION 1 — `HttpClientError`. It reportedly lives in `src/prompt/http.ts` and carries a NAMED `code` beside its message. Find its declaration. Enumerate EVERY code value the class is ever constructed with across the WHOLE repo (grep for `new HttpClientError` and for the code union/type). I want the complete existing code vocabulary, spelled exactly as it is spelled today (e.g. is it snake_case like `site_not_dispatched`, kebab-case, or camelCase?). Also find how a client is expected to READ that code (is it duplicated in a sibling field like `reason_code`? that pattern appeared in a 404 body — confirm and show it).

QUESTION 2 — the daemon's "refusal bodies are code-first" convention. Find 3-4 real examples in src/prompt/http.ts of a refusal/error response body that carries a machine-readable code (e.g. `error: { code, message }`, `reason_code`, `doneReason`, `loginGated`). Quote each body verbatim with file:line. I want to know the SHAPE CONVENTION: what are the key names (`code`? `reason_code`? `reason`? `doneReason`?) and are they consistent, or is this actually 3 different conventions? Be honest if it is inconsistent — that matters to my decision.

QUESTION 3 — the vault/account reason vocabulary. `src/runtime/session-store.ts` has a function that lists vault accounts with a `reason` field (called something like `listAccounts`, returning rows with `host`, `slug`, `reason`, `usable`). Find it. Enumerate EVERY possible value of that `reason` string, with file:line for each. Critically: are those values NAMED CODES (like `snapshot-unreadable`, `shape-invalid`, `anonymous`) or are any of them free prose that embeds an OS message / a path / a thrown value? Quote each construction site. This is the single most important question — I need to know whether `/health`'s `unusableReasons[].reason` is already sanitised or is a raw-text leak vector.

DELIVERABLE (plain text, no files written):
- Q1: the full code vocabulary + the naming convention (snake/kebab/camel) + file:line.
- Q2: the shape convention, verbatim examples, and an honest verdict on whether it is ONE convention or several.
- Q3: the complete `reason` value list with file:line, plus a one-line verdict per value: NAMED or RAW.
- A final section "EXISTING WORDS TO REUSE" listing the exact code strings a new change should reuse rather than reinvent.

Be exhaustive and precise. If something is NOT FOUND say NOT FOUND, do not guess.
