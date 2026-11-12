You are child level **L2**. Read-only research. Repo: /home/me/Documents/projects/ui2api. You write NO files. Do not edit anything. Every command uses `timeout -k 5 N`.

TASK: Two parts.

PART 1 — README.md sections. Quote the actual text (trimmed) and give line numbers for:
1. The section titled something like "Error contract — the named failures". List EVERY named failure/error string it documents, verbatim, with the HTTP status code if given.
2. The section about "promptd is a stand-by daemon" (or similar wording) — what does it say about starting the daemon, the default port, and that it must be running?
3. The section on "Identity-keyed multi-account sessions" — what does it say about the `account` parameter, the vault layout, and what happens for an unknown account? Quote the exact 400 error text if present.
4. Any section describing the HEADED browser / Xvfb posture requirement, the `chrome start`/`chrome status` commands, and `DISPLAY`. Quote the exact commands.
5. Any section listing the `UI2API_*` env knobs with a table — just tell me WHICH FILE holds the authoritative env-knob table (I must point at it, not duplicate it), with line numbers.

PART 2 — test/readback-freshness.test.ts. Read the whole file. Report:
1. What invariant it pins, in plain terms.
2. The exact names of the options/fields it exercises (e.g. any baseline option name, any driver function names it calls).
3. The exact test names (`test("...")` titles) it uses.

PART 3 — site-id reality check. Run:
  timeout -k 5 30 bash -c 'ls -d capabilities/*/ | sed "s#capabilities/##;s#/##" | tr "\n" " "'
and report the FULL list of directory names under capabilities/ verbatim.
Then for each of these candidate ids, report whether a directory `capabilities/<id>/` exists AND what its manifest.json `url` and `capabilities` array are:
  gemini, kimi, deepseek, duckduckgo, tencent-aistudio, google-ai-search, chatgpt, claude, youtube
Use `timeout -k 5 30 python3 -c "..."` or jq to read the manifests — do NOT cat a big file raw.

Return a compact structured report with verbatim quotes, line numbers, and the full capabilities/ directory listing.
