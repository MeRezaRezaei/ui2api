You are an L3 research lane in /home/me/Documents/projects/ui2api. ONE job: read-only per-site FACT EXTRACTION. DO NOT EDIT ANY FILE. Report findings as text.

GOAL CONTEXT: I am writing an operator runbook for 11 sites whose stored sessions are signed out. For each site the runbook needs VERIFIABLE facts: the packaged url, the packaged id, the auth shape the code expects, whether a capability package dir exists, and any stored account identity (slug/email only — NEVER cookie/token/session contents).

For EACH of these 11 model ids, extract facts from `capabilities/<id>/` and `src/` — the id exactly as used in the repo:
chatgpt, claude, copilot-m365, deepseek, huggingchat, hunyuan, inner-ai, kimi, manus, poe, tencent-aistudio

For EACH id report:

1. `capabilities/<id>/manifest.json` — does it exist? Report `id`, `name`, `url`, `auth`, `permissions`, and the `capabilities[]` list. Quote the JSON. If the dir does not exist, say "NO PACKAGE DIR" explicitly.

2. `capabilities/<id>/session.lock.json` — does it exist? Report ONLY these fields if present: `capturedAt` (a date is fine), `source` (a mode name like `capture`/`import`/`xhost` is fine), and a SHA/HASH PREFIX ONLY (first 12 chars of any hash field) — NEVER dump the file, it may contain a snapshot reference or secret-derived material. If it does not exist, say "NO session.lock.json".

3. `capabilities/<id>/profile.json` — does it exist? Report the `url`, `id`, and whether there is any field whose name or content mentions sign-in / login / headed / cookie (e.g. a `loginHint`, `signInHint`, `requiresSignIn`, `sessionHint`, `preComposeDelayMs`). Quote the relevant fields, not the whole file.

4. Does the id exist as a BUILTIN in `src/profile/profile.ts` (`BUILTIN_PROFILES`)? Report yes/no and the `url` if present.

5. `src/capabilities/<id>.ts` — does a capability runner exist? yes/no.

6. Any account identity recorded for this site. Run a bounded search for the vault dir. The vault is gitignored and lives under a data dir. Try, bounded, in this order and report what EXISTS (paths + directory names only, no file contents):
   - `ls data/sessions/<host>/ 2>/dev/null` for the host you derive from the manifest url
   - `ls data/ 2>/dev/null`
   Report ONLY directory NAMES (these are email slugs / account identifiers, which is permitted). Do NOT cat any `state.json`, `accounts.json` or snapshot file. If a dir holds a file whose size matters you may report the byte size only.

7. For the six ids whose server message NAMED an explicit login command or auth shape, verify the claim still exists in the code TODAY. Specifically grep the whole of `src/` for these literal strings and report whether each still exists and where:
   - `hunyuan_token`, `hunyuan_user`, `hunyuan_source`
   - `Entra ID` and `blockMsaFed`
   - `access_token` (in the kimi context)
   - `X-webdriver`
   - `analyse https://chatgpt.com --login`
   - `analyse https://www.kimi.ai --login`
   - `analyse https://app.innerai.com --login`
   - `profile ingest aistudio.tencent.ai`
   Report each as FOUND (with file:line) or NOT FOUND.

CONSTRAINTS:
- NEVER print secret material: no cookie values, no tokens, no Authorization header values, no session JSON contents, no snapshot payloads. Hosts, site ids, paths, mode names, byte sizes and dates only.
- Every command bounded `timeout -k 5 <secs>`.
- Read-only. Do NOT edit/write/create files. Do NOT run mutating git commands.

DELIVER: one clearly-delimited block per site id with findings 1-7, and a final section for the literal-string verification table (item 7). Be explicit about NOT FOUND everywhere rather than guessing.
