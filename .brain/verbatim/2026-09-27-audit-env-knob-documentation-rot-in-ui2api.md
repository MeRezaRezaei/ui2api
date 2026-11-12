Repo /home/me/Documents/projects/ui2api. READ-ONLY task: you must NOT edit, create, or delete any file. Do NOT run git commands that write. Do NOT run the full test suite.

GOAL: find NARRATIVE documentation rot in the env-knob documentation.

CONTEXT: AGENTS.md contains a markdown table of ~62 `UI2API_*` environment knobs with columns `| knob | purpose | default | read at |`, where the "read at" cell cites `path:line` in src/**. There is an existing gate test/ci-contract-knob-cites.test.ts and test/env-knob-truth.test.ts — READ BOTH FIRST and do not duplicate their checks.

YOUR SLICE (do exactly this, nothing more):
1. Parse the knob table out of AGENTS.md programmatically (npx tsx -e or a node script in /tmp, never inside the repo tree).
2. For EACH row, verify the cited FILE actually exists AND actually contains that literal knob string. Report every row whose cited file does not exist or does not contain the literal.
3. Separately, derive the true set of `UI2API_[A-Z_]+` literals read in src/** and scripts/** (grep -rhoE 'UI2API_[A-Z0-9_]+' src scripts | sort -u). Compare against the knob names in the AGENTS.md table. Report: (a) knobs the table lists that NOTHING in src/ or scripts/ reads; (b) literals read in code that have NO row in the table.
4. Read docs/DEPLOY.md and list every `UI2API_*` knob it names, and check each is read in the code and documented in AGENTS.md. Also read scripts/ops/units/*.service and report any knob set in a unit that no doc mentions.

RULES: every finding must be proven by a command you actually ran and its real output. If you cannot prove it, say "unverified" and drop it. Quote file:line for each.

RETURN: a compact list of CONFIRMED rot instances, each: file:line, the exact stale text, why it is wrong, and the correct value derived from the code. Then a list of what you checked and found CORRECT. Include the real counts (# rows checked, # literals found). Do not pad. ~25 tool calls max.
