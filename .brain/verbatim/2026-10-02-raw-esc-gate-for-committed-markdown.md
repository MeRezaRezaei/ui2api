You are an **L2 lane** in the ui2api repo at `/home/me/Documents/projects/ui2api`. **ONE narrow job: add one small gate and prove it bites.** Do exactly this and nothing else. Do NOT dispatch sub-agents. Do NOT refactor anything nearby.

## HARD RULES

1. **Every command carries a real timeout**: `timeout -k 5 300 <cmd>`. Exit 124 is a NAMED FAILURE you report.
2. **NEVER `git add -A`, never `git commit`.** `git add <one explicit path>` is allowed.
3. **DO NOT touch `package.json` or `README.md`** — registration is at fan-in. Report the file you created.
4. **Never believe a gate until you have watched it go red.**

## THE DEFECT, ALREADY MEASURED

A previous agent captured coloured terminal output into a committed markdown file. `.brain/PRODUCTION_READINESS.md` ended up with **two raw ANSI escape sequences embedded inside a table cell**. The consequence was worse than the corruption: a gate reading `/\((\d+)\)/` matched **nothing** through the invisible escapes and reported **"4.1 cites no parenthesised count any more — re-pin it"** — when the number was present and correct. **A correct number presented as a missing one**, instructing the next maintainer to re-pin something already right, which manufactures a second copy of the fact.

It is fixed. A follow-up lane then scanned **all 102 committed `.md` files** and found **zero** raw ESC bytes (`0x1b`) anywhere else, and zero textual escape notations. So the class currently has no live instance.

## WHY BUILD THE GATE ANYWAY — the argument you must preserve

This is deliberately **not** the GOAL 184 situation, and the difference matters. GOAL 184 declined a gate because *every* scoping that made it green also made a real finding invisible — false positives were unavoidable and would train people to ignore it. **Here the false-positive cost is zero:**

- A **raw** ESC byte (`0x1b`) inside a committed `.md` file is corruption, full stop. There is no legitimate case for one.
- The legitimate case — *documenting* an escape sequence — is written as **text** (`\x1b`, `\033`, `\u001b`), which is what this repo's own index does when it describes the fix. A raw-byte rule does not touch it.

So: a gate with no false-positive surface, over a corruption class with a **demonstrated** failure mode that produced a *misleading* diagnostic. That is cheap insurance, not a gate that cries wolf. Say this reasoning in your file header, and say plainly that the current instance count is ZERO so nobody later mistakes this for a gate guarding a live problem.

## WHAT TO BUILD

One small gate, in the repo's existing style, asserting that **no committed markdown file contains a raw ESC byte**. Two things it must do:
1. **Scan committed markdown** (`git ls-files '*.md'`), which is the corpus that matters — an untracked scratch file is not the risk.
2. **Scan RAW BYTES**, not decoded text — decoding is what let the corruption hide in the first place, and a decoder will happily normalise or drop an escape. Read each file as a buffer and test for byte `0x1b`. Note in a comment WHY raw bytes, because that is the non-obvious part and the next maintainer will otherwise "simplify" it back into the bug.

Put it in an existing doc-integrity test file if one is the natural home — `test/readiness-evidence-truth.test.ts` or `test/doc-numbers-truth.test.ts` both host doc gates. **Do not create a new test file unless neither fits**, and say which you chose and why.

## WHAT "DONE" MEANS

1. The gate passes on the repo as it stands (0 hits).
2. **It bites, proven by mutation.** Plant a raw ESC byte in a markdown file, run the gate, show it goes RED with the offending path and line; remove it, show green again. Report both numbers verbatim. A mutation that only edits the gate's own regex is not acceptable — the planted defect must be a real ESC byte in a real file.
3. Confirm the gate does **not** fire on the legitimate textual-notation case (this repo's own index describes the escape sequence in prose) — that negative direction is part of the proof.

## REPORT BACK (concise — this is what survives)

- which file you extended and why that one
- the planted-ESC mutation: before and after counts
- confirmation that the textual-notation case stays green
- anything about the design you think is wrong, said plainly rather than worked around
