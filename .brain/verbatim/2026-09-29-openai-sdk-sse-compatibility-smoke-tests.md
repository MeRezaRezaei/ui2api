Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn subagents (depth <= 5). Do NOT commit, do NOT run `git add`, do not restart services, do NOT run `deploy.sh`, do not write to `data/`.

## FILE OWNERSHIP
You own ONLY new files: a test under `test/` and a runnable example/smoke script. Do NOT modify `src/**`, any existing test, `package.json`, or CI config. Report what you want wired.

## THE OPERATOR'S GOAL, verbatim
*"lets make it real we can have a real open ai compatible that hosts real ai requests behind the snece this is just a matter of wireing and also open sse the lib that omni route uses for this job seems to make the wrok more smooth"*

**"the lib that OmniRoute uses" is the key unknown — FIND IT, do not guess.** Search the box for how OmniRoute (and similar) consume an OpenAI-compatible SSE endpoint. Look for an installed `openai` SDK, an `openai` npm package anywhere on disk, any SSE helper library, and any OmniRoute source/config on this machine. Report exactly what you find with paths, and what a consumer would actually `import`.

## YOUR TASK
1. **Find the library, with evidence.** `find / -maxdepth 7 -name 'openai' -type d -path '*node_modules*'`, check `~/.npm-global/lib/node_modules/*` (including `@oomol-lab`, `@getpaseo`, `hermes-agent`, `agoragentic-mcp`), and anything OmniRoute-shaped. State the package name, version, and whether it is available OFFLINE. If nothing OmniRoute-specific exists, say so plainly — a fabricated answer here would send the whole wiring effort down the wrong path.
2. **Prove the surface works with the REAL library**, if one is available offline. Write a runnable smoke script that uses it as a CLIENT against `http://127.0.0.1:9797`:
   - `client.models.list()` — proves discovery;
   - `client.chat.completions.create({model, messages})` — non-streaming;
   - the same with `stream: true` — prove SSE works **through a real SDK**, not just through curl. A curl SSE test does not prove SDK compatibility, and SDKs are strict about chunk framing and `[DONE]`.
   - tool calling, if the library supports it: send a real `tools` array and report EXACTLY what comes back, including the case where the model ignores it and no `tool_calls` is returned. **An absent `tool_calls` must be reported honestly, not smoothed over.**
   This is the highest-value part of your task: it is the difference between "our curl test passes" and "a real client library works".
3. **Write the automated test** that makes this class of work regression-proof. It must:
   - be hermetic by default (no network, no browser) so it runs on CI;
   - assert the CONTRACT, not a snapshot: `/v1/models` ids all accepted by completions (bidirectional, no hardcoded direction); every response is JSON with an answer or a NAMED failure; SSE emits well-formed `chat.completion.chunk` frames terminated by `data: [DONE]`; an empty model list FAILS rather than passing vacuously.
   - include the specific traps already measured: the fullwidth-paren case is not relevant here, but DO assert that `streamingMode:"replay"` is advertised (so a consumer is never misled about incrementality) and that `tools` is one of the allowed values.
   - anti-vacuity: prove the gate fails when the model list is empty AND when the SSE terminator is missing.
4. **Write the SDK-based smoke as a runnable script** the operator can execute, with a clear PASS/FAIL line per check and a non-zero exit on any failure. It must be safe to run against the live service and must not fabricate results.

## RULES
- Do not install anything from the network. Use only what is already on disk.
- Bound every request with a real timeout.
- Do not run the full suite. No browser of your own.
- Every claim from a command you ran; "NOT AVAILABLE" is a valid and useful answer.

## REPORT BACK
- Lead with: the library, or an honest "there isn't one on this box".
- The smoke script's real PASS/FAIL output for every check, including the tool-calling case.
- Whether a real SDK parses our SSE correctly (this is the answer that matters).
- Your gate: `tests`/`pass`/`fail` + both mutation reds.
- What you could not verify, and why.
