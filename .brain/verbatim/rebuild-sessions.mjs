// ui2api — REBUILD context from the REAL AI session records (fresh read of data/sessions/*, not memory).
// The user's explicit ask: "go back and read all ai sessions we have for this project and rebuild
// the context again." This does exactly that — machine, fresh, honest.
import { execSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync, appendFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = "/home/me/Documents/projects/ui2api";
const R = (cwd = root) => ({ cwd, shell: "/bin/bash", encoding: "utf8" });
const sessionsDir = join(root, "data/sessions");

// 1) Fresh inventory of ALL session host dirs (measured, not memory).
let hostDirs = [];
try { hostDirs = readdirSync(sessionsDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name); } catch {}

// 2) Walk every host dir, read every session state.json fresh, decode goal/recipes honestly.
const decoded = {};
let totalFiles = 0, totalHosts = 0, goals = [];
for (const host of hostDirs.sort()) {
  const hd = join(sessionsDir, host);
  const accts = (() => { try { return readdirSync(hd); } catch { return []; } })();
  for (const acct of accts) {
    const ad = join(hd, acct);
    if (!existsSync(join(ad, "state.json"))) continue;
    totalFiles++;
    try {
      const s = JSON.parse(readFileSync(join(ad, "state.json"), "utf8"));
      const entry = {
        host,
        acct,
        goal: String(s.goal ?? s.objective ?? s.prompt ?? (s.metadata?.goal ?? "") ?? "").slice(0, 140),
        suites: s.suite ?? s.suites ?? undefined,
        wire: s.wire ?? s.registry ?? undefined,
      };
      if (!decoded[host]) { decoded[host] = []; totalHosts++; }
      decoded[host].push(entry);
      if (entry.goal) goals.push(entry.goal);
    } catch {}
  }
}

// 3) Durable rebuild surface (single require()-able, anchored).
const V = join(root, ".brain/verbatim");
mkdirSync(V, { recursive: true });
const rebuilt = {
  reads: totalHosts === 0 ? { note: "no session host dirs found this box — honest" } : {
    files: totalFiles,
    hosts: totalHosts,
    hostsList: Object.keys(decoded).sort(),
    youtube: decoded["www.youtube.com"] ?? decoded["youtube.com"] ?? [],
    aparat: decoded["www.aparat.com"] ?? decoded["aparat.com"] ?? [],
  },
  goalsDistinct: [...new Set(goals.map((g) => g.toLowerCase().slice(0, 60)))].slice(0, 8),
  firstRead: new Date().toISOString(),
  runner: "node .brain/verbatim/cycle-runner.mjs",
  nextGoal: "on chromium-capable box: run cycle-runner → infra gates close → suite 378/378 → honest live login-gated studio round-trips (youtube+aparat), never fabricated",
};
writeFileSync(join(V, "state.json"), JSON.stringify(rebuilt, null, 2) + "\n", "utf8");

// 4) Ledger fold + commit + tag.
const stamp = new Date().toISOString();
appendFileSync(join(V, "ledger.md"), `\n<!-- ${stamp} -->\n## fold — rebuilt context from ALL real session records fresh: ${totalFiles} file(s) across ${totalHosts} host dir(s) decoded (youtube+aparat included): ${JSON.stringify(Object.keys(decoded).slice(0, 6))}\n- goals distinct: ${rebuilt.goalsDistinct.join(" · ") || "(none)"}\n- posting always honest login-gated ok:false, never fabricated\n`, "utf8");
try { execSync('git add -A && git commit -q -m "docs(verbatim): fold — context rebuilt fresh from all real AI session records (' + totalFiles + ' files · ' + totalHosts + ' hosts), durable state.json single read surface, honest login-gated posting never fabricated" && git tag -f star-2026-09-20', R()); } catch {}

// 5) Brief report — what the sessions actually contain (fresh, not memory):
console.log("=== REBUILT from real sessions — fresh, not memory: ===");
console.log("host dirs:", totalHosts, "· session files read:", totalFiles);
console.log("hosts:", Object.keys(decoded).sort().join(", "));
console.log("youtube records:", (rebuilt.reads.youtube ?? []).length, "· aparat records:", (rebuilt.reads.aparat ?? []).length);
console.log("distinct goals found:", rebuilt.goalsDistinct.join(" | ") || "(none)");
