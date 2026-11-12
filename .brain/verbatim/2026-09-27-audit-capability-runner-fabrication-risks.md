You are L2. Repo /home/me/Documents/projects/ui2api. You own NO file — you may only create NEW files under /home/me/Documents/projects/ui2api/scripts/audit/ (name your report file audit-group-b.md). Do NOT modify or commit anything. Do NOT run the full test suite, do not launch a browser, do not touch data/.

LEVEL: you are L2. Do exactly this narrow measurement and nothing else. Do not re-plan, do not spawn further agents, do not fix anything.

TASK: For the following capability runners in src/capabilities/: gemini.ts, gemini-rpc.ts, kimi.ts, duckduckgo.ts.

For EACH capability id the site's manifest declares (capabilities/<site>/manifest.json — read the `capabilities` array; entries may be strings or objects with `id`), determine and report:

1. `has_behavioural_test`: does ANY file under test/ contain an assertion that would FAIL if this capability's runner (a) returned an empty/fabricated data payload with ok:true, or (b) was deleted/stubbed? Name the exact test file + the test name/line, or say NONE. Be honest: a test that only asserts the id is wired in a dispatch table, manifest<->runner sync, profile parses, or recipe shape is STRUCTURAL, not behavioural. Classify each existing test as structural or behavioural and justify in one clause.
2. `output_shape`: what is the exact `data` shape this capability returns on ok:true (field names, array-vs-object)? Quote the code lines.
3. `fabrication_risk`: HIGH / MEDIUM / LOW. HIGH = the runner could plausibly return ok:true with a hardcoded string, an empty array, a placeholder, a generic error string, or a value NOT read off the page, and no test would catch it. Look specifically for: literal string returns, `return {ok:true, data:"..."}` with no page read, catch blocks that swallow and return ok:true, fallbacks that synthesise rows, and the `scaffold` marker being used where a verified status is claimed.
4. `docs_verified_claim`: what does the runner's header comment + capabilities/README.md + capabilities/<site>/CAPABILITIES.md claim about its verified status, and is the gate evidence only structural?

Note: test/gemini-file-upload.test.ts and test/gemini-web.test.ts and test/gemini-wire.test.ts exist — inspect them and say precisely what they prove (do they launch a browser? do they stub the page? do they assert output values?).

Output a markdown table plus short per-capability notes. Put it in scripts/audit/audit-group-b.md AND return the full table text as your final reply. Be precise; cite file:line. Never fabricate evidence — if you did not read it, say so.
