Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Other agents work in this tree concurrently. Work efficiently: MEASURE FIRST with 2-3 commands, then implement, then verify. Do not spend many turns exploring.

## FILE OWNERSHIP
You own `src/runtime/session-store.ts` and you may create `test/vault-container-tighten.test.ts`.
Do NOT touch any other `src/**` file (including `src/cli.ts` — if a CLI surface is needed, REPORT it instead of editing), any other `test/**` file, `.brain/**`, `docs/**`, `AGENTS.md`, `README.md`, `package.json`, or CI config. Another agent owns `test/vault-permission-census.test.ts`. Report your test file name so I can wire it into `scripts["test:unit"]`.

## THE MEASURED STATE (re-verify yourself; don't take my word for it)
```
data/sessions                    mode=755   <- legacy CONTAINER, still loose
data/sessions/gemini.google.com  mode=700   <- credential dir, SEALED
data/sessions/youtube.com        mode=700   <- credential dir, SEALED
```
Already established, so don't re-derive: the FILE seam is sound. `src/runtime/session-store.ts:57-58` pins `VAULT_DIR_MODE = 0o700` / `VAULT_FILE_MODE = 0o600`; `writeVaultFile` passes `mode` at `:74` and re-chmods at `:76` (load-bearing — `writeFileSync`'s `mode` only applies at creation, so rewriting a legacy 0644 file would otherwise keep its bits); all five credential writers route through it. `test/vault-credential-mode.test.ts` (GOAL 106) already gates that, including "a pre-existing 0644 is tightened on rewrite". **Do not duplicate that gate.**

Current residue: **130 of 147** vault-scope files are world-readable (0644) and **127 of 144** vault dirs are 0755 — nearly all written before commit `cef7af1` (2026-09-26T13:56:22+02:00). Detection is not the problem. **Remediation is.**

## GAP 1 — is the loose container a code defect, or pre-existing residue?
Find which code path creates `data/sessions` and whether it goes through `mkdirVaultDir`'s 0700 enforcement or bypasses it. This matters even though the credential dirs beneath are `0700`: a `0755` container **enumerates every account slug on the box** — a real disclosure even when contents are unreadable.
Establish which of these it is, MEASURED:
- current code CAN create a loose container → genuine defect, fix it; or
- current code only ever creates it `0700` and the loose one is pre-existing → narrower finding, say so.
State it with `file:line`.

## GAP 2 — there is no safe remediation, which is why this is still open
The readiness file tells the operator to "rotate the credentials and tighten the modes". Rotating is destructive and awkward. But **chmod alone fixes the mode problem** — the credentials are already world-readable, so tightening the bits stops *further* exposure even though it cannot undo the past. There is no command for that, so the only available action is a destructive re-capture.

**Add a chmod-only, content-preserving pass.** Every requirement matters:
- **Modes only.** It must NOT rewrite, re-serialize, re-capture, delete, or move anything. Rewriting a session file is how you corrupt a credential.
- **Idempotent**, safe to run twice.
- **Reports what it changed**, file by file, with old → new mode. A silent security fix is unauditable.
- **May only tighten, never loosen.** A file already tighter than the target is left alone and reported as such.
- **Must not follow symlinks** — Chrome's dangling `Singleton*` links live under `data/` with meaningless `0777` modes, and a `chmod` that follows one can modify something outside the vault.
- **Never run it against the real `data/` in a test.** Prove all behaviour in a temp tree.

Then write `test/vault-container-tighten.test.ts` proving: it tightens and does not loosen; it is idempotent; **it preserves content byte-for-byte (hash every file before and after, assert equality — this is the assertion that makes it safe)**; it does not follow symlinks; it reports its changes. Include a real non-vacuity proof that the content-hash assertion CAN fail.

## RULES
- **Never write to, chmod, move, or rewrite anything under the real `data/`.** All test writes in a temp dir. Read-only on the real tree.
- Do not weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- Assert inside real top-level `test(...)`, never in a bare `describe` body.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — I stage. A shorthand stage once swept four in-flight agents' files into my commit.

## VERIFY — report REAL numbers
- The container's creating code path, `file:line`, and whether current code can create a loose one.
- The primitive's behaviour with the before/after content hashes proving preservation.
- The symlink non-follow proof, real output.
- Your gate: real `tests`/`pass`/`fail`, plus a mutation red.
- `npx tsc --noEmit` and `npm run typecheck` → clean.

## REPORT BACK
- Lead with: is the loose container a code defect or pre-existing residue? Measured, `file:line`.
- What the primitive does, and the content-hash proof it corrupts nothing.
- The symlink finding, real output.
- Real counts, both tsc results.
- The exact CLI command shape you recommend, if any — I'll dispatch that separately rather than have you collide with another agent.
- Anything that contradicts this brief.
