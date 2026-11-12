READ-ONLY audit. Repo: /home/me/Documents/projects/ui2api. Do NOT edit, create, or delete any file. Do NOT run git commands that mutate state. Do NOT start/stop any daemon or browser. Do NOT touch data/ or the session vault. Every shell command must be bounded with `timeout -k 5 <secs> <cmd>`.

You are auditing consumer-facing error responses in the ui2api promptd HTTP daemon for an "abstraction leak" goal (GOAL 161). An abstraction leak is a case where an internal implementation detail (browser internals, cookie/token names, filesystem/vault paths, DOM selectors, internal class names, stack-ish internals) escapes to a consumer-facing HTTP response body.

SCOPE — only these areas:
1. `GET /capabilities?site=<site>&account=<acct>` — find the handler in src/prompt/http.ts (the `/capabilities` route dispatch is around line ~1085, a helper `resolveCapabilityAccount` is referenced near it) plus the vault/account helpers it calls in src/runtime/session-store.ts (e.g. `resolveStoredAccount`, `listAccounts`, `slugifyIdentity`, `accountSnapshotPath`) and src/runtime/capability-probe.ts.
2. `POST /capability/<site>` — the dispatch is around line ~1304 in src/prompt/http.ts. The known string construction `"unknown capability "` is around line ~955.

For EACH refusal/error path you find, report:
- the exact emitted response text or error `message` template, quoted verbatim from the source, with file path and line number;
- whether that text can contain: a snapshot/vault filesystem path, a cookie or token name, a DOM/Playwright selector, an internal class or module name, a raw Node/Playwright exception string, or a stack trace fragment;
- the exact HTTP status code and JSON/error shape it produces;
- a severity ranking: WORST = highest blast radius (a leak that any consumer of `/capabilities` or `/capability` can trigger with no special auth), then likelihood, then cheapness to fix.

Pay special attention to:
- error messages that interpolate an exception object, `err.message`, or a path;
- account-resolution failures: does the "no stored account" refusal leak the host filesystem layout or the list of stored identities in a way that is worse than needed;
- unknown-capability refusals: does it list raw internal capability ids that include internals;
- whether any of these refusals include a browser-backend name (playwright, chromium, CDP, Xvfb, wigolo, chrome), a cookie name, or a selector.

METHOD: read the source files. Use grep/ripgrep to find every `throw new Error(` / `reply(...)` / `json(...)` / `{ ok: false, reason` / `error:` in the scoped handlers and the functions they call, and trace one level down into the helper to see the exact string. Prefer quoting the real source line over paraphrasing.

RETURN (plain text, no files written):
A numbered list of every refusal/error path you found in the two scoped surfaces, each with: quote, file:line, status, leak classification (which internal detail class it can expose), and severity rank. Then a short "WORST LEAK" section naming the single worst one with the exact quote. Be exhaustive but precise — do not invent strings that are not in the source.
