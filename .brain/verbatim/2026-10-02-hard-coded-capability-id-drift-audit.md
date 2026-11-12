READ-ONLY audit of /home/me/Documents/projects/ui2api. You own ONE narrow slice: hard-coded capability/site-id lists in src/ and test/, and drift between them and the manifests.

HARD RULES: READ-ONLY. No edits, no writes, no commits, no new files. Do NOT read anything under .brain/**. Do NOT run tests or builds. Do NOT touch or even read src/prompt/consumer-surface.ts, src/runtime/error-redaction.ts, src/runtime/verification-class.ts, src/runtime/capability-probe.ts (other agents own those files). EVERY shell command must be wrapped as `timeout -k 5 <secs> <cmd>` with a realistic <secs>; exit code 124 is a NAMED FAILURE you must report, never silently retried.

ESTABLISHED FACTS (do not re-derive, build on them):
- capabilities/ holds 34 directories; 33 have a manifest.json. capabilities/hunyuan-yuanbao/ has NO manifest.json.
- Reading m.id from each manifest yields these 33 (ordered by directory name): adapta, araprat, blackbox, chatglm, chatgpt, claude, chatgpt-web-codex (dir codex), conol, copilot, copilot-m365-web (dir copilot-m365), deepseek, <UNDEFINED — capabilities/doubao/manifest.json has NO "id" key; its keys are name,version,status,url,provider,displayName,capabilities,transport,auth,backend>, duckduckgo, gemini, gmail, google-ai-search, grok, huggingchat, hunyuan, inner-ai, kimi, <UNDEFINED — capabilities/manus/manifest.json has NO "id" key; it uses "site" instead; keys are site,siteName,url,version,analysisMethod,siteVersion,date,transport,auth,capabilities,antiBot,note>, notion, perplexity, poe, t3chat, tencent-aistudio, tinycms, v0, venice, xiaomimimo, youtube, zenmux.
- test/capability-dispatch.test.ts holds a RUNNERS map hard-enforced in sync with the manifests.

YOUR TASKS:
1. Produce the COMPLETE VERBATIM ORDERED key list of the RUNNERS map in test/capability-dispatch.test.ts WITH LINE NUMBERS. Use: timeout -k 5 60 rg -n 'RUNNERS' test src  and read the file region.
2. Find EVERY OTHER hard-coded capability-id array / set / union / literal in src/ and test/ (excluding the files listed above as off-limits). Start with: timeout -k 5 60 rg -n --no-heading -e 'ReadonlyArray<string>|new Set\(\[|CAPABILIT|capabilityIds|SITE_IDS|SITES\s*=|REGISTRY_PACKAGES' src test
   Also grep for literal id strings themselves, e.g. timeout -k 5 60 rg -n --no-heading -e '"duckduckgo"|"tencent-aistudio"|"xiaomimimo"' src test  to catch ad-hoc literals.
3. For EACH hard-coded list found, decide whether it is DERIVED from the manifests (an import, a readdirSync, a glob) or an INDEPENDENT hand-maintained copy. You MUST quote the exact proving line (with file:line). A line that enumerates ids as string literals with no derivation call = independent. A line that calls something like loadPackages()/readdirSync()/manifestFor() = derived.
4. For every INDEPENDENT copy, name the concrete single-owner edit that makes the OTHER side silently wrong. Example classes: a new capability installs but never dispatches; a dispatch route points at a package that does not exist; a chat-surface list drops or gains a site. Give file:line for BOTH sides of every such pair.
5. Check whether hunyuan-yuanbao (no manifest) is correctly ABSENT from every manifest-derived list. Then determine whether its absence is DELIBERATE AND DOCUMENTED — grep capabilities/README.md and AGENTS.md for hunyuan-yuanbao and quote the doc line verbatim with file:line — or an UNNOTICED HOLE. State which, with evidence.
6. Also report the doubao and manus manifest schema drift: since they lack an "id" key, what id does the RUNTIME actually serve for them? Read the loader (search for where manifest.json is parsed, likely src/hub/ or src/registry/) and quote the fallback line. Say whether doubao/manus are dispatched in RUNNERS and under what key.

CONSTRAINTS: Report ONLY what you actually read. If you did not verify something, say "unverified" explicitly. Never present inference as observation.

OUTPUT: a compact plain-text report with these headings, no preamble:
## RUNNERS keys (verbatim + line numbers)
## other hard-coded lists (file:line, quoted, derived-or-independent)
## independent-owner drift pairs (both sides file:line + concrete failure)
## hunyuan-yuanbao
## doubao/manus schema drift
## verdict (one line: CANDIDATES: <n> + strongest candidate in a few words)
