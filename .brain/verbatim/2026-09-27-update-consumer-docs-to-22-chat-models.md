Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Five other agents are working in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own EXACTLY these five files:
  AGENTS.md, README.md, docs/VISION.md, docs/ONBOARDING.md, docs/function-api-ui-map.md

Do NOT touch anything else. In particular do NOT touch `.brain/PRODUCTION_READINESS.md` (another worker owns it), any `.brain/verbatim*` file, `capabilities/README.md`, any `test/**` file, or any `src/**` file. If you find a stale count somewhere outside your five files, REPORT it with file:line — do not fix it.

## WHY THE COUNT IS WRONG

A real defect was just fixed: `google-ai-search` was being advertised as a chat model with **no chat tool behind it**. Its manifest declares no `*_chat` capability, its `ChatSiteProfile` is composer-less (so the repo's own `isChatShapedProfile` already classified it as NOT a chat shape), and its capability runner is a `loginGatedResult(...)` short-circuit with no chat implementation. The cause: `defaultChatSurface()` in `src/prompt/registry.ts` had a BUILTIN loop that admitted the whole profile catalog unconditionally, skipping the `isDriveableChatProfile` truth-gate that the PACKAGED loop below it already ran. One line closed it.

**The measured consequence: the default chat surface went from 23 ids to 22.** Measured, not assumed: of the 23 chat-stamped ids, 22 declared a `*_chat` capability and `google-ai-search` was the sole gap.

## YOUR TASK — fold the corrected count through the CONSUMER-FACING docs

These docs tell a copy-paste consumer which models `/v1/models` and `/v1/chat/completions` will answer, and which ids the daemon's chat surface serves. A consumer who trusts a stale 23 gets an id the daemon will not serve. That is the exact class of lie this repo treats as its worst failure.

Known stale sites, all already located for you — VERIFY each in context before editing, and look for MORE in your five files:
- `AGENTS.md:345` — "**23 sites**" in the default-chat-set description.
- `docs/VISION.md:45` — "23 sites incl."
- `docs/function-api-ui-map.md:285` — the `/sites` row, "`defaultChatProfiles()` (23)".
- `docs/ONBOARDING.md:217` — "# 23 models = the servable chat set (count measured 2026-09-24 ...)".
- `docs/ONBOARDING.md:247` — "the 23 ids above are exactly what `/v1/chat/completions` answers".
- `README.md:320` — "lists (23 on a default daemon, GOAL 34)".

**While you are in each file, search for OTHER manifestations of this same staleness** — a hand-typed list of chat ids, a "23 models" comment, an endpoint table row count, an onboarding model list. Note that `docs/ONBOARDING.md` historically listed model ids explicitly (an earlier goal recorded that it "lists xiaomimimo, zenmux" when those two were EXCLUDED, causing 404s for ~1 in 10 advertised models). Check whether ONBOARDING carries an explicit id list and whether that list is now off by one. If it does, correct it against the REAL current surface — derive the ids from the code, do not hand-type them.

**Two rules on HOW to write the number, both learned the hard way in this repo:**

1. **Prefer DERIVING over hand-typing, wherever the file allows it.** If a doc can say "the servable chat set" and point at a command that prints it (`npx tsx src/cli.ts prompt --sites`, or `GET /v1/models`), that is strictly better than a number that will rot again. This repo has been repeatedly bitten by hand-typed counts and has already built gates to stop them. If you can replace a count with a derivation instruction plus the measured number for today, do that — and say which files you did that in.

2. **When you must state the number, state it as MEASURED and dated**, e.g. "22 ids (measured 2026-09-27) — `google-ai-search` is excluded: composer-less profile, no `*_chat` capability, loginGated runner". A bare "22" is a number with no provenance and will rot silently. Where a doc already carries a measurement date convention, follow it.

**Do not change anything about what the docs CLAIM about `google-ai-search`** beyond the count. It is NOT removed from the product: it stays fully served as a capability package on `/registry` and `POST /capability/google-ai-search`, and an explicit `--site google-ai-search` still resolves. Only its CHAT-MODEL claim is withdrawn. If a doc describes it, make sure the description says "not a chat model, still served as a capability package" — not "removed".

## VERIFY
- `npm run check:verbatim` and `npm run check:verbatim:goals` must still pass (the repo's corpus-completeness gate; your doc edits must not break it).
- `npx tsc --noEmit` — should be clean (ignore any error in a `test/**` file; other agents own those).
- `test/function-doc-truth.test.ts` is a real gate over `docs/function-api-ui-map.md` and is owned by another agent — do not edit the test, but DO run it and report: `npx tsx --test --test-timeout=120000 test/function-doc-truth.test.ts`. If your edit to that doc breaks the gate, you have edited a census token you should not have — revert that specific edit and report.
- Derive the current chat surface yourself and REPORT the actual number and the id list, so I can check your work: run something equivalent to `npx tsx -e 'import {defaultChatProfiles} from "./src/prompt/registry.ts"; console.log(defaultChatProfiles().length)'`.

## CONSTRAINTS
- Do NOT weaken any test assertion, do not edit any test, do not edit `src/`.
- Do NOT hand-type an id list you did not derive. If you list ids, you must have printed them from the code.
- Never claim a live browser verification you did not perform.
- Do not run the full suite (CI's lane). Do not launch a browser. Do not commit.

## REPORT BACK
- The MEASURED current chat surface: the count and the full id list, with the command that printed it.
- Every edit: file:line, old text, new text, and whether you derived it or replaced it with a derivation instruction.
- Any additional staleness you found in your five files beyond the six listed sites.
- Any stale count you found OUTSIDE your five files (file:line + what it claims) — reported, not fixed.
- The check:verbatim / check:verbatim:goals / tsc / function-doc-truth results.
