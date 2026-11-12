READ-ONLY friction hunt in the TypeScript repo /home/me/Documents/projects/ui2api. Repo root: /home/me/Documents/projects/ui2api.

CHILD LEVEL: L2. You owe ONE thing: a ranked list of findings. Do NOT edit any file, do NOT commit, do NOT spawn agents.

LENS: INPUT VALIDATION AND PARSE SAFETY at every boundary where external or on-disk data enters
the system. Hunt for:
- JSON.parse / YAML / lockfile / manifest / recipe / snapshot parsed WITHOUT a try/catch or without a
  shape check, where malformed input would throw deep inside unrelated code
- a value read from a JSON file and used as a path, a URL, a shell argument, or an env lookup without
  validation
- zod/schema validation present on ONE write path but missing on another that reaches the same sink
- a numeric field coerced with Number()/parseInt() and then used without an isFinite/NaN check
- an array assumed present (arr.map / arr.length / for..of) on data that could be a scalar or absent
- prototype-pollution shaped assignment from parsed JSON into a plain object (obj[key] = value where
  key comes from input, especially __proto__ / constructor / prototype)
- unbounded array/object growth driven by input size (a per-key map with attacker-controlled keys)

Key places: src/registry/install.ts, src/registry/package.ts, src/hub/api.ts, src/hub/store.ts,
src/hub/mirror.ts, src/runtime/session-store.ts, src/runtime/profile-ingest.ts, src/plugin/*.ts,
src/generator/*.ts, src/prompt/registry.ts, and every JSON read in src/.

METHOD: grep for JSON.parse and readFileSync(...JSON.parse) and trace each one to whether its result is
shape-checked before use. Quote the code. For the top 3, state the concrete malformed input and the
resulting failure (crash / wrong answer / partial write).

ALREADY FIXED — do NOT re-report these, but DO verify and say so in one line each:
src/registry/safe-segment.ts assertSafePackageSegment (the shared package-segment gate, now used by
the hub store, the registry install AND cmdHubPublish's host); GOAL 49/50 session-write truth gate
(snapshotHasAuth refuses zero-auth snapshots before writing); GOAL 65 install write-gate (every
fetched JSON validated before any file lands); validatePublishedModule in the hub publish path;
validManifestCapability / validateSnapshotShape / validStoredAccount shape gates.

FOR EACH FINDING report exactly:
1. file:line
2. the exact quoted code
3. the concrete malformed input and the resulting failure
4. whether an existing gate covers it (name it if so)
5. cheapness of fix + the gate that would keep it fixed

RANK by blast_radius x likelihood x cheapness, WORST FIRST. If a boundary is genuinely clean, say so.
Max 350 words.
