You are an L2 agent in /home/me/Documents/projects/ui2api. Do EXACTLY the narrow read-only investigation asked. Do NOT edit any file. Do not run the test suite or build. Every command must carry a real timeout (`timeout -k 5 <secs> <cmd>`). You may spawn further L3 subagents if the surface splits, but your own output must be this report.

CONTEXT: this project exposes `POST /capability/<site>` with a free-text `capability` name in the JSON body. I am building a gate that pins the ABSTRACTION property "an external AI agent can drive these sites through an OpenAI-compatible socket with ZERO knowledge of ui2api internals", and I must decide whether the free-text `capability` name is a genuine internal-concept LEAK (a consumer could not guess it) or an intentional, documented extension point that should instead be PINNED to a bounded set of names.

MEASURE AND REPORT, with file:line citations for every claim:

1. The exact validation chain for the `capability` field on `POST /capability/<site>`: read `src/prompt/http.ts` around lines 920-960 and 1262-1320. State: what happens with (a) a missing capability, (b) an unknown capability for a site that HAS an installed registry package, (c) an unknown capability for a site that has NO installed registry package. Give the exact status codes and exact error shape (is it `{error: "capability is required"}` vs `{error:{code:"unknown_capability",...}}`?). Note the asymmetry if one exists.

2. After validation, how is `capability` used? Read `src/crompt/capability-dispatch.ts` and one or two runners in `src/capabilities/` (e.g. `youtube.ts`, `araprat.ts`, `gemini.ts`). Is the string used as (a) a switch/lookup key against a fixed set of declared capability ids, (b) passed into a DOM selector or arbitrary function name, or (c) something looser? Quote the decisive lines.

3. Where does the SET of legal capability names come from? Is it derivable at runtime from the installed package manifest (`capabilities/<id>/manifest.json` → `pkg.tools[].id`) for every dispatchable site, or only for some? Check `registryPackageFor` in `src/prompt/registry.ts` and count how many sites are in `CAPABILITY_DISPATCH` (exported from `src/prompt/capability-dispatch.ts`) versus how many have a `capabilities/<id>/manifest.json` on disk. Give both numbers and how you measured them.

4. Is `unknown_capability` or `site_not_dispatched` documented in any shipped doc (README.md, AGENTS.md, docs/*.md)? Name the file:line for each hit, or state clearly that a doc has no hit.

5. Verdict, one paragraph: is the free-text `capability` field (a) a genuine leak of the DOM/capability-runner layer, (b) an intentional extension point whose safety rests on a manifest-declared bounded set, or (c) a mix — and if (c), exactly which sites are which. Support the verdict with the citations above, not with opinion.

RETURN only that report. No code, no edits, no recommendations beyond the verdict paragraph.
