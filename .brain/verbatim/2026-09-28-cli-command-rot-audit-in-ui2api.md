You are an L2 read-only auditor in /home/me/Documents/projects/ui2api. Do NOT edit any file. Do NOT run git add/commit. Do NOT run the full test suite. Wrap every shell command in `timeout -k 5 <secs>`.

TASK: produce a VERIFIED inventory of **CLI command / subcommand rot** in this repo's documentation.

GROUND TRUTH: src/cli.ts is the dispatcher. Its real command surface is the `switch (cmd)` block's `case "<cmd>":` labels, plus subcommand literals inside each case body (`arg === "<sub>"` comparisons and `"a" | "b"` unions). Derive it yourself:
  npx tsx -e 'const s=require("fs").readFileSync("src/cli.ts","utf8");const b=s.slice(s.indexOf("switch (cmd)"));console.log([...b.matchAll(/case[ \t]+"([a-z][a-z0-9-]*)"[ \t]*:/g)].map(m=>m[1]).join(" "))'
Also read package.json `bin` to learn the installed command name.

DOC SURFACE to audit — exactly these three classes, nothing else:
1. docs/DEPLOY.md
2. README.md
3. scripts/ops/*.sh  — the usage strings in their `#` comment headers (e.g. "# usage: ui2api chrome status", "sudo ./scripts/ops/deploy.sh --no-restart")

METHOD (do it structurally, not with loose prose greps):
- Read the COMMAND-SHAPED parts only: fenced code blocks and inline backtick spans, each kept SEPARATE (never joined into one blob — joining fabricates adjacency and is how "ui2api drives the Chrome" became a command called `drives`).
- In a shell script, the usage strings live in `#` comment lines; strip the leading `#` and read those lines.
- A token is a documented command only when it sits where a command word can sit: after env assignments, an optional `sudo -u <user> -H`, an optional `npx`, and then the command word (`ui2api`, or `tsx src/cli.ts`).
- Then compare the documented set against the derived dispatched set. Report every documented command/subcommand the CLI does NOT dispatch.

RULES
- Every finding VERIFIED against src/cli.ts. Give `file:line`, the exact stale text, and the proof (the dispatcher's real command list).
- If you cannot prove it stale, label it `unverified`.
- Rank worst-first by how badly it misleads: a command an operator runs during a deploy/incident outranks a command in a passing example.
- Give the CORRECTED replacement for each, derived from src/cli.ts.
- Report which docs you checked and found CORRECT.

RETURN: compact markdown. Section 1: ranked defects. Section 2: verified-correct. Section 3: unverified. Section 4: real counts (documents scanned, documented commands found, dispatched commands found). No preamble.
