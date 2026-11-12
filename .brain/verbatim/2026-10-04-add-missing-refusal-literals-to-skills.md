You are child level **L2**. You own ONE artifact: add the missing refusal literals to three skill files so a new gate goes green. **Do NOT touch the gate** — it is correct and it is telling you the truth.

## FIRST ACTION
Append a registration line to the tail of `/home/me/Documents/projects/ui2api/.brain/agent-registry.md`: agent id, LEVEL (L2), rung (EXECUTE), parent (L0), artifact (`skills/**` refusal literals), start time, and that first action's timestamp.

## MANDATORY WRITE DISCIPLINE
Six agents have died on nearby slices by building everything in context before writing. **One skill at a time**: edit, run `npx tsx --test test/skills-truth.test.ts test/skills-refusal-truth.test.ts`, then the next skill.

## The gate you are satisfying
`test/skills-refusal-truth.test.ts` derives **11 refusal seams** from `src/` and requires: **if a skill names a refusal-emitting command/flag/env, the skill must carry that refusal's literal anchor text.** It currently reports **8 missing literals**. It is RED on purpose until you fix this.

## The exact 8 gaps — from the gate's own output
| skill | missing literal | why it needs it |
|---|---|---|
| `skills/ui2api/SKILL.md:67` | `refusing to bind the ACP server to` | names `UI2API_ACP_BIND`, says a wider bind "refuses", never quotes the sentence |
| `skills/ui2api/SKILL.md` | `profile file` | names `--site`; `--site` + a mismatched profile-file id throws |
| `skills/ui2api-chat/SKILL.md` | `profile file` | same — names `--site` |
| `skills/ui2api-operate/SKILL.md:150,234,238` | `refusing to bind the ACP server to` | names the knob 3×, says "REFUSED", no literal |
| `skills/ui2api-operate/SKILL.md:169,174` | `publish-refused:` | documents `hub publish`; both refusal paths unnamed |
| `skills/ui2api-operate/SKILL.md:170,231` | `ui2api hub run --port` | lists `--port` beside `hub run`, never says it needs `--acp` |
| `skills/ui2api-operate/SKILL.md` | `action-map is untrusted` | documents serving a generated server / `--trust` |
| `skills/ui2api-operate/SKILL.md` | `profile file` | names `--site` |

**Verify each anchor against `src/` yourself before writing it** — read the seam the gate names (`src/agent/acp.ts` `resolveAcpBindHost`, `src/profile/profile.ts` `resolveProfileWithOverride`, `src/cli.ts` `cmdHubPublish`, `cmdServe`, `needsCompanionRefusal`) and quote the real sentence. **Never paste an anchor you have not seen in the source.**

## How to add each one — the rule that makes this worth doing
**An agent must be able to RECOGNIZE the error it is looking at.** A skill that says "this
refuses" teaches nothing when the refusal prints a specific sentence. So for each: name the
command or flag, say under what condition it refuses, and **quote the literal anchor** so the
agent can match it against real output. Prefer one tight table row per refusal over prose.

## HARD CONSTRAINTS — the other gate still binds you
`test/skills-truth.test.ts` (18 tests) must stay green:
- frontmatter stays EXACTLY `name` + `description`; `name` equals the directory name;
- **no bare counts** about the surface;
- the contract line `Derive live state; never trust a count in this file.` stays **verbatim** in each file;
- every code claim cites `path/file.ts` (line numbers are allowed but the file must be right — 16 cites had drifted last round, so prefer citing the file and, where you do give a line, verify it);
- every `UI2API_*` name must exist as a literal in `src/**` or `scripts/**`; every route must be registered; every site id must resolve.
- Keep the house style: telegraphic, tables over prose, no fluff. **These files are read by an agent under time pressure.**

## Rules
- Fix ONLY files under `skills/`. **Do NOT edit `test/skills-refusal-truth.test.ts`** — if you believe the gate is wrong or over-firing, **report it** rather than weakening it. A gate that misfires gets skipped; if it fires on something legitimate, that is a finding for me.
- Do NOT edit `src/**`, `AGENTS.md`, `package.json`, `docs/**`, or any other test.
- Do NOT commit or push.
- **NEVER fabricate a round trip.** You are transcribing refusal text from source, not running anything. If you run a command to see a refusal for real, say so; otherwise state the anchors are read from source.
- Every command carries `timeout -k 5 <secs>`.

## Verify before reporting
1. `timeout -k 5 200 npx tsx --test test/skills-refusal-truth.test.ts` — **all pass**; report the count.
2. `timeout -k 5 200 npx tsx --test test/skills-truth.test.ts` — 18/18 still.
3. `timeout -k 5 200 npx tsx --test test/doc-numbers-truth.test.ts` · `test/knob-effect-truth.test.ts` · `test/assertions-are-counted.test.ts` — pass, real counts.
4. **For each of the 8 anchors: show the source line you copied it from**, and confirm the skill now contains it.
5. `timeout -k 5 90 npm run check:verbatim 2>&1 | tail -1` — OK.
6. `timeout -k 5 30 git diff --stat` — only `skills/`.

## Return — terse
1. Gate result before → after.
2. A table: skill, anchor added, the `file:line` you copied it from, and one line on what an agent can now RECOGNIZE that it couldn't before.
3. Whether you ran anything or read it all from source — be explicit.
4. Any place the gate fired and you think it is wrong (reported, not weakened).
5. Each verification output.

Do not end mid-sentence.
