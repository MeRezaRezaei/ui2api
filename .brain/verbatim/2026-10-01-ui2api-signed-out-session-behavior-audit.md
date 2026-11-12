You are an L3 research lane in /home/me/Documents/projects/ui2api. ONE job: read-only research. DO NOT EDIT ANY FILE. Report findings as text.

QUESTION: What does this product ALREADY do when a site's stored session is signed out? I need exact, quotable facts with `file:line` citations so I can write a runbook that matches reality.

Find and report, with file:line and the literal message strings:

1. WHERE the "This site requires sign-in" / "no answer appeared on <site> within <N>ms" message is CONSTRUCTED. Likely in `src/prompt/error-redaction.ts` and/or the driver. Show the exact template(s) and which sites get which variant (some rows say "sign in once via `ui2api analyse <url> --login`", some say "HEADED session REQUIRED - cookie auth: ..."). Is this a per-site PROFILE field (e.g. something like `signInHint`, `loginHint`, `requiresSignIn`, `sessionHint` in `src/profile/profile.ts` or the packaged `capabilities/<id>/profile.json`)? Name the field and where it's read.

2. The exact CLI command surface for re-capture. In `src/cli.ts` find `analyse`, `profile capture`, `profile ingest`, `profile add-all`, `profile import`, `profile scan`. For each: its usage/args, and what it writes. Confirm the exact spelling/flags used in the error messages (e.g. is it `ui2api analyse <url> --login` or `npx tsx src/cli.ts analyse <url> --login`?).

3. SESSION STORAGE: where does a captured session land on disk per host/account? The vault layout (look at `src/runtime/session-store.ts`). What is the exact directory shape and what file names? Report the path TEMPLATE only — never print cookie values, tokens, or session JSON contents.

4. The "anonymous" verdict: find the code that reports an account as `anonymous (no cookies and no localStorage ...)`. Which file/line produces that string, and which endpoint surfaces it (`GET /health` vault accounting?). Also find `snapshotHasAuth` in `src/runtime/session-store.ts` and the named verdict it writes.

5. Any EXISTING documentation that already tells an operator how to log in. Check `docs/UNLOCK.md`, `docs/ONBOARDING.md`, `docs/TROUBLESHOOTING.md`, `README.md`. Quote the relevant sections verbatim (short) so I can match tone/format and avoid duplicating or contradicting them.

CONSTRAINTS:
- NEVER print secret material: no cookie values, no tokens, no Authorization header values, no session JSON contents. Hosts/paths/site-ids/mode names/lengths only.
- Every command bounded `timeout -k 5 <secs>`. Use grep/read tools where possible.
- Read-only. Do NOT edit, write, or create any file. Do NOT run git commands that mutate.

DELIVER: numbered findings matching 1-5, each with `file:line` citations and literal quoted strings. Be precise; if something does not exist, say "NOT FOUND" explicitly rather than guessing.
