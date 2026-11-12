READ-ONLY MEASUREMENT SUBTASK. Repo: /home/me/Documents/projects/ui2api. You may NOT edit ANY file in the repo. You may NOT run `git add`/`git commit`. You may NOT run the full test suite. Create throwaway scripts ONLY under /tmp/u2a-inv/slice-d/ (create it). Do NOT launch a browser. Do NOT start any daemon/server. BOUND EVERY command: `timeout -k 5 <secs> <cmd>`.

## Question: is the hub uplink's `"latest"` sentinel DEAD or REACHABLE?
Facts already established (read these to confirm, do not take on faith):
- `src/hub/mirror.ts:43` — the ONLY writer into the community mirror writes `<work>/<pkg.name>/<pkg.version>.json`.
- `src/hub/api.ts:84` — the uplink fetches `${registryUrl}/${name}/${version ?? "latest"}.json`.

## Deliver
1. REPO-WIDE grep for the literal string `latest.json` across `src/`, `scripts/`, `test/`, `capabilities/`, `docs/`, `sites/`, and any other top-level dir. Report EVERY hit with file:line and the surrounding line. State the total count.
2. Grep for every place a `<name>/<version>.json` path into the mirror/registry is CONSTRUCTED or CONSUMED (search for `registryUrl`, `pushToMirror`, `UI2API_REGISTRY_REPO`, `UI2API_REGISTRY_URL`, `raw.githubusercontent`). file:line each.
3. Grep for `version ?? "latest"`, `"latest"`, `latest:` across `src/hub/` and `src/registry/` — file:line each, with the line quoted.
4. VERDICT: can `latest.json` ever be produced by any writer in this repo? Can it ever be produced by the ONLY mirror writer (`pushToMirror`) — i.e. is there ANY call site that passes `pkg.version === "latest"`? Prove it by finding every call site of `pushToMirror` and showing what `version` value flows in. If a caller could pass the string "latest", say so; if no caller does, say so with the call-site evidence.
5. The CONSEQUENCE: trace `src/hub/api.ts` GET `/api/packages/:name` (no version) -> `store.get(name, undefined)` -> `uplink(store, registryUrl, name, undefined)`. Confirm with quoted lines what happens for a package that IS in the mirror but NOT in the local store, and for one that is in NEITHER. Report the exact HTTP status/body for each case.
6. If a registry operator WERE to publish a `latest.json` alias, would the uplink's other code handle it? Look at `src/hub/api.ts:90` `store.save(name, data.manifest.version, ...)` — is the name passed to save the URL name or the manifest's own name? Read the line and report exactly.

Quote real command output for every count. If a count is 0, say 0 plainly.
