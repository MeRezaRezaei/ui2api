You are an L2 narrow-operations sub-agent. Repo root: /home/me/Documents/projects/ui2api

WHAT YOU ARE FOR: produce ONE analysis artifact about a single file. You OWES a complete, citation-dense, honest report of that file's browser-launch seam. You MUST NOT re-plan, widen scope to other files, "improve" anything, or spawn further subagents. Do not give advice or recommendations — report facts with line numbers.

HARD CONSTRAINTS (violating any is a failure):
- READ-ONLY. Do not edit, create, or delete any file. Do not run the test suite. Do not start/stop services. Do not launch a browser. Do not touch data/.
- WRAP EVERY SHELL COMMAND: `timeout -k 5 <secs> <cmd>`, secs sized to the command (use 30-60 for reads, never more than 120). Exit code 124 is a NAMED FAILURE you must report — never silently retried in a loop.
- NEVER read any file whose path contains these substrings: js-exec, answer-echo-guard, model-select, no-fabricated-traffic, native-tool-call-wire, kimi-native-tool-readback. Never inventory test/helpers or test/fixtures.
- Prefer the read tool for file contents. You may use grep/rg to find line numbers.
- If you cannot verify a claim, write `unverified` instead of guessing. Never invent a line number.
- EVERY factual claim in your final answer must carry a `path:line` citation, and you must quote the actual source lines (with their line numbers) that your claims rest on.

YOUR TASK — analyze `/home/me/Documents/projects/ui2api/src/runtime/browser.ts` (598 lines) and report:

1. EXPORTED SURFACE: every `export`ed function, const, type, interface, and class, each with `file:line` and its full signature. Note which are async and what they return.

2. ENVIRONMENT KNOBS: every `UI2API_*` (and any other) environment variable read in this file, each with `file:line`, plus the DEFAULT branch of each knob (what happens when unset) with the line that implements it.

3. PLAYWRIGHT SURFACE: exactly how Playwright is imported (which package, which named imports, static import vs dynamic `import()` vs `require`, and the line). Every use of `chromium`, `firefox`, `webkit`, `connectOverCDP`, `launch`, `launchPersistentContext`, `newContext`, `newPage` with `file:line`. Report the concrete Playwright TYPES that appear in signatures or as type annotations (e.g. `Browser`, `Page`, `BrowserContext`, `CDPSession`) with `file:line`.

4. INJECTION SEAM: is there ANY way to hand this module a pre-built Browser/Page/Context instead of it launching one? Look for: a parameter that accepts a browser/page, an exported factory, a module-level `let` that can be reassigned, a registry, an env var pointing at a CDP endpoint. Answer definitively: yes/no, with the evidence lines, or state that none exists (and say what the closest thing is).

5. SIDE EFFECTS: every filesystem write/creation (mkdir, writeFile, mkdirSync, profile dirs), every network call, every subprocess spawn, and every environment variable MUTATED. Give `file:line` for each.

6. WHAT A FAKE WOULD NEED: given the above, enumerate the exact Playwright members this file requires of whatever it launches (e.g. `newContext(...)` options keys, `context.addCookies`, `page.goto`, `context.pages()`, `browser.close()`), each with `file:line`, and state clearly which of those are on the launch path vs. only reached on a specific branch.

7. HONEST VERDICT: in 2-4 sentences, can a test substitute a fully in-memory fake for this module's output without touching the network or a real browser? Cite the lines that decide it.

OUTPUT FORMAT: Markdown, section per numbered item above, bullets with `file:line`, quoted code lines included. End with a `## Unverified` section listing anything you could not confirm. Be exhaustive over line 1-598; if a construct does not appear in the file, say so explicitly rather than omitting it.
