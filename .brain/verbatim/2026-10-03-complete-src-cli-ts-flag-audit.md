You are child level **L2**. You own ONE artifact: the COMPLETE flag audit of `/home/me/Documents/projects/ui2api/src/cli.ts` — as a REPORT, plus fixes only for defects you prove.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`src/cli.ts` flag audit), start time, and that first action's timestamp.

## Why you exist — a predecessor died holding exactly this deliverable
A previous agent audited this file, found and fixed TWO silent no-op flags, and then **terminated before reporting its audit table**. The fixes are committed (`src/cli.ts`, `test/cli-silent-flag-refusal.test.ts`, 15 tests). **The table — every flag, classified — was never delivered. That is the gap.**

Already known and ALREADY FIXED (verify, do not redo):
- `generate --acp` — was parsed, read nowhere, exited 0. Now refused by name.
- `generate --skill` — same shape. Now refused by name.
- `vault tighten --dry-run` — was parsed, read nowhere, so `--apply --dry-run` silently APPLIED to files holding real cookies. Now refuses; default stays dry-run.

## The defect class, stated once
> A flag that is ACCEPTED, IGNORED, and exits 0. A rejected flag tells the operator they
> were wrong; a silently accepted one tells them **IT WORKED**, and the failure surfaces
> elsewhere, much later.

## Your deliverable — THE TABLE
Enumerate **every** flag `parseFlags` accepts (long forms, short forms, aliases). For each, classify:

- **LIVE** — read and acted on;
- **CONTEXT-SENSITIVE** — read only by some subcommands. Record exactly which ones; an unscoped flag is how the "silent" illusion starts;
- **DEAD** — declared, never read (**the defect**);
- **AMBIGUOUS** — you cannot prove it either way. **Report it; never guess.**

For each flag, cite the dispatch evidence that justifies the classification.

**THE METHOD MATTERS MORE THAN THE ANSWER.** A previous near-miss was reporting a flag dead on a grep miss: a flag read indirectly (passed to a helper, spread into an options object, forwarded to a module, read via a destructuring alias) is LIVE. Establish how a flag reaches a handler before concluding anything. Where a grep and your reading disagree, trust the reading and say why.

Also catch the **inverse hazard**: a flag read by a handler that no dispatch path can ever reach — dead in the other direction.

## Fixes — only for what you prove
For each DEAD flag: prefer making it **fail loudly** with a named message pointing at the real path, as `--acp`/`--skill`/`--dry-run` now do. Exception: if wiring it up is trivially correct and unambiguously intended with no risk, implement it — and say which you chose and why. If a flag's intended semantics are genuinely ambiguous, refuse with a named error naming the alternative and **report the ambiguity**; do not invent semantics.

## Rules
- Fix ONLY `src/cli.ts` (and a handler module only if strictly required for a flag you prove dead). Do NOT edit `docs/**`, `test/**`, `skills/**`, `AGENTS.md`, `package.json`, or `scripts/**`.
- **Do NOT change any behavior that currently works.** You are removing false success, not redesigning the CLI. If a live flag's behavior would change under your edit, that is a bug in your edit.
- If your audit finds **no further dead flags**, that is a legitimate and valuable result — report the full table as the deliverable rather than inventing work.
- Do NOT `git add`, commit, or push.
- Assert nothing; this round's artifact is the audit. Every command carries `timeout -k 5 <secs>`; CLI invocations get a real bound.

## Verify before reporting
1. Show your method: how you enumerated the flags, and the dispatch trace for at least three (one LIVE, one DEAD or CONTEXT-SENSITIVE, and one you initially suspected dead but proved live — the last is the most instructive).
2. For every change: before/after plus a **real invocation** showing the new behavior (exit code + message).
3. Prove you broke nothing: `timeout -k 5 200 npx tsx --test test/cli-silent-flag-refusal.test.ts` · `test/cli-argv.test.ts` · `test/cli-claims.test.ts` · `test/cli-command-coverage.test.ts` · `test/vault-tighten-pass.test.ts` — all pass with real counts.
4. `timeout -k 5 200 npx tsc --noEmit` and `-p tsconfig.test.json` — clean.
5. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` — OK.
6. `timeout -k 5 30 git diff --stat` — blast radius exactly as intended.

## Return
Terse and structured. **Lead with the full table** — that is the deliverable:
| flag | class | dispatch evidence |
Then: what you changed (with real invocation output), what you deliberately left alone and why, every AMBIGUOUS flag with the precise ambiguity, and each verification output. If you run short, deliver the table before anything else — an incomplete table with an honest boundary beats a finished narrative. Do not end mid-sentence.
