Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. One other agent is working in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own: `scripts/verify-verbatim-index.mjs`, `scripts/validate-registry.mjs`, and you may create `test/scripts-*.test.ts`.
Do NOT touch `src/**`, any existing `test/**` file, any `docs/**` file, `AGENTS.md`, `README.md`, `.brain/`, `package.json`, or any CI config. If a fix needs one of those, REPORT file:line + the exact change.

## THE CLASS YOU ARE CLOSING — an allow-list that can grow without limit

An independent audit of this repo today found the same defect twice, in two different gates, and it is worth naming because it is subtle:

1. A gate reported **"4/4 entries in use; all entries still live"** while one of its entries was **OBSOLETE**. The reason: its staleness check was `pathExists`, and for that entry kind the path is absent ON PURPOSE — so the polarity was inverted and the entry could never self-clear. Fixed today by `test/doc-allow-list-liveness.test.ts`, which requires every allow-list-shaped export in `test/**` to be registered with a real liveness probe.
2. A different defect, same family: `scripts/verify-verbatim-index.mjs` has a `COMPRESSED` allow-list (a `Set`, around line 48) with **4 entries and no size budget**. It is a data-quality exemption over the P3 own-words check — entries where a hand-compressed one-liner in the verbatim index is legitimately NOT its block's first words. The entries are named per row in the file's own comment, which is good. **But nothing stops a fifth, a tenth, a twentieth.** The measured cost of that is not theoretical: the file's P3 check exists so every index row is provably its block's OWN words, and each exemption weakens exactly that.

**Your primary task:** give `COMPRESSED` a size budget and a self-test, without breaking the verbatim gates. Specifically:
- Assert the set's size does not exceed its current value. **Read the current size from the code and use the real number.**
- Assert every entry is still NEEDED — that is, each named timestamp still corresponds to a real index row that would otherwise FAIL the P3 check without it. That is the same "does this suppression still suppress something real?" predicate the sibling gate uses. If an entry has become unnecessary, it must FAIL LOUD, naming the entry, because a suppression that suppresses nothing is debt with a comment on it.
- Prove both red by mutation on the real file, restore, and confirm with `git diff`.
- **Do NOT weaken the P3 check or remove any COMPRESSED entry** to make something pass. The whole point is to keep every existing exemption and make the list unable to grow.

## SECONDARY, SMALLER, AND A REAL JUDGEMENT CALL

`scripts/validate-registry.mjs` has a comment block (around lines 7-15) documenting the "v2 layout" of a registry package. It names **`ANALYSIS.md`**, which exists in **0 of 33** packages on disk. A prior agent deliberately did NOT remove it, and its reasoning is worth weighing before you act:

> it is a *published contract* for a registry-repo format that no repo implements, and the comment may be describing the format the format is *supposed* to have. Removing a line of contract documentation could be a fabrication risk rather than a fix.

**Decide, and argue it.** The honest options are roughly: (a) the comment documents a format the registry is *intended* to have, so the file belongs in the spec and the mismatch is a real signal that no package ships it — in which case the fix is to SAY that, not to delete the line; (b) the file is a stale claim about what packages contain, and the fix is to correct it to the files that actually exist. **Do not simply delete a line of a published contract** — that is the one option that is certainly wrong, because a reader who relied on the format spec would silently lose it. If you conclude (a), say what the doc SHOULD say and make it explicit that the file is not currently shipped by any package. Report your decision and its reasoning either way.

## ALSO WORTH DOING IF CLEAN

Sweep `scripts/` for any other set/array that suppresses a check (a `SKIP`, `IGNORE`, `EXEMPT`, `ALLOW`, `COMPRESSED`, `NOISE`, or a `budget` that is never asserted) and report each with file:line and whether it has a bound. **`NOISE` in `verify-verbatim-index.mjs` is a candidate worth examining** — it is the archive's own machine-noise filter, and if a real user block ever began with a string in that list, that block would be silently excluded from the completeness count. Assess whether that is a real risk and, if it is, propose the bound. Do not weaken the noise filter.

## RULES
- **Never weaken an existing check, delete a suppression entry, or relax a budget** to make something pass. If a check is wrong, say so and prove it; do not silence it.
- Never fabricate a fact about a format or a package.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- New pins inside real top-level `test(...)` — never inside a bare `describe` body (this repo's rule: a pin nobody counts is a pin nobody reads).
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages. A shorthand stage once swept four in-flight agents' files into my commit.
- New test files must be reported so I can wire them into `scripts["test:unit"]` — I own `package.json`, and a gate no script runs is a gate that does not exist.

## VERIFY — report REAL numbers
- `npm run check:verbatim` and `npm run check:verbatim:goals` → pass (these are the gates your change could break; they must stay green).
- `npm run test:unit` is CI's lane — do NOT run it. Run only the specific files.
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- Your new gate(s): real `tests`/`pass`/`fail` + the mutation red output.
- The current real size of `COMPRESSED`, measured.

## REPORT BACK
- `COMPRESSED`'s real size, the budget you set and why that number, and the neededness predicate.
- The mutation proofs, with real red output, and restoration proof.
- **Your `ANALYSIS.md` decision, argued** — this is the part I most need your reasoning on.
- Every other unbounded suppression in `scripts/`, with file:line, and whether it is a real risk.
- Real counts, both tsc results, both verbatim gates.
- Anything that contradicts this brief.
