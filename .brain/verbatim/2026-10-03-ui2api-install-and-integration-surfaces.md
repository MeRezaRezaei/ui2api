You are a bounded L2 research child. Read-only. You MUST NOT write or edit any file. Work dir: /home/me/Documents/projects/ui2api. Every command you run MUST be prefixed with `timeout -k 5 N` sized to the command (use 30 for greps/reads, 60 for anything heavier). No open-ended waits.

CONTEXT: I am writing a skill at skills/ui2api-operate/SKILL.md that teaches an AI agent to RUN ui2api and INTEGRATE it into its own agent runtime. I need EXACT facts about the install/generate/plugin integration surface so I do not invent a config block.

TASK — report these precisely, each with a `path/file.ts` cite and, where relevant, a verbatim quoted snippet:

1. `src/generator/generate.ts` and `src/generator/acp-template.ts` and `src/generator/skill-template.ts` (if it exists — check with `timeout -k 5 20 ls src/generator/`): what exactly is GENERATED. For the MCP server: what does the emitted server look like, what is its entry command (the exact argv / `node ...` / `npx` line a user would put in an MCP client config), what env vars does it read at runtime. For the ACP server: same. For the leaf per-host skill (`src/generator/skill-template.ts`): what is its name/filename/frontmatter shape. For `src/generator/lang-php.ts`: the generated PHP client class/file name and its constructor config keys.

2. Is there an EXISTING documented MCP client config block anywhere in the repo (README.md, docs/*.md, AGENTS.md, docs/ONBOARDING.md) that shows how to register a ui2api generated MCP server with an agent runtime? If yes, quote it VERBATIM and give the file:line. If no, say so plainly — I will then describe the argv shape only.

3. `src/registry/install.ts`: the CLI flags of `ui2api install` (read `src/cli.ts` for the actual flag parsing of the install subcommand), and what the write-gate refuses. Also read `src/registry/package.ts` only to confirm the `UI2API_VERSION` situation — I must NOT mention that name, just confirm whether it is a local const or an env var read.

4. `src/plugin/*` and the `plugin serve` subcommand in `src/cli.ts`: exact flags, and what it serves. Also `src/hub/*` briefly: what `hub` and `serve` subcommands do at a one-line level.

5. `src/cli.ts`: confirm these subcommand strings are actually present as literals (grep them) — `chrome`, `requirements`, `doctor`, `install`, `plugin`, `hub`, `serve`, `generate`, `promptd`, `prompt`, `remap`, `package`. Report which exist and their exact flag names where cheap to get. NOTE: `package` may be REFUSING LOUD per a write-truth gate — report what it does.

RETURN FORMAT: a compact bulleted report, facts + citations only, no preamble, no advice. If something is unknowable from the code, say `UNKNOWN` for it explicitly. Do not suggest improvements. Under 120 lines.
