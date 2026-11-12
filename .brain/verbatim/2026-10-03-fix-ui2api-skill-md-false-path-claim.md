You are child level **L2**. You own ONE artifact: one false factual claim in `/home/me/Documents/projects/ui2api/skills/ui2api/SKILL.md`. Fix it, or prove the report wrong.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`skills/ui2api/SKILL.md`), start time, and that first action's timestamp.

## Context
`skills/ui2api/SKILL.md` is the ENTRY-POINT skill of a tracked family that teaches an AI agent to USE ui2api. It is deliberately count-free, cites every claim as `path/file.ts`, and carries the exact contract line `Derive live state; never trust a count in this file.` A machine gate (`test/skills-truth.test.ts`) enforces that shape. Read the file and `skills/README.md` before editing.

## THE DEFECT (HIGH) — a false path claim, around line 36
The skill tells the reader to look for a per-site leaf skill at `skills/ui2api-<host>/SKILL.md`.

**That directory can never exist.** The generator writes its per-host `SKILL.md` + `skill-loader.mjs` to `sites/<host>/server/`, not into `skills/`. Evidence the verifier gathered: `src/generator/generate.ts` resolves the output to `resolve(root, "server")`, and `grep -rn '"skills"' src/` returns nothing.

**Worse, the family contradicts itself:** `skills/ui2api-operate/SKILL.md` already states the CORRECT path (`server/SKILL.md`). Two skills disagreeing about the same path is exactly the rot this family exists to prevent.

**Required fix:** correct the path to where the generator actually writes, verify that in `src/` yourself before editing, and keep the surrounding sentence's intent (an agent needing one host's tools in detail should follow the pointer). If the correct destination is a GENERATED, gitignored path, say so explicitly — an agent must not go looking for a committed file that is build output. Do not invent a `skills/ui2api-<host>/` convention.

## Rules
- Fix ONLY `skills/ui2api/SKILL.md`. Do NOT edit `skills/ui2api-operate/SKILL.md`, `skills/ui2api-chat/SKILL.md`, `skills/ui2api-capabilities/SKILL.md`, `skills/README.md`, `test/`, `docs/`, `package.json`, or `scripts/`. (Sibling agents own those.)
- Do NOT `git add`, commit, or push.
- The gate's rules still bind you: frontmatter stays EXACTLY `name: ui2api` + `description`; no bare counts; the contract line stays verbatim; every code claim cites `path/file.ts`; every site id you mention must resolve to a real `capabilities/<id>/` dir or a `BUILTIN_PROFILES` key.
- If your fix introduces a new route token, it must be a route the daemon really registers. If it introduces a `UI2API_*` name, it must exist as a literal in `src/**` or `scripts/**`.
- Every command carries `timeout -k 5 <secs>`. Scratch under `/tmp/codeg-acp/` only.

## Verify before reporting
1. `timeout -k 5 30 grep -n "server/SKILL.md\|skill-template" src/generator/generate.ts src/generator/skill-template.ts` — show where the generated skill actually lands.
2. `timeout -k 5 180 npx tsx --test test/skills-truth.test.ts` — must be 13/13.
3. `timeout -k 5 30 grep -nE 'skills/ui2api-<host>' skills/ui2api/SKILL.md` — must print nothing.
4. `timeout -k 5 30 grep -c "Derive live state; never trust a count in this file." skills/ui2api/SKILL.md` — must be 1.
5. `timeout -k 5 30 python3 -c "import re;t=open('skills/ui2api/SKILL.md').read();print(re.findall(r'^([a-z_]+):',t.split('---')[1],re.M))"` — exactly `['name','description']`.
6. `timeout -k 5 30 grep -nE '[0-9]+ (chat models|packages|verified sites|builtins)' skills/ui2api/SKILL.md` — nothing.
7. `timeout -k 5 60 npm run check:verbatim 2>&1 | tail -1`.

## Return
Terse: the exact before/after lines, your evidence for the correct path, and each verification output.
