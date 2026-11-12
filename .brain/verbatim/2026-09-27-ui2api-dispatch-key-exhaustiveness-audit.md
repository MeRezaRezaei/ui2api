READ-ONLY MEASUREMENT SUBTASK. Repo: /home/me/Documents/projects/ui2api. You may NOT edit ANY file in the repo. You may NOT run `git add`/`git commit`. You may NOT run the full test suite. Create throwaway scripts ONLY under /tmp/u2a-inv/slice-e/ (create it). Do NOT launch a browser. Do NOT start any daemon/server. BOUND EVERY command: `timeout -k 5 <secs> <cmd>`. Use `npx tsx` for TS.

## Scope: READ ONLY these files
- src/hub/api.ts, src/hub/ui.ts, src/hub/publish-contract.ts, src/hub/store.ts, src/hub/mirror.ts, src/hub/module-gate.ts, src/hub/server.ts, src/hub/runtime.ts, src/hub/serve.ts, src/registry/install.ts
(You may READ src/registry/package.ts, src/plugin/loader.ts, src/prompt/registry.ts, src/profile/profile.ts, src/cli.ts for authority, but do not edit anything.)

## Question
Find every `switch` statement, every `Record<...>` object literal, every plain keyed object literal, and every `if/else if` chain in those 10 files that a human keyed by an identifier (site id / capability id / package name / error code / file name / trust state / JSON shape). For EACH one:
1. file:line and the literal quoted verbatim.
2. The thing it DISPATCHES ON (what the runtime value can actually be) and where that value's full key space is AUTHORED.
3. Whether the key set is EXHAUSTIVE against the authority. MEASURE it — e.g. import the real type/enum/const and compare key sets programmatically with a /tmp tsx script, printing the symmetric difference. Quote real output.
4. MEASURED drift count.

Specific known candidates to cover (plus anything else you find):
- `src/hub/ui.ts:31` `esc()`'s `{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}` — a Record keyed by character; is it total over the regex `/[&<>"']/g`?
- `src/hub/ui.ts:9` CSS classes `.reviewed`/`.unreviewed` vs the `"reviewed"|"unreviewed"` union declared in `src/hub/store.ts:4` and `src/registry/install.ts:39` and `src/registry/package.ts:53`.
- `src/hub/module-gate.ts:46-83` `validatePublishedModule` — the classification chain (JSON-with-actions / JSON-without-actions / no-export / pass) vs the REAL loader classification in `src/plugin/loader.ts` (`loadPluginModule`, `loadPluginFromMap`) and the real dispatch in `src/hub/runtime.ts:33-36`. Is the gate's branch set the same as the runtime's branch set? MEASURE by classifying a set of inputs with BOTH the gate and the runtime's own classification logic. Quote output.
- `src/hub/runtime.ts:33` `Array.isArray(parsed.actions)` vs `src/hub/module-gate.ts:65` `Array.isArray((parsed as {actions?:unknown}).actions)` — same predicate? Any divergence (e.g. actions present but not an array, null module, empty-string module)? Enumerate the divergent inputs and MEASURE how many give a DIFFERENT verdict in the gate vs the runtime.
- `src/hub/api.ts:15-78` `createHubRouter`'s route dispatch (an if/else chain on method + pathname) — is it exhaustive/complete against the routes any OTHER file claims the hub has? Grep for callers and docs that name hub routes (`/api/packages`, `/review`, `/ui`, `/`). Report any route a doc or test names that this chain does NOT handle.
- `src/hub/publish-contract.ts:94-115` `PUBLISH_TEMPLATE_VALUES` — a `Record<string,string>` keyed by field. Is its key set equal to `PUBLISH_REQUIRED_FIELDS`? MEASURE programmatically (do not read-only-guess). Does the doc comment claim "A test pins that the value map covers every required field"? FIND that test by grepping test/ — file:line, and state whether it exists.
- `src/registry/install.ts:57-58` REQUIRED_FILES/OPTIONAL_FILES (report the literal + line; another agent measures drift, just report the key sets and any if/else around them).
- `src/hub/store.ts:4` the `PackageVersion` interface literal keys and `src/hub/store.ts:5` `RegistryIndex` — is `store.list()`'s return type at `src/hub/store.ts:59` (`{name,latest,trust,author}`) equal to the object it actually builds at line 61? MEASURE by reading the line and listing both key sets; check `src/hub/ui.ts:7` which consumes `p.name/p.latest/p.author/p.trust` — does ui.ts touch a key `list()` does not return, or a key the type omits?
- `src/hub/server.ts:18` the loopback host set `{HUB_BIND_HOST, "localhost", "::1"}` — is it exhaustive/consistent with the loopback set used elsewhere in the repo (`src/prompt/http.ts`, `src/runtime/wigolo.ts`)? Grep for loopback host lists repo-wide and MEASURE the set difference.

Quote real command/script output for every count. If a set agrees, say 0 drift plainly.
