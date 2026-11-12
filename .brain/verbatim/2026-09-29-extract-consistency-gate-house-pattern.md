READ-ONLY investigation in /home/me/Documents/projects/ui2api. Do NOT edit, commit, run the full test suite, restart services, or write to data/. You may read files. Wrap any command in `timeout -k 5 <secs>`.

TASK: Extract the HOUSE PATTERN for "a checked-in record must be consistent with derived truth" consistency gates. Study these in full and quote their structure:

- test/doc-numbers-truth.test.ts
- test/ci-contract-knob-cites.test.ts

For EACH, report with file:line quotes:
1. The describe/test shape (how many top-level test() calls vs loops; where assertions live — inside test() or inside a bare describe body).
2. How it READS the doc/table (which file path, which parser — regex? markdown table split? JSON?).
3. How it DERIVES the truth (imports which src/ module, calls which function).
4. How it FAILS — the exact assertion message format (quote it), and whether it is fatal or a disclosed/measured count.
5. Any tolerance/disclosure mechanism (e.g. a measured drift count that must not regress) — quote it.

Then also skim 2-3 more of the same family for consistency of style: test/env-knob-truth.test.ts, test/recipe-field-truth.test.ts, test/runtime-derivation-truth.test.ts, test/headless-posture-truth.test.ts, test/doc-unverifiable-counts.test.ts. Note what they share structurally.

DELIVER: a quoted description of the pattern with real file:line evidence, structured so a new gate (test/model-actually-answers.test.ts) can copy it verbatim: the skeleton (imports, helper functions, the test() shape, the failure message format). Do NOT write the new test file.
