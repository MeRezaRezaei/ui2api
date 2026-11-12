You are child level **L2**. You own ONE artifact: the `UI2API_POOL_MIN` / `UI2API_POOL_MAX` rows in the environment-knob table of `/home/me/Documents/projects/ui2api/AGENTS.md`. Fix them, or prove the report wrong.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`AGENTS.md` pool rows), start time, and that first action's timestamp.

## Context — and a correction you should know about
This repo spent two rounds treating "what does `--pool-min 0` mean?" as an **undecidable
AMBIGUOUS** question, deliberately leaving it for the operator. **That was wrong, and reading
the code settles it.** `src/prompt/pool.ts:502-504`:
```ts
const envMin = Number(process.env.UI2API_POOL_MIN);
const min = opts.min ?? (Number.isFinite(envMin) && envMin >= 1 ? Math.floor(envMin) : 1);
this.min = Math.max(1, min);
```
So `0` already means **"auto / unset → the default"** on the env path (`0 >= 1` is false → `1`), and the flag path reaches the same place because `--pool-min 0` parses to `undefined` via `Number(x) || undefined`. **Both paths already agree; the floor is 1.** The question was never open — it was un-read.

## The actual defect
Both rows currently have the bare purpose `warm-pool size (promptd)` and a `—` default,
which is the **least informative cell in the table**. A reader cannot tell:
- the pool warms pages in the background and `min` is a floor, not a target;
- **`0` does not mean "zero pages" — it means auto/default**, which is the opposite of what
  the number suggests and is exactly the kind of thing an operator types and gets surprised by;
- the effective floor is **1**, not 0 (`Math.max(1, min)`);
- `UI2API_POOL_MAX` defaults to a **computed** value, not a constant — read `resourceMax()` in `pool.ts` and state the real rule (a function of available memory, capped, with a floor) rather than inventing a number;
- `UI2API_POOL_MAX` is additionally floored at `this.min`, so `--pool-max` below `--pool-min` is silently raised — a real, currently-undocumented interaction.

## Rules
- Fix ONLY those rows in `AGENTS.md`. Do NOT touch any other row, `src/**`, `test/**`, `docs/**`, `skills/**`, `package.json`, or `.brain/**` (except your registry line).
- **Do NOT "fix" `pool.ts`.** If you find a genuine defect in the code — e.g. `--pool-max 2 --pool-min 5` being silently raised with no message — **report it**; changing behavior is out of scope.
- Read `test/ci-contract-knob-cites.test.ts` first — it parses this table, and `UI2API_POOL_MIN`/`UI2API_POOL_MAX` are cited as **bare-path cells** (they are read in more than one place, so a single line number would be a lie). Preserve that shape.
- `UI2API_POOL_MIN` appears once in `src/cli.ts` and once in `src/prompt/pool.ts`; state both read sites if that is what you find.
- Keep the table's Markdown structure byte-compatible — the gate parses it. Match neighbouring rows' prose style.
- Every command carries `timeout -k 5 <secs>`. Scratch under `/tmp/codeg-acp/` only.

## Verify before reporting
1. `timeout -k 5 30 sed -n '500,506p' src/prompt/pool.ts` — the `0`-means-auto evidence.
2. `timeout -k 5 30 grep -n "resourceMax" -A 12 src/prompt/pool.ts` — the real `max` rule; quote what you documented.
3. `timeout -k 5 180 npx tsx --test test/ci-contract-knob-cites.test.ts` — must pass; report the real count AND the disclosed drift/bare-cell figures (they are expected to move if your cite changes).
4. `timeout -k 5 180 npx tsx --test test/knob-effect-truth.test.ts` — must pass (it reads these rows' honesty markers).
5. `timeout -k 5 180 npx tsx --test test/doc-numbers-truth.test.ts` · `test/prod-supervision-truth.test.ts` — must pass.
6. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` and `check:verbatim:goals 2>&1 | tail -1` — OK.
7. Confirm the rows still parse: pipe count matches neighbours.

## Return
Terse: before/after of both rows; the evidence for every claim you added (especially the `0`=auto rule and the computed `max`); any code defect found (reported, not fixed); each verification output; and whether you touched the test and why.
