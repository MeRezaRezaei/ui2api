READ-ONLY investigation in the repo /home/me/Documents/projects/ui2api. Do NOT edit, commit, or write ANY file. Do NOT run the test suite, restart services, launch a browser, or write to data/. Wrap every shell command in `timeout -k 5 <secs> <cmd>` (use 30-60s; these are fast reads).

YOU ARE LEVEL L1. You own exactly ONE goal: a complete inventory of the test support infrastructure. You must NOT do any other investigation (in particular do NOT analyze src/prompt/driver.ts's browser seam, and do NOT analyze the named test files js-exec/answer-echo-guard/model-select/no-fabricated-traffic/native-tool-call-wire/kimi-native-tool-readback — other agents own those). You MAY nest further subagents (children are L2) but only if it is genuinely parallel work; do not spawn a child just to do your own work.

GOAL: Produce a COMPLETE file list of the test support directories with an accurate one-line purpose for EACH file, backed by evidence.

SCOPE — list EVERY file (recursively) under:
  /home/me/Documents/projects/ui2api/test/helpers/
  /home/me/Documents/projects/ui2api/test/fixtures/
Note: test/fixtures/ contains a `registry/` subdirectory — recurse into it and list every file there too.

Known starting point (verify, do not trust):
  test/helpers/acp-harness.ts
  test/helpers/ci-contract-scan.ts
  test/helpers/doc-scan.ts
  test/helpers/requirements-seams.ts
  test/fixtures/sample-plugin.ts
  test/fixtures/registry/  (unknown contents)

FOR EACH FILE report:
1. Path (relative to repo root)
2. Size / line count
3. A ONE-LINE purpose, derived from actually reading the file — not from its name. If the file is large (>500 lines) read the top 60-80 lines and any exported function signatures (`grep -n "^export"`) and base the purpose on that.
4. CRITICALLY: answer the question "does this file provide a MOCK / FAKE / STUB of a browser, a Playwright Page, or a ChatDriver?" — answer per-file with the evidence (quote the type/interface/function name and file:line if yes; "no" if not).

ALSO ANSWER, as a separate explicit section:
"Are there ANY mock/fake/stub implementations of a Playwright Browser, BrowserContext, Page, or ChatDriver ANYWHERE in the repository (not just test/helpers and test/fixtures)?" Search broadly, e.g.:
  grep -rn "class Fake\|class Mock\|class Stub\|fakePage\|mockPage\|fakeBrowser\|mockBrowser\|as unknown as Page\|as Page\|as Browser\|Partial<Page>\|PageLike" --include=*.ts /home/me/Documents/projects/ui2api/src /home/me/Documents/projects/ui2api/test
Also check whether the repo has a `PageLike`-style structural interface anywhere that a fake could satisfy. Check src/runtime/dom-primitives.ts (or whatever the file backing `makeDomPrimitives` is) — quote its interface definition, because that is the most likely injection seam.

DELIVERABLE (markdown, in your final message):
## (a) Inventory
A table: | file | lines | one-line purpose | provides a browser/page/driver fake? |
## (b) Repo-wide fake search
Your grep results, with the verdict YES/NO and quoted file:line evidence for any fake found.
## (c) The DomPrimitives interface
The full quoted interface/type definition with file:line.

Quote file:line for every claim. Do not speculate — if you cannot verify something, say "unverified".

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.

Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.
