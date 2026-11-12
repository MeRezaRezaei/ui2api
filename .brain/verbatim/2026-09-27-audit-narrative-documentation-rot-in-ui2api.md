Repo /home/me/Documents/projects/ui2api. READ-ONLY task: you must NOT edit, create, or delete any file. Do NOT run git commands that write. Do NOT run the full test suite. Do NOT run deploy.sh or restart services.

GOAL: find NARRATIVE documentation rot in prose/claims docs.

YOUR SLICE — verify these claim classes, one at a time, against the code:
A. `.brain/PRODUCTION_READINESS.md` — it has criterion "evidence" cells. For each claim that is a countable or command claim, verify it: (i) numbers (package counts, test totals, model counts) against the real current derivable source; (ii) commands against the real CLI dispatch table in src/cli.ts (the `case "..."` switch ~line 1537-1640); (iii) referenced test files/paths that no longer exist.
B. `docs/STEALTH.md` and `docs/VISION.md` — every command they show must be dispatched by the CLI; every path they name must exist; every site count / profile count must match the real count derived from `src/profile/profile.ts` BUILTIN_PROFILES and `src/prompt/registry.ts` defaultChatProfiles().
C. `README.md` — every install/serve command must be a real dispatched CLI command; every path/port/URL must exist or be real; every site list must match a derived count.
D. `docs/DEPLOY.md` — verify the two deploy-table rows against `scripts/ops/units/*.service` (the `User=` lines) and the claim `/registry` package count 33 and `/v1/models` count 22 against the real derived counts (count `capabilities/*/manifest.json` dirs on disk for packages; `npx tsx -e 'import {defaultChatProfiles} from "./src/prompt/registry.ts"; console.log(defaultChatProfiles().length)'` for models). Report EXACT real numbers.
E. `docs/DEPLOY.md` also claims `deploy.sh` takes specific flags — read scripts/ops/deploy.sh and confirm the flag list matches exactly.

METHOD: derive every number by running a command; never trust prose. Existing gates test/registry-doc-truth.test.ts, test/doc-numbers-truth.test.ts, test/doc-unverifiable-counts.test.ts, test/generated-doc-truth.test.ts already cover some of this — READ THEM FIRST (one read each) and do not duplicate their assertions; focus on what they miss.

RULES: every finding proven by a command you ran + its real output. If unprovable, say "unverified" and drop it. Quote file:line.

RETURN: compact list of CONFIRMED rot instances (file:line, stale text, why wrong, correct replacement derived from code), worst first. Then explicitly: which docs you checked and found CORRECT. Real counts only. ~25 tool calls max.
