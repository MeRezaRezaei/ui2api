Repo: /home/me/Documents/projects/ui2api. WORK FAST AND BOUNDED: aim to finish within ~20 tool calls. Do not explore broadly. Do NOT commit, do NOT run `git add`, do NOT run any status/cancel tool. Do not launch a browser. Do not run the full test suite.

## FILE OWNERSHIP
You own `src/runtime/session-store.ts` and you may create `test/vault-tighten-pass.test.ts`.
Do NOT touch any other `src/**` file (not `cli.ts`), any other `test/**` file, `.brain/**`, `docs/**`, `AGENTS.md`, `README.md`, `package.json`, or CI config.

## THE SITUATION (already measured — do not re-derive)
- `data/sessions` is mode 0755; the credential dirs beneath it are correctly 0700.
- ~130 of 147 vault files are 0644 and ~127 of 144 vault dirs are 0755 — legacy residue.
- The write seams are already sound and already gated. Do NOT duplicate:
  `VAULT_DIR_MODE=0o700`/`VAULT_FILE_MODE=0o600`; `writeVaultFile` passes `mode` AND
  re-chmods; `test/vault-credential-mode.test.ts`; `test/write-gate-no-auth-snapshot.test.ts`.

## THE ONE THING TO BUILD
There is no non-destructive way to fix the leftover modes, so the only available action today
is a destructive re-capture — and when one was actually run here it OVERWROTE two captured
sessions with empty ones. **chmod alone would have been safe and sufficient.**

Add a **chmod-only, content-preserving pass** to `src/runtime/session-store.ts`:

1. It changes MODES ONLY. Never rewrite, re-serialize, delete or move anything. Rewriting a
   session file corrupts a credential.
2. It may only TIGHTEN, never loosen. Anything already tighter is left alone and reported.
3. It must NOT follow symlinks (Chrome's dangling `Singleton*` links sit under `data/` with
   meaningless 0777 modes; following one can modify something outside the vault).
4. It is idempotent and safe to run twice.
5. It REPORTS every change: file path, old mode, new mode. A silent security fix is
   unauditable.

Then write `test/vault-tighten-pass.test.ts` proving all five, and critically:
**hash every file before and after and assert the content is byte-identical** — that is the
assertion which makes it safe. Include a non-vacuity proof that the content-hash assertion
CAN fail.

## RULES
- **Never write to, chmod, or touch anything under the real `data/`.** Read-only. All test
  writes go in a temp dir.
- `npm run typecheck` must stay at 0 errors. Do not edit any tsconfig.
- Assert inside real top-level `test(...)`, never a bare `describe` body.

## VERIFY (report real numbers)
- your test: real tests/pass/fail + one mutation red output
- `npx tsc --noEmit` and `npm run typecheck` → clean
- confirm no real `data/` file changed: `git status --short data/` must be empty

## REPORT BACK (keep it short)
- What the pass does + the content-hash proof it corrupts nothing.
- The symlink non-follow proof, real output.
- Real counts, both tsc results.
- The CLI command shape you would recommend (do NOT wire it).
- Anything contradicting this brief.
