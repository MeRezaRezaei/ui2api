You are child level **L2**. You own ONE new artifact: a test file covering two CLI refusal functions in `/home/me/Documents/projects/ui2api/src/cli.ts` that currently have NO tests.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`test/cli-silent-flag-refusal.test.ts`), start time, and that first action's timestamp.

## Why this file must exist
A previous agent found two **silent no-op CLI flags** — flags that are parsed and accepted, never read, and exit 0 — and added two exported pure refusals. **That agent then died before writing any test.** The refusals are verified by hand but nothing prevents a future refactor from quietly reverting them, which would restore a false success: a flag that is silently accepted tells the user **it worked**.

The two functions to cover, both exported from `src/cli.ts`:

1. **`generateTargetRefusal(flags: Pick<Flags,"acp"|"skill">): string`** — returns `""` when neither flag is set, otherwise a message naming the offending flag(s), stating the command emits the MCP server only, and naming the REAL path. The `--acp` branch must name `ui2api hub publish <host>` then `ui2api hub run <host> --acp`. The `--skill` branch must say `--skill` has no CLI surface at all.

2. **`vaultTightenModeArg(flags: Pick<Flags,"apply"|"dryRun">): "apply"|"dry-run"`** — returns `"apply"` when `--apply`, `"dry-run"` when `--dry-run`, `"dry-run"` when **neither** (the default is a dry run and MUST NOT change), and **THROWS** when both are passed.

## Why the second one is the serious one — read this before writing anything
Before the fix, `--dry-run` was parsed at `cli.ts:161` and **read nowhere**; the handler computed `apply` from `flags.apply === true` alone and called `tightenVaultModes(root, { dryRun: !apply })`. So an operator asking for BOTH `--apply --dry-run` — the confused sentence a credential-permission tool gets — **silently APPLIED**. `vault tighten` changes `0600`/`0700` on files holding **real cookies and Bearer tokens**. A silent apply there is a security event, not a papercut. That the refusal now exists must itself be pinned by a test.

## What the tests must prove (not merely execute)
For **each** function, write assertions inside real top-level `test(...)` calls — never a bare `describe` body; `test/assertions-are-counted.test.ts` enforces that and this repo was bitten by it before.

- Every branch of both functions, including the empty/no-flag case and the both-flags case.
- **The messages are actionable**: assert the `generateTargetRefusal` text actually names the real ACP path (`hub run` and `hub publish`) and that the `vaultTightenModeArg` throw names BOTH flags. A refusal that does not tell the user what to do instead is a refusal that gets worked around.
- **Non-vacuity / mutation proof, in the test file itself**, in the style of the MUTATION tests in `test/skills-truth.test.ts`: prove each assertion BITES. At minimum demonstrate that (a) if the vault refusal stopped throwing on the contradictory pair, a test fails; (b) if `generateTargetRefusal` returned `""` for a set flag, a test fails; (c) if the default mode flipped from `"dry-run"` to `"apply"`, a test fails. (c) is the one that would silently re-introduce a security regression — make it unmissable.
- A comment explaining WHY these refusals exist (the silent-no-op defect class), so the next maintainer does not "simplify" them away as unnecessary validation.

## Rules
- Fix ONLY `src/cli.ts` **if a genuine bug is found** (report before changing) and create the new test file. Do NOT edit any existing test, `docs/**`, `skills/**`, `AGENTS.md`, `package.json`, `src/**` other files, or `scripts/**`.
- `package.json`'s `test:unit` **ENUMERATES** files rather than globbing — you almost certainly must add your file there. Do that, and **say so explicitly in your report**, because `README.md`/doc gates pin some figures and a sibling gate checks that a file named in `test:unit` is not untracked (it reads the git index). Run the relevant doc gates afterward.
- Do NOT `git add`, commit, or push — EXCEPT you may `git add` **only your own new test file** if a gate requires it to be tracked; if you do, report that you did.
- Import the functions from `../src/cli.js` following the existing convention in sibling tests (check how `test/cli-argv.test.ts` or similar do it).
- Every command carries `timeout -k 5 <secs>`. Scratch under `/tmp/codeg-acp/` only.

## Verify before reporting
1. `timeout -k 5 200 npx tsx --test test/cli-silent-flag-refusal.test.ts` — all pass; report the count.
2. Your mutation proof, with the real failure output for each of (a), (b), (c).
3. `timeout -k 5 200 npx tsx --test test/assertions-are-counted.test.ts` · `test/gate-wiring.test.ts` · `test/doc-numbers-truth.test.ts` · `test/skills-truth.test.ts` — all pass; report real counts.
4. `timeout -k 5 200 npx tsc --noEmit` and `timeout -k 5 200 npx tsc --noEmit -p tsconfig.test.json` — clean.
5. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` and `npm run check:verbatim:goals 2>&1 | tail -1` — OK.
6. Confirm the CLI itself is unchanged in behavior: `timeout -k 5 60 npx tsx src/cli.ts vault tighten --apply --dry-run --root /tmp/codeg-acp/vtest` refuses with exit 1, and `timeout -k 5 60 npx tsx src/cli.ts generate x --acp` refuses with exit 1.

## Return
Terse: the file, its test count, the branch table you covered, the mutation proof with real failure output for (a)/(b)/(c), whether you touched `package.json` or `git add`ed, and each verification output.
