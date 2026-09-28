import { test as t, describe as d } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/**
 * GOAL: the rollback path written by the agent that added it restores the
 * PREVIOUS RELEASE but does not REBUILD it — and the rollback point is a bare
 * source tree, because the preserve rsync excludes `dist/` and `node_modules/`
 * (the same excludes the deploy rsync uses). So the FIRST real rollback would
 * have produced:
 *
 *     mv /opt/ui2api /opt/ui2api.broken      # broken tree aside
 *     rsync rollback/ -> /opt/ui2api/        # source only: no node_modules, no dist
 *     systemctl restart ui2api-api.service   # ...which cannot start
 *
 * "Restored, still broken" is the worst outcome a rollback can have: it looks
 * like recovery, so the operator believes the service is back. A rollback that
 * does not run the same `npm ci` + `npm run build` the stage path runs is not a
 * rollback, it is a second outage with better log output.
 *
 * This gate is PURE STATIC TEXT analysis of deploy.sh — no systemd, no root, no
 * /opt, no real deploy — so it runs on CI. It pins:
 *   - the restore path BUILDS, not just copies, and asserts the build artifact
 *     (`dist/cli.js`) before anything is pointed at the tree;
 *   - the rebuild is BOUNDED (a hung restore is a named outcome, not a hang);
 *   - the restore CANNOT re-enter itself — no loop construct, no self-call, no
 *     re-exec of the script inside the restore;
 *   - every rsync still excludes `data/` AND is followed by a vault-absence
 *     assertion, on BOTH the stage and the restore path;
 *   - every BUILD invocation is bracketed by a vault-absence assertion (npm ci
 *     is the one step that writes into the tree from the network);
 *   - a failure still exits nonzero, and the loud OK/UNPROVEN/FAILED verdicts
 *     all survive;
 *   - a failed rebuild refuses to restart a half-built tree.
 *
 * Every guarantee is proven by a MUTATION RED: mutate the real text, assert the
 * checker then REFUSES it. A gate that cannot go red is a gate nobody reads.
 */

const DEPLOY_SH = fileURLToPath(new URL("../scripts/ops/deploy.sh", import.meta.url));
const realText = readFileSync(DEPLOY_SH, "utf8");

type Violation = { id: string; why: string };

/** The `rollback() { ... }` function body — the restore path, in isolation. */
function rollbackBody(text: string): string {
  return text.match(/^rollback\(\) \{[\s\S]*?^\}/m)?.[0] ?? "";
}

/**
 * Every rsync invocation, as text, taken LINE BY LINE: from `rsync -a` through
 * the last line before the continuation backslashes stop. Each is audited on
 * its own — a guarantee that only checks "some rsync excludes data/" is
 * satisfied by the three safe ones while the fourth leaks the vault.
 *
 * Deliberately line-based rather than regex-to-`; then`: an earlier version ran
 * past the end of the command and swallowed the very assertions that follow it,
 * which made the per-rsync audit report a violation on the CORRECT text.
 */
function rsyncInvocations(text: string): string[] {
  const out: string[] = [];
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (!/^\s*(if ! )?rsync -a/.test(lines[i])) continue;
    const cmd: string[] = [lines[i]];
    while (cmd[cmd.length - 1].trimEnd().endsWith("\\") && i + 1 < lines.length) {
      cmd.push(lines[++i]);
    }
    out.push(cmd.join("\n"));
  }
  return out;
}

/** Each `npm ci` / `npm run build` line, as text. */
function buildInvocations(text: string): { start: number; end: number; text: string }[] {
  const out: { start: number; end: number; text: string }[] = [];
  const re = /npm ci --no-audit --no-fund && npm run build/g;
  for (const m of text.matchAll(re)) out.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
  return out;
}

/** The vault-absence assertions: `[[ -e "<something>/data" ]]`. */
function vaultAssertions(text: string): { start: number; end: number }[] {
  const out: { start: number; end: number }[] = [];
  const re = /\[\[ -e "\$[A-Z_]+\/data" \]\]/g;
  for (const m of text.matchAll(re)) out.push({ start: m.index, end: m.index + m[0].length });
  return out;
}

/** Every gate the real deploy.sh must satisfy. Returns [] when clean. */
function checkDeploy(text: string): Violation[] {
  const v: Violation[] = [];
  const has = (re: RegExp) => re.test(text);
  const need = (id: string, why: string, ok: boolean) => {
    if (!ok) v.push({ id, why });
  };

  const body = rollbackBody(text);
  need("rollback-body-found", "the `rollback()` function body could not be located", body.length > 0);
  if (!body) return v;

  // --- 1. the restore BUILDS, it does not just copy -------------------------
  // The rollback point excludes dist/ and node_modules/, so a copy-only restore
  // is a tree the service cannot start. The restore must run the SAME install +
  // build the stage path runs.
  need(
    "restore-rebuilds",
    "the restore path does NOT build — it copies the bare source tree (which has no node_modules/ and no dist/, because the preserve rsync excludes both) and restarts a service that cannot start",
    /npm ci --no-audit --no-fund && npm run build/.test(body)
  );
  need(
    "restore-build-runs-as-service-user",
    "the restore build does not run as $CHROME_USER (the stage path builds as the service user; a root-owned node_modules breaks the service)",
    /sudo -u "\$CHROME_USER" -H bash -lc/.test(body)
  );
  need(
    "restore-build-asserts-artifact",
    "the restore build is not asserted to have produced dist/cli.js before the tree is used",
    /\[\[ ! -f "\$TARGET_DIR\/dist\/cli\.js" \]\]/.test(body)
  );
  // build-before-switch, inside the restore: the build must precede the restart.
  // Anchored on the INVOCATION (`&& npm run build`), not on prose: the restore's
  // own "rebuilding (npm ci + npm run build …)" say-line mentions it too, and
  // anchoring on that would let a deleted build still look like a build.
  const buildAt = body.indexOf("&& npm run build");
  const restartAt = body.indexOf("systemctl restart");
  need(
    "restore-build-before-restart",
    "the restore does not build before the restart (a restart on an unbuilt tree is the exact bug)",
    buildAt >= 0 && restartAt >= 0 && buildAt < restartAt
  );

  // --- 2. the rebuild is BOUNDED --------------------------------------------
  need(
    "restore-build-bounded",
    "the restore rebuild has no time bound — a hung `npm ci` would hang the rollback forever",
    /timeout -k "\$RESTORE_BUILD_KILL_GRACE" "\$RESTORE_BUILD_TIMEOUT"/.test(body)
  );
  need(
    "restore-build-timeout-named",
    "RESTORE_BUILD_TIMEOUT / RESTORE_BUILD_KILL_GRACE are referenced but never assigned a real value",
    /RESTORE_BUILD_TIMEOUT=\d+/.test(text) && /RESTORE_BUILD_KILL_GRACE=\d+/.test(text)
  );
  need(
    "restore-timeout-exit-named",
    "a killed/timed-out rebuild (exit 124/137) is not distinguished and named — a timeout would read as a plain build failure",
    /-eq 124/.test(body) && /-eq 137/.test(body)
  );
  // a failed build must be CAPTURED, not abort the script mid-rollback under set -e
  need(
    "restore-build-exit-captured",
    "the restore build's exit code is not captured (`|| rc=$?`) — under `set -e` a failing build would abort the script before it could be reported",
    /\|\| rc=\$\?/.test(body)
  );

  // --- 3. the restore CANNOT re-enter itself --------------------------------
  // No loop construct in the body, and no call to rollback()/itself/the script.
  const loopish = /(^[ \t]*(for|while|until)\b)|(\bseq 1\b)|(\$\(\([^)]*\+\+[^)]*\)\))/m;
  need(
    "restore-no-loop",
    "the restore contains a loop construct — a restore that can loop is an outage that never ends",
    !loopish.test(body)
  );
  need(
    "restore-no-self-call",
    "the restore calls `rollback` from inside itself — the restore CAN re-enter itself",
    !/\brollback\s+"/.test(body) && !/rollback\s*\$/.test(body)
  );
  need(
    "restore-no-self-exec",
    "the restore re-executes deploy.sh (or any script) from inside itself — the restore CAN re-enter itself",
    !/(bash|sh|source|\.)\s+"?\$\{?(BASH_SOURCE|0)/.test(body) && !/\bexec\b/.test(body)
  );

  // --- 4. loud, and a failed rebuild never restarts a half-built tree -------
  need("loud-ok", "a successful restore does not announce itself on stderr", has(/loud "ROLLBACK OK:/));
  need("loud-unproven", "a restored-but-unproven restore is not announced", has(/loud "ROLLBACK UNPROVEN:/));
  need("loud-failed", "a failed restore is not announced", has(/loud "ROLLBACK FAILED:/));
  // every failure exit in the body must be `return 1` BEFORE the restart
  // (`return 1`, not `return 1;` — the body writes it both ways)
  const failReturns = [...body.matchAll(/return 1\b/g)].map((m) => m.index);
  need(
    "failed-rebuild-refuses-restart",
    "the restore does not `return 1` on a failed rebuild — it would go on to restart a half-built tree",
    failReturns.length > 0 && failReturns.some((i) => i < restartAt)
  );

  // --- 5. a failure still exits nonzero (nothing weakened) ------------------
  need("set-euo-pipefail", "the `set -euo pipefail` guard is gone", has(/set -euo pipefail/));
  need("fail-exits-nonzero", "`fail()` must still exit nonzero", has(/fail\(\)\s*\{[^}]*exit 1/));
  const healthFailBranch = text.match(/if \[\[ "\$ok" -ne 1 \]\]; then[\s\S]*?\n {2}fi\n/)?.[0] ?? "";
  need(
    "health-failure-rolls-back",
    "a health failure does not roll back to a DEFINED rollback()",
    /rollback\(\)\s*\{/.test(text) && /rollback "/.test(healthFailBranch)
  );
  need(
    "health-failure-exits-nonzero",
    "a health failure does not exit nonzero (a green pipeline with a dead service)",
    /fail "/.test(healthFailBranch)
  );
  need("build-before-switch", "the stage build must still gate the restart (dist/cli.js assertion)", has(/\[\[ -f "\$TARGET_DIR\/dist\/cli\.js" \]\]\s*\|\| fail/));

  // --- 6. EVERY rsync excludes the vault AND asserts its absence ------------
  const rsyncs = rsyncInvocations(text);
  need("rsync-count", "no rsync found to audit", rsyncs.length >= 3);
  need(
    "every-rsync-excludes-vault",
    "an rsync does not exclude BOTH forms of `data/` (a copy that could carry the captured-session vault)",
    rsyncs.length > 0 && rsyncs.every((r) => /--exclude 'data\/'/.test(r) && /--exclude '\/data'/.test(r))
  );
  // Each rsync must be followed by a vault-absence assertion before the next
  // rsync / end of its step. This is what makes the claim "the restore path
  // cannot move the vault" a per-invocation fact rather than a global vibe.
  const asserts = vaultAssertions(text);
  need("vault-assertions-found", "no `$.../data` absence assertion found at all", asserts.length >= 3);
  for (const [i, r] of rsyncs.entries()) {
    const from = text.indexOf(r) + r.length;
    const to = i + 1 < rsyncs.length ? text.indexOf(rsyncs[i + 1]) : text.length;
    const gap = text.slice(from, to);
    need(
      `rsync-${i + 1}-asserts-vault-absent`,
      `rsync #${i + 1} is not followed by a \`<target>/data\` absence assertion before the next copy`,
      /\[\[ -e "\$[A-Z_]+\/data" \]\]/.test(gap)
    );
  }
  // ...and a data assertion must never be a NEUTERED guard. Removing the
  // restore's immediate post-rsync check is survivable today ONLY because the
  // post-build check catches it; neutering the guard itself (`if false; then`)
  // is the case where the check silently stops being a check.
  need(
    "vault-assertion-guards-not-neutered",
    "a `$.../data` absence assertion is guarded by `if false` (or a disabled condition) — it reads like a check and checks nothing",
    !/if false; then[\s\S]{0,200}?ROLLBACK (REFUSED|FAILED)/.test(text) &&
      !/if false; then\n {2}fail "\$TARGET_DIR\/data/.test(text)
  );

  // --- 7. EVERY build invocation is bracketed by a vault assertion -----------
  // `npm ci` is the one step in either path that writes into the tree from the
  // network. An exclusion proves the copy was clean; it does NOT prove the
  // install left nothing behind. So a build must be audited on both sides.
  const builds = buildInvocations(text);
  need("build-count", "no `npm ci && npm run build` invocation found to audit", builds.length >= 2);
  for (const b of builds) {
    const before = asserts.some((a) => a.end <= b.start);
    const after = asserts.some((a) => a.start >= b.end);
    need(
      "build-asserts-vault-both-sides",
      "a build invocation is not bracketed by `$.../data` absence assertions (npm ci could leave a vault behind)",
      before && after
    );
  }

  return v;
}

function violationIds(text: string): string[] {
  return checkDeploy(text).map((x) => x.id);
}

// --- mutations: each guarantee must be able to go RED -----------------------

/** Delete the restore's rebuild — back to a copy-only "restore". */
function mutationDeleteRestoreBuild(text: string): string {
  return text
    .replace(
      /  timeout -k "\$RESTORE_BUILD_KILL_GRACE" "\$RESTORE_BUILD_TIMEOUT" \\\n(?:.*\n){0,3}?    \|\| rc=\$\?\n/,
      ""
    )
    .replace(
      /  if \[\[ "\$rc" -eq 124 \|\| "\$rc" -eq 137 \]\]; then[\s\S]*?  fi\n  if \[\[ "\$rc" -ne 0 \]\]; then[\s\S]*?  fi\n/,
      ""
    )
    .replace(/  if \[\[ ! -f "\$TARGET_DIR\/dist\/cli\.js" \]\]; then[\s\S]*?  fi\n/, "");
}

/** Drop a `data/` exclusion from the RESTORE copy. */
function mutationVaultLeaksIntoRestore(text: string): string {
  return text.replace(
    "rsync -a --delete --exclude 'data/' --exclude '/data' --timeout=\"$RSYNC_TIMEOUT\"",
    "rsync -a --delete --timeout=\"$RSYNC_TIMEOUT\""
  );
}

/** Drop a `data/` exclusion from the STAGE copy. */
function mutationVaultLeaksIntoStage(text: string): string {
  return text.replaceAll(
    "  --exclude 'data/' --exclude '/data' \\\n  --exclude '.git/' --exclude 'node_modules/' --exclude 'dist/' \\",
    "  --exclude '.git/' --exclude 'node_modules/' --exclude 'dist/' \\"
  );
}

/** Remove the restore rsync's vault-absence assertion. */
function mutationRestoreStopsAssertingVault(text: string): string {
  return text.replace(
    /  if \[\[ -e "\$TARGET_DIR\/data" \]\]; then\n    loud "ROLLBACK REFUSED TO FINISH: \$TARGET_DIR\/data appeared during the restore —/,
    '  if false; then\n    loud "ROLLBACK REFUSED TO FINISH: $TARGET_DIR/data appeared during the restore —'
  );
}

/** Make the rebuild unbounded (a hung npm ci hangs the rollback forever). */
function mutationUnboundedRestoreBuild(text: string): string {
  return text.replace(
    /timeout -k "\$RESTORE_BUILD_KILL_GRACE" "\$RESTORE_BUILD_TIMEOUT" \\\n    sudo/,
    "sudo"
  );
}

/** Turn the rebuild into a retry loop — the restore re-enters itself. */
function mutationRetryLoopRestoreBuild(text: string): string {
  return text.replace(
    '  say "ROLLBACK: rebuilding the restored release',
    '  for _ in 1 2 3; do\n  say "ROLLBACK: rebuilding the restored release'
  ).replace(
    '  say "ROLLBACK: rebuild OK (dist/cli.js present, vault still absent)"',
    '  done\n  say "ROLLBACK: rebuild OK (dist/cli.js present, vault still absent)"'
  );
}

/** A failed rebuild now goes on to restart a half-built tree. */
function mutationRestartHalfBuiltTree(text: string): string {
  return text.replace(
    /    loud "ROLLBACK FAILED: the restore rebuild FAILED \(npm ci\/build exit \$rc\)[\s\S]*?NOT restarting a half-built tree\."\n    return 1;/,
    '    say "ROLLBACK: rebuild FAILED — carrying on anyway."'
  );
}

/** A health failure that rolls back but exits 0 (green pipeline, dead service). */
function mutationSuccessExitOnHealthFailure(text: string): string {
  return text.replace(
    'rollback "the new release never became healthy"\n    fail "deploy FAILED and was ROLLED BACK to the previous release; exit nonzero on purpose"',
    'rollback "the new release never became healthy"'
  );
}

/** The post-build vault assertion is dropped, so npm ci is unbracketed. */
function mutationDropPostBuildAssertion(text: string): string {
  return text.replace(
    /if \[\[ -e "\$TARGET_DIR\/data" \]\]; then\n {2}fail "\$TARGET_DIR\/data appeared during the install\/build[^\n]*\nfi\n/,
    ""
  );
}

const MUTATIONS: { id: string; mutate: (t: string) => string; expect: string[] }[] = [
  { id: "restore build deleted (copy-only restore)", mutate: mutationDeleteRestoreBuild, expect: ["restore-rebuilds", "restore-build-before-restart", "restore-build-bounded", "build-asserts-vault-both-sides"] },
  { id: "data/ exclusion dropped from the restore rsync", mutate: mutationVaultLeaksIntoRestore, expect: ["every-rsync-excludes-vault"] },
  { id: "data/ exclusion dropped from the stage rsync", mutate: mutationVaultLeaksIntoStage, expect: ["every-rsync-excludes-vault"] },
  { id: "restore stops asserting the vault is absent", mutate: mutationRestoreStopsAssertingVault, expect: ["rsync-2-asserts-vault-absent"] },
  { id: "restore rebuild made unbounded", mutate: mutationUnboundedRestoreBuild, expect: ["restore-build-bounded"] },
  { id: "rebuild wrapped in a retry loop", mutate: mutationRetryLoopRestoreBuild, expect: ["restore-no-loop"] },
  { id: "failed rebuild restarts a half-built tree", mutate: mutationRestartHalfBuiltTree, expect: ["failed-rebuild-refuses-restart"] },
  { id: "health failure exits 0", mutate: mutationSuccessExitOnHealthFailure, expect: ["health-failure-exits-nonzero"] },
  { id: "post-build vault assertion dropped", mutate: mutationDropPostBuildAssertion, expect: ["build-asserts-vault-both-sides"] },
];

// A single mutation can be run RAW (unasserted) so CI/humans can see the real
// red output:  ROLLBACK_MUTATION=restore-build node --test test/prod-rollback-rebuild.test.ts
const RAW = process.env.ROLLBACK_MUTATION;

d("deploy.sh: the rollback REBUILDS the previous release, and can still never touch the vault", () => {
  if (RAW) {
    const hit = MUTATIONS.find((m) => m.id === RAW);
    assert.ok(hit, `unknown ROLLBACK_MUTATION=${RAW}`);
    const mutated = hit.mutate(realText);
    assert.ok(mutated !== realText, `mutation "${RAW}" did not change the text — it is a no-op and proves nothing`);
    const found = checkDeploy(mutated);
    assert.deepEqual(found, [], `MUTATION RED: "${RAW}" should have been caught, and was: ${JSON.stringify(found)}`);
    return;
  }

  t("the real deploy.sh satisfies every gate", () => {
    const found = checkDeploy(realText);
    assert.deepEqual(
      found.map((x) => `${x.id} — ${x.why}`),
      []
    );
  });

  t("the rollback point is a BARE tree (dist/ and node_modules/ excluded) — which is WHY the restore must build", () => {
    // If this ever changes (e.g. dist/ starts being preserved), the rebuild in
    // the restore is still correct but this comment's premise no longer holds.
    // Pin it so the reasoning stays honest rather than rotting into a myth.
    const preserve = text_between(realText, "preserving the current release", "rollback point ready");
    assert.match(preserve, /--exclude 'node_modules\//);
    assert.match(preserve, /--exclude 'dist\//);
    // ...and the restored tree therefore has no dist/cli.js until the restore builds it.
    const body = rollbackBody(realText);
    const buildAt = body.indexOf("&& npm run build");
    const distAt = body.indexOf('[[ ! -f "$TARGET_DIR/dist/cli.js" ]]');
    assert.ok(buildAt >= 0 && distAt > buildAt, "the dist/cli.js assertion must come AFTER the rebuild");
  });

  for (const m of MUTATIONS) {
    t(`MUTATION RED — ${m.id}`, () => {
      const mutated = m.mutate(realText);
      assert.ok(mutated !== realText, `mutation "${m.id}" was a no-op: it cannot prove anything`);
      const ids = new Set(violationIds(mutated));
      for (const want of m.expect) {
        assert.ok(
          ids.has(want),
          `mutation "${m.id}" was NOT caught by gate "${want}" — got [${[...ids].join(", ")}]`
        );
      }
    });
  }
});

function text_between(text: string, from: string, to: string): string {
  const a = text.indexOf(from);
  const b = text.indexOf(to);
  assert.ok(a >= 0 && b > a, `could not locate the region between ${from} and ${to}`);
  return text.slice(a, b);
}
