Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit and do NOT run `git add`. Other agents work in this tree concurrently. Be efficient: 2-3 measurement commands, implement, verify.

## FILE OWNERSHIP
You own `src/runtime/session-store.ts` and you may create `test/vault-tighten-pass.test.ts`.
Do NOT touch any other `src/**` file (including `src/cli.ts` and `cli.ts` — if a CLI surface
is needed, REPORT it and I will dispatch it separately), any other `test/**` file, any
`.brain/**` file, `docs/**`, `AGENTS.md`, `README.md`, `package.json`, or CI config.
`package.json` is mine — report your test file name so I can wire it.

## THE MEASURED SITUATION
```
data/sessions                    mode=755   <- legacy CONTAINER, still loose
data/sessions/gemini.google.com  mode=700   <- credential dir, sealed
data/sessions/youtube.com        mode=700   <- credential dir, sealed
```
Approximately **130 of 147** vault-scope files are world-readable (0644) and **127 of 144**
vault dirs are 0755 — legacy residue from before commit `cef7af1`. Note especially that
`data/sessions` at 0755 **enumerates every account slug to any local user**, which is a real
disclosure even though the credential dirs beneath it are correctly 0700.

The FILE and DIRECTORY write seams are already sound and already gated — do not re-derive
this and do not duplicate those gates:
- `session-store.ts` pins `VAULT_DIR_MODE = 0o700` / `VAULT_FILE_MODE = 0o600`
- `writeVaultFile` passes `mode` AND re-chmods, because `writeFileSync`'s `mode` only
  applies at CREATION
- `test/vault-credential-mode.test.ts` (GOAL 106) gates 0600 files / 0700 dirs and
  "a pre-existing 0644 is tightened on rewrite"
- `test/write-gate-no-auth-snapshot.test.ts` (ROUND N+99) gates the zero-auth write refusal

## THE GAP: there is no safe remediation
`.brain/PRODUCTION_READINESS.md` tells the operator to "rotate the credentials and tighten
the modes". Rotating is destructive and awkward. But **chmod alone fixes the mode problem**:
the credentials are already world-readable, so tightening the bits stops FURTHER exposure
even though it cannot undo the past. There is no command that does this, so today the only
available action is a destructive re-capture — and when a re-capture was actually run on
this box, it OVERWROTE two captured sessions with empty ones (that regression is now fixed
and gated, but it is exactly why a non-destructive alternative is wanted).

**Add a chmod-only, content-preserving pass.** Every requirement matters:
- **Modes only.** It must NOT rewrite, re-serialize, re-capture, delete, or move anything.
  Rewriting a session file is how you corrupt a credential.
- **Idempotent**, safe to run twice.
- **Reports what it changed**, file by file, with old → new mode. A silent security fix is
  unauditable.
- **May only TIGHTEN, never loosen.** Anything already tighter than the target is left alone
  and reported as such.
- **Must not follow symlinks.** Chrome's dangling `Singleton*` links live under `data/` with
  meaningless 0777 modes, and a chmod that follows one can modify something outside the vault.
- **Never run it against the real `data/` in a test.** All test work in a temp dir.

Then write `test/vault-tighten-pass.test.ts` proving: it tightens and does not loosen; it is
idempotent; **it preserves content byte-for-byte (hash every file before and after, assert
equality — this is the assertion that makes it safe)**; it does not follow symlinks; it
reports its changes. Include a real non-vacuity proof that the content-hash assertion CAN
fail.

## RULES
- **Never write to, chmod, move, or rewrite anything under the real `data/`.** Read-only.
- Do not weaken compiler strictness or edit any tsconfig. `npm run typecheck` stays at 0.
- Assert inside real top-level `test(...)`, never a bare `describe` body.
- Do not run the full suite (CI runs it in the background). Do not launch a browser.
- Report — do not perform — the CLI wiring you would recommend.

## VERIFY — report REAL numbers
- Which code path creates the loose container, with `file:line`, and whether current code can
  create a loose one (i.e. is it a code defect or purely pre-existing residue?).
- The pass's behaviour, with before/after content hashes proving preservation.
- The symlink non-follow proof, real output.
- Your gate: real `tests`/`pass`/`fail`, plus a mutation red.
- `npx tsc --noEmit` and `npm run typecheck` → clean.

## REPORT BACK
- Lead with: is the loose container a code defect or pre-existing residue? Measured, `file:line`.
- What the pass does, and the content-hash proof it corrupts nothing.
- The symlink finding, real output.
- Real counts, both tsc results.
- The exact CLI command shape you recommend.
- Anything contradicting this brief.
