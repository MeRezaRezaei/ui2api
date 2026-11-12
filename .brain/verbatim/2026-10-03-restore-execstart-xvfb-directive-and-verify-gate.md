You are child level **L2**. You own ONE artifact: restore one sentence in `/home/me/Documents/projects/ui2api/skills/ui2api-operate/SKILL.md` to its more useful form now that a gate false positive has been fixed.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`skills/ui2api-operate/SKILL.md`), start time, and that first action's timestamp.

## Background — why this small change is now possible
An earlier lane had to REWRITE a sentence in this skill. The original text quoted a systemd unit's real directive:

```
starts `Xvfb :99` in its `ExecStart`
```

It had been changed from the verbatim, more useful form because the machine gate `test/skills-truth.test.ts` tokenized the absolute path `/usr/bin/Xvfb` as an unregistered ROUTE and failed the file. That was a **false positive in the gate**, not a defect in the skill: an agent documenting a systemd unit must be able to quote that unit's `ExecStart` verbatim, and the cautious rewording is less useful to exactly the reader who needs it — someone about to copy the line into a unit file.

The gate has since been fixed. CHECK 2 now has an `isPathToken` helper: a route token that is a filesystem path is accepted when it has a known file extension, when its **first segment is a real directory on disk** (derived with `existsSync`, not a hand-typed root list), or when it is a scheme URI. The lane that fixed it stated explicitly: *"The sibling's reworded sentence is now unnecessary — they can restore `ExecStart=/usr/bin/Xvfb`."*

## Your task
Restore the verbatim `ExecStart=/usr/bin/Xvfb` form in that sentence, keeping the sentence's meaning otherwise intact (it explains that the display is hardcoded in the shipped units and that `UI2API_XVFB_DISPLAY` cannot change it — that explanation is CORRECT and must survive the edit).

Then confirm, with the real gate run, that:
- the restored file passes CHECK 2 — i.e. `/usr/bin/Xvfb` is now accepted as a path;
- **and that the gate did not simply stop checking routes.** Prove it still fires: under `/tmp/codeg-acp/`, build a scratch skill naming a fake route (`/nope-not-real`) and confirm the gate reports it. A gate that accepts everything is not a gate; if restoring the sentence turns out to require weakening CHECK 2, **do not make the edit** and report that instead.

## Rules
- Fix ONLY `skills/ui2api-operate/SKILL.md`. Do NOT edit `test/skills-truth.test.ts`, any other skill, `src/**`, `scripts/**`, `docs/**`, `AGENTS.md`, `package.json`, or `.brain/**` (except your registry line).
- Do NOT `git add`, commit, or push.
- Skill rules still bind you: frontmatter stays EXACTLY `name: ui2api-operate` + `description`; no bare counts; the contract line `Derive live state; never trust a count in this file.` stays verbatim; every code claim cites `path/file.ts`; every `UI2API_*` name must exist as a literal in `src/**` or `scripts/**`; every site id must resolve.
- Every command carries `timeout -k 5 <secs>`. Scratch under `/tmp/codeg-acp/` only; never mutate the real `skills/` files to test.

## Verify before reporting
1. `timeout -k 5 200 npx tsx --test test/skills-truth.test.ts` — all pass; report the real count (it was 18 at last measurement).
2. `timeout -k 5 30 grep -n "ExecStart=/usr/bin/Xvfb" skills/ui2api-operate/SKILL.md` — must match.
3. The gate still fires on a fake route: build a scratch skill in `/tmp/codeg-acp/` naming `/nope-not-real`, run the gate against the real tree, show it reported. Then clean up the scratch and confirm the real tree is untouched (`git status --short`).
4. `timeout -k 5 30 grep -c "Derive live state; never trust a count in this file." skills/ui2api-operate/SKILL.md` — 1.
5. Frontmatter — exactly `['name','description']`.
6. `timeout -k 5 30 grep -nE '[0-9]+ (packages|sites|capabilit|services)' skills/ui2api-operate/SKILL.md` — nothing.
7. `timeout -k 5 60 npm run check:verbatim 2>&1 | tail -1` — OK.
8. Confirm you changed only that one file: `git status --short`.

## Return
Terse: the before/after lines, the gate count, your proof the route check still fires, and each verification output. If the restore would require weakening the gate, say so and make no edit.
