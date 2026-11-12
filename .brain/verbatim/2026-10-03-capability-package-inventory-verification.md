You are child level L2. You own NO files. You produce ONE report as your final message. Do NOT edit, create, or write any file in the repo.

Repo: /home/me/Documents/projects/ui2api

TASK: Produce a CONFIRMED list of capability package ids and their manifest shape, suitable for citing in a skill document that must NOT contain any count claims and must not name any non-existent package.

STEP 1. `timeout -k 5 30 ls -d capabilities/*/` — list every package dir. For each dir, run `timeout -k 5 20 test -f capabilities/<id>/manifest.json && echo YES || echo NO`. Report the ids that have a manifest.json and the ones that do NOT (there is at least one deliberate dir with no manifest).

STEP 2. For 4 representative packages — pick `youtube`, `araprat`, `duckduckgo`, `gemini` — print the manifest top-level keys and the shape of the `capabilities[]` entries, `auth`, `transport`, `permissions`, and any `status` field. Use:
`timeout -k 5 30 python3 -c "import json;d=json.load(open('capabilities/youtube/manifest.json'));print(list(d.keys()));print(json.dumps(d.get('capabilities'),indent=1)[:1200]);print('auth',json.dumps(d.get('auth')));print('transport',json.dumps(d.get('transport')));print('permissions',json.dumps(d.get('permissions')));print('status',json.dumps(d.get('status')))"`

STEP 3. Enumerate the DISTINCT capability-id strings across ALL manifests (`capabilities/<id>/manifest.json`), so the skill can name real ones. Use a bounded python3 one-liner under timeout. Report the distinct list AND, separately, the list of capability ids that belong to NON-chat sites (youtube, araprat, gmail) vs chat sites. Do NOT report a count as a fact to be cited; just give me the sorted distinct list and which packages have which.

STEP 4. Read `capabilities/README.md` and report, verbatim-ish, the sections that describe: the walled/scaffold/dead-end inventory, and any honest status vocabulary (e.g. "verified", "unverified-candidate", "login-gated", "scaffold", "dead-end"). Report the exact status WORDS used, since a doc must cite them exactly.

RULES:
- Every command carries a real timeout: `timeout -k 5 <secs> <cmd>`.
- Do NOT edit any file. Do NOT run the test suite or tsc.
- Never guess an id: every id you list must come from a real directory or real manifest content.

RETURN: the confirmed id list, the per-package capability ids, the manifest field shapes, and the exact status vocabulary from README.md, all with `path` citations. No prose padding.
