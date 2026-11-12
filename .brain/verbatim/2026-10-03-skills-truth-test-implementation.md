You are child level **L1**. You own ONE artifact end to end: `/home/me/Documents/projects/ui2api/test/skills-truth.test.ts` — the machine gate that keeps a new family of agent SKILLS honest.

## FIRST ACTION (before any reading or thinking out loud)
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md` carrying: agent id, your LEVEL (L1), the ladder rung (PLAN/EXECUTE), your parent (L0 orchestrator), your assigned artifact (`test/skills-truth.test.ts`), your start time, and the timestamp of that first action. Then work.

## The problem you exist to solve
The repo already had ONE agent skill, `.agents/skills/ui2api/SKILL.md`. Two facts make it worthless as shipped truth: (a) `.agents/` is **gitignored** (`.gitignore:6`), so it never shipped; (b) it was already **stale** — headed `State (2026-09-18)`, naming a handful of verified sites, citing the pre-v1 npm version. Untracked prose about a moving codebase rots silently, because nothing notices it is missing from a commit.

The family is being written now, as TRACKED source of truth in `/home/me/Documents/projects/ui2api/skills/`:
- `skills/ui2api/SKILL.md` (entry point / router)
- `skills/ui2api-chat/SKILL.md` (chat surface)
- `skills/ui2api-capabilities/SKILL.md` (capability + tool surface)
- `skills/ui2api-operate/SKILL.md` (run + integrate + recovery)

Those files are being written by SIBLING agents in parallel, right now. **You must not write, edit, or wait for them.** Your test reads them at RUN time, so it is correct whether or not they exist yet — but for your own verification you may need to handle their absence gracefully (see "Race" below).

**A prose skill is an assertion about code that nothing verifies. You are the verification.** This repo has the matching lesson already: `test/doc-numbers-truth.test.ts` exists precisely because hand-typed counts rotted.

## The FIVE checks to implement (this contract is pinned — the skill authors were told to satisfy exactly this, so do not invent extra rules)
1. **FRONTMATTER SHAPE + NAME AGREEMENT.** Every `skills/*/SKILL.md` opens with a `---` block whose top-level keys are EXACTLY `name` and `description` (in that order is fine but not required). `name` MUST equal the skill's directory name. A `tools:` key or any other top-level key fails — the generated per-host template in `src/generator/skill-template.ts` emits a `tools:` key into its frontmatter, which is why this rule exists; do NOT exempt the generated template, it is not under `skills/`.
2. **ROUTES.** Extract every route token a skill asserts — a leading-slash path such as `/registry`, `/v1/models`, `/capability/<site>`, `/health`. Build the set of ACTUALLY REGISTERED routes by parsing `src/prompt/http.ts` (do not hand-list them — derive them the way the file expresses them). Every route a skill names must be in that derived set. Handle dynamic suffixes (`/capability/<site>`, `/v1/chat/completions`) correctly: a skill may write the templated form. Be careful to avoid false positives: ignore `/` inside fenced code blocks that are clearly JSON payload bodies or file paths, and ignore anything inside a URL.
3. **KNOBS.** Every `UI2API_*` token a skill names must exist as a LITERAL somewhere in `src/**` or `scripts/**`. Derive the set by scanning the source, never by hand. Documented exception you must honour: `UI2API_VERSION` is NOT an env knob — it is a local `const` in `src/registry/package.ts` reading `package.json`, and `AGENTS.md` lists it only so a reader who meets the name in git history knows it does nothing. Treat it as allowed-if-present-in-src (it will be), and make sure the rule does not require it to be read from `process.env`. The `UI2API_WIGOLO_` family PREFIX is a table label, not a knob — if a skill writes the bare prefix with no member, do not fail it, but DO fail a member that does not exist.
4. **SITE IDS.** Every site id a skill names must RESOLVE — i.e. it is a directory under `capabilities/<id>/` OR a key of `BUILTIN_PROFILES` in `src/profile/profile.ts`. Derive both sets. Only treat a token as a site id candidate when it looks like one (lowercase, digits/hyphens, and it appears in a site-ish context: after `capabilities/`, after `--site`, in a `site` field, or listed in a per-site table) — otherwise you will fire on ordinary English words and the gate becomes noise nobody reads.
5. **NO COUNTS + THE CONTRACT LINE.** Two parts, both objective:
   a. A skill must NOT contain a bare count claim — a regex over phrases like `\d+\s+(chat models|packages|verified sites|builtins|capabilities|sites|services)`. Counts rot; the family's instruction is to give the deriving command instead.
   b. Every skill MUST contain the exact line `Derive live state; never trust a count in this file.` (whitespace-tolerant on surrounding blank lines, but the sentence itself exact). This is what makes the anti-rot stance load-bearing rather than advisory.

## Design requirements (this repo's house style — read `test/doc-numbers-truth.test.ts` and `test/ci-contract-knob-cites.test.ts` and imitate them)
- `node:test` + `node:assert/strict`, TypeScript, matching the conventions of the existing test files. Run under `npm run test:unit` (see `package.json`).
- **Assert inside a real top-level `test(...)`, NEVER in a bare `describe` body.** The repo was bitten by this: two gates ran their assertions inside `describe` bodies and reported `tests 0` — they DID gate but were invisible to the total, so the count quietly under-reported real coverage. This is recorded in `AGENTS.md`. Do not repeat it.
- **The failure message must NAME the offender**: the file, the offending token, and where to look. A gate whose failure message does not tell the reader what to fix is a gate that gets skipped.
- **Derive, never hand-type.** Every expected value must be computed from the repo at test time. If you find yourself writing a literal list of routes or knobs in the test, that is the defect.
- **False positives are the real risk.** This gate will be read by whoever writes the next skill. If it fires on honest prose, the response is to NARROW what it asserts — never to delete the check. `test/ci-contract-knob-cites.test.ts` is the precedent: it deliberately softened a line-exact pin into a FILE pin plus a disclosed, non-regressing drift count rather than removing the pin.
- **Race with your siblings.** At the moment you verify, the sibling skill files may be absent, partial, or mid-write. Your test must therefore (i) tolerate an EMPTY `skills/*/SKILL.md` set without crashing, and (ii) still be a real gate the moment the files land. Prefer: discover the skill set by globbing, and if it is empty, report that as a FAILURE of the gate's own premise (`no skill files found — the family is missing`) rather than passing vacuously. Say in your report which behaviour you chose and why.
- **Do NOT hardcode the list of four skill names** as the only valid set — glob it, so adding a fifth skill later does not need a code change, but DO fail if a `skills/*/` directory exists without a `SKILL.md` in it.
- Add the test file to `package.json`'s unit-suite inclusion ONLY IF the suite globs test files (check how `test:unit` is wired — if it globs, change nothing; if it enumerates, add yours and REPORT that you touched `package.json`, because `AGENTS.md` notes README file-count figures are pinned elsewhere).

## Race + coordination
After writing the test, verify it. The siblings may not have finished, so:
1. Run it: `timeout -k 5 180 npx tsx --test test/skills-truth.test.ts` (adjust the invocation to however the repo actually runs a single test file — check `package.json` and an existing file's shebang/import style). Report the real output including the test count.
2. If it fails ONLY because a sibling's file is mid-write, that is expected — report exactly which assertion fired and on which file, and do NOT weaken the check to make it pass.
3. **You may** create a temporary throwaway fixture OUTSIDE the repo (e.g. under `/tmp/codeg-acp/`) and run your derivation logic against it to prove each of the five checks FIRES on a deliberately bad input and PASSES on a good one. That is how you prove the gate is not vacuous. Delete the fixture when done. Never leave a fixture inside the repo.
4. Run `timeout -k 5 120 npx tsc --noEmit -p tsconfig.test.json 2>&1 | tail -5` — must be clean for your file.

## Hard boundaries
- Write ONLY `test/skills-truth.test.ts` (and, only if and only if the `test:unit` script enumerates rather than globs, the one-line addition to `package.json` — reported explicitly).
- **NEVER edit the four `skills/*/SKILL.md` files** — three sibling agents own them and are writing them right now. If your gate finds a violation in one of their files, REPORT IT; do not fix it yourself.
- Do NOT edit `scripts/install-skills.sh`, `skills/README.md`, `docs/decisions.md`, or any existing test.

## Level discipline
You are L1: you own this one file end to end. Do NOT write the skill content, the installer, the README index, or any other test. You MAY spawn bounded L2 children for research (e.g. "derive how test:unit globs", "how does ci-contract-knob-cites avoid false positives") — depth cap L5 — but never let a child write a file you do not own. Every command carries a real `timeout -k`; a hang must be a NAMED failure (exit 124), never a silent retry. Decide engineering detail yourself; never ask a question you could answer by reading the repo. If something is genuinely unknowable, encode the conservative choice and say so in your report.

## Return
Short report: the test count from the real run, the five checks as you implemented them (one line each), how you derived each expected set, your vacuity proof (which bad inputs you proved each check catches), the race behaviour you chose, whether you touched `package.json`, and every violation you found in a sibling's skill file (file + token + line) WITHOUT fixing it.
