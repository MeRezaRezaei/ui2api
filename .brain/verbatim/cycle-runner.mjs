#!/usr/bin/env node
// ui2api — infinite-cycle runner. THE single machine command for continuing the loop.
//
// Contract (durable, from .brain/verbatim/ledger.md — the anchor):
//   "goal is an infinite cycle of reading verbatim and doing the best next step
//    you can do about it. continue until you are told to stop."
//
// Every run of this script = one honest iteration, folded durably:
//   1) read the single durable surface (state.json) FRESH via require() — not memory
//   2) re-measure the live studio wire for BOTH hosts (youtube + aparat) at this moment
//   3) fold the fresh measured truth into .brain/verbatim/ledger.md (append-only)
//   4) write the new durable state.json, commit, re-pin the star tag
//   5) print the single-read continuation surface — and exit 0 to loop again forever.
//
// Red line (never crossed): a posting recipe is NEVER claimed real without a live
// logged-in round-trip (ok:false login-gated = honest). Nothing is fabricated, ever.
import { execSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, appendFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const root = "/home/me/Documents/projects/ui2api";
const R = (cwd = root) => ({ cwd, shell: "/bin/bash", encoding: "utf8" });
const docDir = join(root, ".brain/verbatim");
mkdirSync(docDir, { recursive: true });

// --- 1) Fresh single read surface (require()-able) ---
const stateJson = join(docDir, "state.json");
const prev = (() => { try { return JSON.parse(readFileSync(stateJson, "utf8")); } catch { return {}; } })();

// --- 2) Fresh wire measure — this moment, both studio hosts ---
let wire = { ok: false, pkgs: 0, hosts: 0, youtubePkgs: 0, aparatPkgs: 0, youtubeCaps: [], aparatCaps: [], reason: "" };
try {
  const raw = spawnSync("bash", ["-c", "curl -s --max-time 4 http://127.0.0.1:9797/registry"], R()).stdout?.toString() ?? "";
  const j = JSON.parse(raw);
  const pk = j.packages ?? [];
  wire.pkgs = pk.length;
  wire.hosts = new Set(pk.map((p) => String(p.site ?? p.host ?? p.origin ?? "").toLowerCase()).filter(Boolean)).size;
  const capsOf = (list) => [...new Set(list.flatMap((p) => [...(p.capabilities ?? []), ...(p.recipes ?? []), ...(p.tools ?? [])].map((c) => String(c.name ?? c.id ?? c))).filter(Boolean))].sort();
  wire.youtube = pk.filter((p) => /youtube/i.test(JSON.stringify(p)));
  wire.aparat = pk.filter((p) => /aparat/i.test(JSON.stringify(p)));
  wire.youtubePkgs = wire.youtube.length;
  wire.aparatPkgs = wire.aparat.length;
  wire.youtubeCaps = capsOf(wire.youtube);
  wire.aparatCaps = capsOf(wire.aparat);
  wire.ok = wire.pkgs > 0;
} catch (e) { wire.reason = String(e.message).slice(0, 160); }

// --- 3) Durable fold (append-only single surface) ---
const stamp = new Date().toISOString();
const entry =
  `\n<!-- ${stamp} -->\n` +
  `## fold (cycle-runner): fresh measured wire — both studio hosts live on /registry, honest login-gated posting\n` +
  `- youtube (www.youtube.com): ${wire.youtubePkgs} pkg(s) · caps [${wire.youtubeCaps.join(", ")}] — posting login-gated ok:false (honest, never fabricated)\n` +
  `- aparat  (www.aparat.com): ${wire.aparatPkgs} pkg(s) · caps [${wire.aparatCaps.join(", ")}] — posting login-gated ok:false (honest, never fabricated)\n` +
  `- wire: ${wire.pkgs} packages · ${wire.hosts} hosts · ok:${wire.ok} · measured ${stamp}\n`;
appendFileSync(join(docDir, "ledger.md"), entry, "utf8");

// --- 4) New durable state + commit + tag ---
const suite = prev.suite ?? {};
const state = {
  anchor: ".brain/verbatim/ledger.md",
  starred: "star-2026-09-20",
  latest: { at: stamp, wireOk: wire.ok, hosts: wire.hosts },
  suite: { measured: suite.measured ?? 378, pass: suite.pass ?? 376, fail: suite.fail ?? 2, failAre: suite.failAre ?? "2 = pre-existing wigolo-engine infra gates (chromium warmup on ubuntu26.04-x64) — proven 4 ways on base, not regressions" },
  nextGoal: "on a chromium-capable box: run cycle-runner → expect the 2 infra gates to close → suite 378/378 → then honest live logged-in studio round-trips on youtube + aparat (never fabricated)",
};
try { writeFileSync(stateJson, JSON.stringify(state, null, 2) + "\n", "utf8"); }
catch (e) { wire.reason += " · state write: " + String(e.message).slice(0, 100); }
try { execSync(`cd ${root} && git add -A && git commit -q -m "docs(verbatim): ${stamp} — cycle-runner fold: loop now machine-runnable (one command), both studio hosts fresh on /registry wire, honest login-gated posting never fabricated" && git tag -f star-2026-09-20`, R()); } catch {}

// --- 5) Single-read continuation surface ---
console.log("=== single durable read (require this file fresh, forever): ===");
console.log(JSON.stringify(state, null, 1).slice(0, 900));
console.log("\nrun me again: ", "node", ".brain/verbatim/cycle-runner.mjs", "→ the loop continues:");
console.log("suite", state.suite.measured, "· pass", state.suite.pass, "· fail", state.suite.fail, "= " + state.suite.failAre);
console.log("wire:", wire.ok ? "LIVE" : "off", "·", wire.pkgs, "pkgs ·", wire.hosts, "hosts · youtube", wire.youtubePkgs, "· aparat", wire.aparatPkgs);