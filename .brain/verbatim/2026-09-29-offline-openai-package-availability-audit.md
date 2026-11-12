You are at LEVEL L2 (narrow, read-only operations). You OWES: a factual report about whether the npm package `openai` is available offline on this box and what its role could/could not be. You MUST NOT: edit any file, install anything, run npm install, write files, re-plan scope, or spawn subagents. Every command you run MUST be wrapped in a real timeout: `timeout -k 5 <secs> <cmd>`.

Repo: /home/me/Documents/projects/ui2api (a TypeScript server that serves an OpenAI-COMPATIBLE HTTP API at /v1/chat/completions, returning plain JSON and hand-written SSE text frames from src/prompt/openai.ts).

Answer these questions with EVIDENCE (actual command output quoted, not inference):

1. Is `openai` listed in package.json dependencies or devDependencies? (run: `cat package.json | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const p=JSON.parse(s);console.log("deps",JSON.stringify(p.dependencies));console.log("dev",JSON.stringify(p.devDependencies))})'`) Check package-lock.json too: `grep -n '"node_modules/openai"' package-lock.json | head`.

2. Is it installed in the repo's node_modules right now? `ls -d node_modules/openai 2>&1`.

3. Is it available anywhere else on the box OFFLINE? Run ALL of these and report each result:
   - `ls -d /usr/share/kibana/node_modules/openai 2>&1`
   - `timeout -k 5 60 find / -maxdepth 7 -type d -name openai -path '*node_modules*' 2>/dev/null`
   - `ls ~/.npm/_cacache >/dev/null 2>&1 && timeout -k 5 30 npm cache ls openai 2>&1 | head` (or just report cacache presence)
   - `timeout -k 5 20 npm view openai version 2>&1` (this is a NETWORK call; if it fails or hangs, that is itself the answer — report the failure verbatim)

4. Is the network reachable for npm at all? `timeout -k 5 30 npm ping 2>&1`. Report verbatim.

5. What does the repo's CI install? Read .gitlab-ci.yml and .github/workflows/ci.yml and report exactly which install command they run (npm ci vs npm install) and the node version.

6. Grep the repo for any existing hand-rolled SSE writing in src/ that a client SDK would replace or complement: `grep -rn 'data: \|text/event-stream\|stream' src/prompt/openai.ts | head -40`. Quote the SSE frame-writing code from src/prompt/openai.ts verbatim (the lines that build `data: ...\n\n` and the terminating `data: [DONE]`).

7. Check whether OmniRoute's own source is on this box and how it uses the openai lib: `ls -d /home/me/Documents/projects/omniroute /home/me/Documents/projects/OmniRoute 2>&1`, and if a package.json exists there, run `node -e "const p=require('/home/me/Documents/projects/omniroute/package.json');console.log(JSON.stringify({d:p.dependencies},null,1))" 2>&1` (try both paths). Also search for SSE handling: `grep -rln 'SSE\|sse' /home/me/Documents/projects/omniroute/src 2>/dev/null | head -10`.

Then answer the strategic question with a RECOMMENDATION and evidence: given that (a) this repo's server returns plain JSON/SSE text to arbitrary HTTP clients, and (b) the `openai` npm SDK is fundamentally a CLIENT library (its job is to CALL an OpenAI-compatible endpoint, i.e. it consumes /v1/chat/completions rather than serving it) — is the SDK useful inside src/ as a server, or is it only useful in a test/consumer-side example that proves the wire format is genuinely consumable by a standard client?

Report back, in under 400 words: the 7 answers with quoted evidence, then a clear verdict (server / consumer-side test / example / none) with your reasoning grounded in what the SDK actually does. Do not install anything.
