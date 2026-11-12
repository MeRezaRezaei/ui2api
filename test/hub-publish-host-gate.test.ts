import { test as t, describe as d } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createServer, type Server } from "node:http";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { RegistryStore, assertSafePackageSegment } from "../src/hub/store.js";
import { createHubRouter } from "../src/hub/api.js";

/**
 * GOAL 238: `ui2api hub publish <host>` turned `host` into filesystem paths with
 * NO gate at all, at three seams.
 *
 * WHAT THIS IS NOT — it is not the "publish sends the display name" defect that was
 * reported. `cmdHubPublish` reads the `metadata.json` that `buildPackage` ITSELF
 * WROTE into its private staging root (src/cli.ts:1143), and `buildPackage` stamps
 * `name: \`ui2api-site-${host}\`` (src/registry/package.ts:85). MEASURED end to end
 * through the real `buildPackage` -> real `RegistryStore` -> real router: that body
 * answers `200 {"ok":true}` and lands on disk. A display-name body IS genuinely
 * refused by the store's segment gate — also measured, 400 `invalid package name`
 * — but this CLI never sends one. `test/hub-body-cap.test.ts` documents that same
 * assumption in its fixture comment; the fixture is still a correct fixture (a
 * safe segment is required either way), it just was never evidence about this CLI.
 *
 * WHAT IS REAL, and reproduced here: `host` reached `resolve()` unvalidated, so
 * `hub publish ../../evil` read an action-map from outside `sites/` and committed
 * its metadata.json + action-map.json pair outside `<dataDir>/packages` — with
 * `pkgRoot` DEFAULTS to `<cwd>/data`, the LIVE session vault.
 *
 * WHY THE CALLER IS FIXED AND NOT THE GATE: GOAL 121 (hub store) and GOAL 113
 * (registry install) both wrote their rule into `src/registry/safe-segment.ts` so
 * the seams could not drift. Those gates are UNCHANGED. Loosening the shared
 * allowlist so this one caller could pass `../..` would trade a proven
 * path-traversal defence for a cosmetic fix. `host` names a directory under
 * `sites/`, so one safe segment is the correct spelling; this is the third seam
 * taking the SAME definition.
 *
 * Both directions are pinned against the real CLI, spawned as a child:
 *   1. a safe host still publishes, and the name the REAL store ends up holding
 *      proves the CLI sent a safe SEGMENT rather than a display string (the
 *      CONTRACT, not today's happy path);
 *   2. an unsafe host is refused by name and writes nothing outside its data dir
 *      EVEN WHEN THE HUB ANSWERS 200 — the load-bearing half, because against the
 *      real store a traversal name is already refused at the PUT, so a
 *      200-answering hub is the only configuration in which removing the caller
 *      gate would let the escape complete.
 */
const REPO = resolve(fileURLToPath(new URL("..", import.meta.url)));
const SANDBOX = mkdtempSync(join(tmpdir(), "ui2api-publish-gate-"));
/** Two levels deep so a `../../evil` host escapes the child's cwd but never
 *  leaves SANDBOX — the escape is proven without writing outside our own tree. */
const WORK = join(SANDBOX, "deep", "nest");
const HOST = "demo-site";

const REAL_ACTION_MAP = readFileSync(resolve(REPO, "sites/action-map.json"), "utf8");

/** A cwd holding `sites/<siteId>/action-map.json` — the read `buildPackage` does at
 *  src/registry/package.ts:78, derived from `process.cwd()`, so the child must run
 *  from a tree this test owns. */
function seedSite(dir: string, siteId: string): void {
  mkdirSync(join(dir, "sites", siteId), { recursive: true });
  writeFileSync(join(dir, "sites", siteId, "action-map.json"), REAL_ACTION_MAP);
}

/**
 * `process.execPath` plus the tsx loader BY ABSOLUTE PATH: these tests run the
 * child from a temp cwd, where a bare `--import tsx` would resolve against that
 * cwd rather than this repo. Bounded per the GOAL 102 rule — a hung child is a
 * named failure, not a silent file-level drop.
 */
function runCli(args: string[], cwd: string, env: NodeJS.ProcessEnv = {}): { status: number; output: string } {
  const r = spawnSync(
    process.execPath,
    ["--import", resolve(REPO, "node_modules/tsx/dist/loader.mjs"), resolve(REPO, "src/cli.ts"), ...args],
    { cwd, encoding: "utf8", timeout: 120_000, env: { ...process.env, ...env } },
  );
  if (r.error) throw r.error;
  return { status: r.status ?? -1, output: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

/** The REAL hub — the real router over the real store, so the store's own segment
 *  gate decides rather than a stub answering whatever it is told. */
function startRealHub(dataDir: string): Promise<{ server: Server; port: number }> {
  const router = createHubRouter(new RegistryStore(dataDir), { token: "t", registryUrl: "http://none" });
  const server = createServer(router);
  return new Promise((res) =>
    server.listen(0, "127.0.0.1", () => res({ server, port: (server.address() as { port: number }).port })),
  );
}

/** A hub that accepts EVERYTHING. It models the stale / older / third-party hub
 *  reachable via `UI2API_HUB_URL`, which the caller cannot assume is the current
 *  gated build. */
function startAcceptingHub(): Promise<{ server: Server; port: number }> {
  const server = createServer((req, res) => {
    req.resume();
    req.on("end", () => {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true }));
    });
  });
  return new Promise((res) =>
    server.listen(0, "127.0.0.1", () => res({ server, port: (server.address() as { port: number }).port })),
  );
}

/** Every FILE under `root`, recursively, sorted — so "nothing was written" is an
 *  assertion about the whole tree, not one guessed path. */
function tree(root: string): string[] {
  if (!existsSync(root)) return [];
  const out: string[] = [];
  for (const e of readdirSync(root, { withFileTypes: true })) {
    const p = join(root, e.name);
    if (e.isDirectory()) out.push(...tree(p));
    else out.push(p);
  }
  return out.sort();
}

d("GOAL 238: hub publish gates its `host` identifier at the caller", () => {
  t("a safe host still publishes, and the store holds a SAFE SEGMENT name (the contract)", async () => {
    const work = join(WORK, "ok");
    const dataDir = join(work, "data");
    const hubData = join(work, "hubdata");
    mkdirSync(work, { recursive: true });
    seedSite(work, HOST);
    const { server, port } = await startRealHub(hubData);
    try {
      const { status, output } = runCli(["hub", "publish", HOST, "--data-dir", dataDir], work, {
        UI2API_HUB_URL: `http://127.0.0.1:${port}`,
        UI2API_HUB_TOKEN: "t",
      });
      assert.equal(status, 0, `a valid publish was refused (${status}): ${output}`);

      // THE LOAD-BEARING ASSERTION. This name is whatever the CLI sent and the REAL
      // store's segment gate accepted. Re-send a display string and the store
      // refuses it 400, the CLI exits 1, and this fails.
      const listed = new RegistryStore(hubData).list();
      assert.equal(listed.length, 1, `expected one published package, got ${JSON.stringify(listed)}`);
      assert.equal(listed[0].name, `ui2api-site-${HOST}`);
      assert.doesNotThrow(
        () => assertSafePackageSegment("name", listed[0].name),
        "the published name must be one safe path segment",
      );

      // And the pair really landed inside the data dir the flag named.
      assert.ok(existsSync(join(dataDir, "packages", HOST, "metadata.json")));
      assert.ok(existsSync(join(dataDir, "packages", HOST, "action-map.json")));
    } finally {
      server.close();
    }
  });

  t("an unsafe host is refused by name and writes NOTHING — even against a hub that answers 200", async () => {
    const host = "../../evil";
    const work = join(WORK, "traversal");
    const dataDir = join(work, "data");
    mkdirSync(work, { recursive: true });
    seedSite(work, HOST);
    // Plant the analysed site exactly where the traversal READ would reach, so the
    // only thing that can stop the publish is the gate under test. Geometry, derived
    // not guessed: buildPackage reads `resolve(sitesRoot, host, "action-map.json")`
    // and commits to `resolve(dataDir, "packages", host)`, and those are two
    // DIFFERENT escape targets for this host —
    //   read   -> <WORK>/evil        (two levels above <work>/sites)
    //   commit -> <work>/evil        (two levels above <work>/data/packages)
    // Both escape the cwd; neither leaves SANDBOX.
    const readTarget = join(WORK, "evil");
    mkdirSync(readTarget, { recursive: true });
    writeFileSync(join(readTarget, "action-map.json"), REAL_ACTION_MAP);

    const before = tree(SANDBOX);
    const { server, port } = await startAcceptingHub();
    try {
      const { status, output } = runCli(["hub", "publish", host, "--data-dir", dataDir], work, {
        UI2API_HUB_URL: `http://127.0.0.1:${port}`,
        UI2API_HUB_TOKEN: "t",
      });

      assert.notEqual(status, 0, `a traversal host was ACCEPTED (exit ${status}): ${output}`);
      assert.match(output, /invalid package host/, "the refusal must be the named segment gate, not an incidental error");
      assert.match(output, /\.\.\/\.\.\/evil/, "the refusal must name the offending host");

      // NOTHING was written anywhere in the tree — neither the read target (no
      // metadata.json committed beside it) nor the commit target under <work>.
      // Snapshot-compared over the WHOLE sandbox, so a partial write at a path this
      // test did not enumerate still fails.
      assert.deepEqual(tree(SANDBOX), before, `a refused publish wrote into the tree: ${JSON.stringify(tree(SANDBOX).filter((f) => !before.includes(f)))}`);
      assert.equal(existsSync(join(work, "evil")), false, "the pair was committed to the traversal target");
      assert.equal(existsSync(dataDir), false, "a refused publish created its data dir");
    } finally {
      server.close();
    }
  });
});

/**
 * The real-data check the original diagnosis got wrong, pinned so it cannot rot
 * again: across every `capabilities/<id>/metadata.json` in this repo the SAFE
 * identifier is `siteId` (equal to the directory name) and `name` is the DISPLAY
 * string — and every display string is exactly what the store's segment gate
 * refuses. So `ui2api-site-<siteId>` is not a convenient spelling, it is the only
 * spelling of the identifier the store will accept.
 */
d("GOAL 238: real package metadata — siteId is the safe id, name is the display string", () => {
  const capsDir = resolve(REPO, "capabilities");
  const metas = readdirSync(capsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && existsSync(join(capsDir, e.name, "metadata.json")))
    .map((e) => ({
      dir: e.name,
      meta: JSON.parse(readFileSync(join(capsDir, e.name, "metadata.json"), "utf8")) as { siteId?: string; name?: string },
    }));

  t("the corpus is the real one, and every siteId yields a store-acceptable package name", () => {
    assert.ok(metas.length >= 10, `expected the real corpus, found only ${metas.length} metadata.json files`);
    for (const { dir, meta } of metas) {
      const siteId = meta.siteId ?? "";
      assert.equal(siteId, dir, `metadata.siteId must equal its directory name (${dir})`);
      assert.doesNotThrow(
        () => assertSafePackageSegment("name", `ui2api-site-${siteId}`),
        `the publish path's derived name for "${siteId}" is not a safe segment`,
      );
    }
  });

  t("every real DISPLAY name is refused by that same gate — which is why the caller must send the id", () => {
    for (const { dir, meta } of metas) {
      assert.throws(
        () => assertSafePackageSegment("name", meta.name),
        /invalid package name/,
        `"${dir}" display name ${JSON.stringify(meta.name)} unexpectedly passed the segment gate`,
      );
    }
  });
});

t.after(() => { rmSync(SANDBOX, { recursive: true, force: true }); });