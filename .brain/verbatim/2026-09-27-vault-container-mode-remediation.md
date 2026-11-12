Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Two other agents work in this tree concurrently.

## FILE OWNERSHIP
You own `src/runtime/session-store.ts` and you may create `test/vault-container-tighten.test.ts`.
Do NOT touch any other `src/**` file (including `src/cli.ts` — if a CLI surface is needed, REPORT it instead), any other `test/**` file, any `.brain/` file, `docs/**`, `AGENTS.md`, `README.md`, `package.json`, or CI config. Another agent owns `test/vault-permission-census.test.ts`; do not edit it.

## THE MEASURED STATE (re-verify it yourself; do not trust me blindly)

The vault is real login state for a real account, so modes matter. After a re-capture the operator ran, `stat` shows:

```
data/sessions                    mode=755   mtime just now   <- legacy CONTAINER, still loose
data/sessions/gemini.google.com  mode=700   mtime 2026-09-22 <- credential dir, SEALED
data/sessions/youtube.com        mode=700   mtime 2026-09-16 <- credential dir, SEALED
```

Established already, so you need not re-derive it: the file seam is sound. `src/runtime/session-store.ts:57-58` pins `VAULT_DIR_MODE = 0o700` / `VAULT_FILE_MODE = 0o600`; `writeVaultFile` passes `mode` at `:74` and re-chmods at `:76` (load-bearing, because `writeFileSync`'s `mode` only applies at creation, so rewriting a legacy 0644 file would otherwise keep its bits); all five credential writers route through it. `test/vault-credential-mode.test.ts` (GOAL 106) already gates that, including "a pre-existing 0644 is tightened on rewrite". **Do not duplicate that gate.**

**130 of 147 vault-scope files are still world-readable (0644), and 127 of 144 vault dirs are still 0755.** Nearly all of that is legacy residue written before the hardening. The problem is not detection — it is that **the operator has no way to fix it without destroying their credentials.**

## THE TWO GAPS — both are product affordances, not detection

### GAP 1 — the container is created outside the enforcement
`data/sessions` (and any similar top-level container) is `0755`. Find out **which code path creates it** and whether it goes through `mkdirVaultDir`'s 0700 enforcement or bypasses it. This matters even though the credential dirs beneath it are `0700`: a `0755` container **enumerates every account slug on the box to any local user**, which is a real disclosure even when the snapshot contents are not readable. Establish the facts first — it may be that the container predates the seam and is only touched, never created, by current code. If current code can CREATE a loose container, that is a genuine defect and you fix it. If current code can only ever create it `0700` and the loose one is pre-existing, that is a different (narrower) finding — say which it is, measured.

### GAP 2 — there is no safe remediation, and that is why this is still open
The readiness file tells the operator to "rotate the credentials and tighten the modes". Rotating is destructive and awkward. But **chmod alone fixes the mode problem** — the credentials are already world-readable, so tightening the bits stops *further* exposure even though it cannot undo the past. There is no command to do that, so the only available action is a destructive re-capture.

**Add a chmod-only, content-preserving pass.** Requirements, all of which matter:
- It changes **modes only**. It must NOT rewrite, re-serialize, re-capture, delete, move, or "fix up" any snapshot. Rewriting a session file is how you corrupt a credential.
- It must be **idempotent** and safe to run twice.
- It must **report what it changed**, file by file, with old → new mode. A silent security fix is unauditable.
- It must **refuse to weaken anything**: it may only tighten, never loosen. If it ever encountered a file already tighter than the target, it must leave it and say so.
- It must handle **symlinks** without following them into a target it would then chmod — Chrome's dangling `Singleton*` links live under `data/` and have meaningless `0777` modes. A `chmod` that follows a symlink can modify something outside the vault.
- **Never run it against the real `data/` in a test.** Prove the behaviour in a temp tree.

Then write the gate in `test/vault-container-tighten.test.ts` that proves the primitive: it tightens and does not loosen, it is idempotent, it preserves content byte-for-byte (**hash every file before and after and assert equality** — this is the assertion that makes it safe), it does not follow symlinks, and it reports the changes it made. Include a real non-vacuity proof that the content-hash assertion can actually fail.

## RULES
- **Never write to, chmod, move, or rewrite anything under the real `data/`.** All test work happens in a temp dir. Read-only on the real tree.
- Do not weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Assert inside real top-level `test(...)`, never in a bare `describe` body.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages. Report the test file name so I can wire it into `scripts["test:unit"]`.

## VERIFY — report REAL numbers
- Which code path creates the container, with `file:line`, and whether current code can create a loose one.
- The primitive's behaviour, with the before/after content hashes proving preservation.
- The symlink non-follow proof, with real output.
- Your gate: real `tests`/`pass`/`fail`, plus a mutation red.
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- **If a CLI surface is genuinely needed, report the exact command shape and the `src/cli.ts` wiring you would add** — I will dispatch that separately rather than have you collide with another agent.

## REPORT BACK
- Lead with: is the loose container a code defect or pre-existing residue? Measured, `file:line`.
- What the primitive does, and the content-hash proof it does not corrupt anything.
- The symlink finding, with real output.
- Real counts, both tsc results.
- The exact CLI command shape you recommend, if any.
- Anything that contradicts this brief.
