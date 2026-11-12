You are an **L2 lane** in the ui2api repo at `/home/me/Documents/projects/ui2api`. **ONE narrow job. Do exactly this and nothing else.** Do NOT dispatch sub-agents. Do NOT refactor, extend, or improve anything you find nearby.

## HARD RULES

1. **Every command carries a real timeout**: `timeout -k 5 60 <cmd>` (small jobs — 60s is plenty). Exit 124 is a NAMED FAILURE you report, never a silent retry.
2. **NEVER `git add -A`, never `git commit`.**
3. **NO unit test may read the real machine** — `test/host-independence-gate.test.ts` fails CI on host-binary execs or `os.userInfo()`/`homedir()`.
4. **DO NOT touch `package.json` or `README.md`** — registration is done at fan-in. Report the file name you created.
5. If you conclude the job is already done, say so and stop. That is a valid result.

## THE JOB, IN ONE SENTENCE

**Find every committed markdown file in this repo that contains an embedded ANSI escape sequence (`ESC[`, byte `0x1b`), and report them.**

## WHY THIS IS A REAL DEFECT, SO YOU KNOW WHAT YOU ARE LOOKING FOR

An earlier agent captured coloured terminal output into a committed markdown
file. `.brain/PRODUCTION_READINESS.md` had two ANSI sequences embedded inside a
table cell, which made a regex gate silently stop matching and report **"4.1
cites no parenthesised count any more — re-pin it"** when the number was in fact
present and correct. **A correct number presented as a missing one** — the gate
instructed the next maintainer to re-pin something already right, which
manufactures a second copy of the fact. It has been fixed in that one file.

Nothing currently prevents a second occurrence.

## SCOPE — measure this, do not guess it

Search **all committed markdown** (`git ls-files '*.md'`), not just `docs/` or
`.brain/`. Report, for each hit:
- the file path and line number,
- the escape sequence found (e.g. `ESC[33m`),
- whether it is inside prose, inside a table cell, or inside a fenced code block.

**A fenced code block is the interesting case and you must distinguish it.** An
ANSI sequence shown deliberately as *documentation of an escape sequence* is
legitimate; one dumped from a terminal into prose or a table is corruption. Say
which is which — a report that cannot tell them apart is not finished.

Also report, as a separate line: the **total count of committed `.md` files you
scanned**, so the denominator is visible and the finding can be trusted as
complete rather than as a sample.

## WHAT "DONE" MEANS

A list. You are NOT fixing anything and NOT writing a test — that is a separate
lane. Your entire deliverable is the measurement above, plus one sentence on
whether the class looks like a one-off or a pattern (base it only on what you
measured, not on a hunch).

## REPORT BACK (concise — this is what survives)

- files scanned (the denominator)
- each hit: `path:line`, the sequence, and prose / table-cell / code-fence
- your one-sentence judgement, marked as a judgement
