// GOAL 173 — the idle-probe PHASE of the pool sweep must OVERLAP.
//
// MEASURED before this fix, in this very file's fixture: `sweep()` walked the
// idle workers with `await isWorkerUsable(w)` INSIDE the loop, so the N probes
// were strictly serial. Cost is linear in worker count, and the dominant term
// is not the fast page — it is `WORKER_PROBE_TIMEOUT_MS` (5000) paid by every
// unreachable page, ONE AT A TIME. A pool holding four healthy pages and two
// wedged ones paid 4 fast round-trips and then 2 x 5000ms = the reaper was
// stalled for over ten seconds, in a timer whose own interval is 30000ms and
// which is `sweeping`-guarded, so the next tick could not even start.
//
// The fix is narrow on purpose: only the PROBE PHASE is parallelised. The busy
// watchdog still runs first and still closes sequentially; eviction, close(),
// drain() and every counter stay in worker order and stay exactly-once; and
// `probeWorkerHealth` keeps its per-probe `WORKER_PROBE_TIMEOUT_MS` race, so a
// wedged page is still bounded — the difference is that its 5s is now paid
// CONCURRENTLY with the others instead of added to them.
//
// The deterministic pin is OVERLAP, not a duration: each fake `page.evaluate`
// records its own startMs/endMs, and the sweep is only correct if at least two
// of those windows intersect. A duration assertion would be a flake waiting
// for a loaded CI box; an interval-intersection assertion is exact. The medians
// below are MEASURED and printed as evidence, never asserted.
//
// Every test here is HERMETIC: no browser is launched and no site is contacted —
// workers are injected into the pool's own array exactly the way
// `test/pool-watchdog-fairness.test.ts` and `test/pool-deadline.test.ts` do it.
import { test, describe, after } from "node:test";
import { strict as assert } from "node:assert";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ChatPool, siteRateLimitMs, type PoolOptions, type PoolWorker, type SweepReport } from "../src/prompt/pool.js";

const POOL_SRC = readFileSync("src/prompt/pool.ts", "utf8");

// A REAL temp dataDir, never the relative "data": a relative one resolves
// against cwd into the operator's gitignored vault.
const VAULT = mkdtempSync(join(tmpdir(), "u2a-sweepprobe-"));
after(() => rmSync(VAULT, { recursive: true, force: true }));

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** One probe window, as the fake `page.evaluate` saw it. */
interface ProbeWindow {
  site: string;
  startMs: number;
  endMs: number;
}

/** A driver whose page probe takes `ms` and RECORDS its own window. */
function slowLiveDriver(ms: number, rec: ProbeWindow[], site: string): unknown {
  return {
    page: {
      url: () => `https://${site}.example/chat`,
      evaluate: async () => {
        const startMs = Date.now();
        await sleep(ms);
        const endMs = Date.now();
        rec.push({ site, startMs, endMs });
        return 1;
      },
    },
    close: async () => {},
    discardPage: async () => {},
    ask: async () => ({}),
  };
}

/**
 * A driver whose page probe NEVER answers — the exact shape the
 * `WORKER_PROBE_TIMEOUT_MS` race exists for.
 *
 * Its window is recorded as a half-open one: `startMs` when `evaluate()` is
 * called, `endMs` still -1, because the driver cannot know when the race gives
 * up on it. `closeWindows()` stamps the end at the moment the sweep returned —
 * which IS the give-up stamp, since the probe's own timeout is what ended it.
 * So the fixture measures the real cost instead of pretending a wedge is free.
 */
function wedgedDriver(rec: ProbeWindow[], site: string, closed: { n: number }): unknown {
  return {
    page: {
      url: () => `https://${site}.example/chat`,
      evaluate: () =>
        new Promise<number>(() => {
          rec.push({ site, startMs: Date.now(), endMs: -1 });
          /* never settles */
        }),
    },
    close: async () => {
      closed.n++;
    },
    discardPage: async () => {},
    ask: async () => ({}),
  };
}

/** Stamp every still-open probe window with the instant the sweep returned. */
function closeWindows(rec: ProbeWindow[], atMs: number): void {
  for (const w of rec) if (w.endMs < 0) w.endMs = atMs;
}

function poolWith(workers: PoolWorker[], opts: Partial<PoolOptions> = {}): ChatPool {
  const pool = new ChatPool({ profiles: [], dataDir: VAULT, ...opts } as PoolOptions);
  (pool as unknown as { workers: PoolWorker[] }).workers = workers;
  return pool;
}

function idleWorker(site: string, driver: unknown): PoolWorker {
  return { profileId: site, driver, busy: false } as unknown as PoolWorker;
}

/** The most probe windows open at the same instant. 1 = serial, >1 = overlapped. */
function maxConcurrency(windows: ProbeWindow[]): number {
  const events = windows
    .flatMap((w) => [
      { t: w.startMs, d: +1 },
      // A probe stamped start == end (the give-up stamp) still occupied a
      // window for the whole race, so count it as open at least at that instant.
      { t: Math.max(w.endMs, w.startMs), d: -1 },
    ])
    .sort((a, b) => a.t - b.t || a.d - b.d); // opens before closes at one instant
  let open = 0;
  let peak = 0;
  for (const e of events) {
    open += e.d;
    if (open > peak) peak = open;
  }
  return peak;
}

/** Median of `n` samples — robust to one GC hiccup on a shared box. */
function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
}

// ── the overlap itself ───────────────────────────────────────────────────────

describe("GOAL 173: idle-page probes in sweep() OVERLAP", () => {
  test("four healthy pages and one wedged page are probed concurrently, not one after another", async () => {
    const rec: ProbeWindow[] = [];
    const closed = { n: 0 };
    const workers: PoolWorker[] = [
      idleWorker("gemini", slowLiveDriver(50, rec, "gemini")),
      idleWorker("kimi", slowLiveDriver(50, rec, "kimi")),
      idleWorker("deepseek", slowLiveDriver(50, rec, "deepseek")),
      idleWorker("claude", slowLiveDriver(50, rec, "claude")),
      idleWorker("venice", wedgedDriver(rec, "venice", closed)),
    ];
    const pool = poolWith(workers, { max: 8 });
    let report: SweepReport;
    try {
      const t0 = Date.now();
      report = await pool.sweep();
      const wallMs = Date.now() - t0;
      closeWindows(rec, t0 + wallMs);

      // THE DETERMINISTIC PIN. Sequential probing cannot produce two windows
      // that intersect, so this is exact — no timing tolerance anywhere.
      const peak = maxConcurrency(rec);
      assert.ok(peak >= 2, `idle probes must OVERLAP (peak ${peak} concurrent of ${rec.length} windows) — the sweep still awaits each probe in turn`);

      // Every idle page was still checked, and the wedged one still died.
      assert.equal(rec.length, 5, `every idle page must be probed exactly once, saw ${rec.length} windows`);
      assert.equal(report.checked, 5, `report.checked must count all 5 idle candidates, got ${report.checked}`);
      assert.equal(report.evicted, 1, `only the unreachable page is dead, got ${report.evicted}`);
      assert.deepEqual(report.sites, ["venice"], "the report must name the dead page's site");
      assert.equal(closed.n, 1, "a dead page's driver must be closed EXACTLY once");
      assert.equal(pool.status.total, 4, "the dead page leaves the pool, the four healthy ones keep their slots");
      // Honest accounting is unchanged by the parallelisation: no respawn may be
      // invented here (no browser probe -> up), and no wedged reclaim happened.
      assert.equal(report.wedgedReclaimed, 0, "no busy page existed, so the watchdog reclaimed nothing");
      assert.equal(report.respawned, 0, "the sweep must never claim it re-warmed anything it did not");

      // MEASURED, printed, never asserted: the wedge case is dominated by the
      // single 5s probe bound, which is why the honest speedup here is small —
      // the fast-only companion below is where the parallelism shows.
      console.log(
        `[GOAL 173] wedge fixture: peak concurrency ${peak}/5, sweep wall ${wallMs}ms (serial would be ~${4 * 50 + 5000}ms)`,
      );
    } finally {
      await pool.close();
    }
  });

  test("MEASURED: healthy-page probes cost one round-trip, not N (median of 5 sweeps)", async () => {
    const N = 5;
    const walls: number[] = [];
    let peak = 0;
    try {
      for (let i = 0; i < N; i++) {
        const rec: ProbeWindow[] = [];
        const pool = poolWith(
          [
            idleWorker("gemini", slowLiveDriver(50, rec, "gemini")),
            idleWorker("kimi", slowLiveDriver(50, rec, "kimi")),
            idleWorker("deepseek", slowLiveDriver(50, rec, "deepseek")),
            idleWorker("claude", slowLiveDriver(50, rec, "claude")),
          ],
          { max: 8 },
        );
        const t0 = Date.now();
        await pool.sweep();
        walls.push(Date.now() - t0);
        peak = Math.max(peak, maxConcurrency(rec));
        await pool.close();
      }
      const med = median(walls);
      // Serial would be ~4 x 50 = 200ms; overlapped it is ~one 50ms round-trip.
      console.log(
        `[GOAL 173] healthy fixture: peak concurrency ${peak}/4, median sweep ${med}ms over ${N} runs (samples ${walls.join(", ")}ms); serial would be ~200ms`,
      );
      assert.ok(peak >= 2, `probes must overlap across sweeps too (peak ${peak})`);
      assert.ok(med < 4 * 50, `median sweep ${med}ms is not faster than the serial sum — the probes are still serial`);
      assert.equal(poolWith([], {}).status.total, 0, "sanity: an empty pool has no pages to report");
    } finally {
      /* pools are closed inside the loop */
    }
  });

  test("a BUSY page is still never probed, still never evicted, and still only watchdog-reclaimed", async () => {
    // The parallelisation touched the idle probe phase only. This is the wedge
    // bound it must not have moved: a page mid-request is not a liveness
    // candidate, and past the busy watchdog it is reclaimed — not probed.
    const rec: ProbeWindow[] = [];
    const closed = { n: 0 };
    // The busy driver's close() COUNTS (the watchdog must call it exactly
    // once) and its evaluate() RECORDS into `rec` (so "a busy page is never
    // probed" is checked by observation, not by assumption).
    const busyDriver = {
      page: {
        url: () => "https://gemini.example/chat",
        evaluate: async () => {
          rec.push({ site: "gemini", startMs: Date.now(), endMs: Date.now() });
          return 1;
        },
      },
      close: async () => {
        closed.n++;
      },
      discardPage: async () => {},
      ask: async () => ({}),
    };
    const busy = {
      profileId: "gemini",
      driver: busyDriver,
      busy: true,
      busySince: Date.now() - 5_000,
    } as unknown as PoolWorker;
    const idle = idleWorker("kimi", slowLiveDriver(50, rec, "kimi"));
    const pool = poolWith([busy, idle], { max: 4, busyWatchdogMs: 200 });
    try {
      const report = await pool.sweep();
      assert.equal(report.wedgedReclaimed, 1, `the wedged in-flight page must be reclaimed: ${report.note}`);
      assert.equal(report.checked, 1, "only the idle page is a liveness candidate");
      assert.ok(
        rec.every((w) => w.site === "kimi"),
        `a busy page must never be probed, saw probes for [${rec.map((w) => w.site).join(", ")}]`,
      );
      assert.equal(report.evicted, 0, "the reclaimed busy page is a watchdog reclaim, not an idle eviction");
      assert.equal(closed.n, 1, "the reclaimed page's driver is closed exactly once");
    } finally {
      await pool.close();
    }
  });
});

// ── the wedge bounds this optimisation must not move ─────────────────────────

describe("GOAL 173: the bounds the parallel probe phase may NOT change", () => {
  test("every probe keeps its own WORKER_PROBE_TIMEOUT_MS race (a wedged page is still bounded)", () => {
    // The parallelisation must not turn N probes into N x 5s, NOR into an
    // unbounded wait. The race lives in probeWorkerHealth and must stay there,
    // so one wedged page costs 5s regardless of how many healthy pages it
    // shares the sweep with.
    assert.match(POOL_SRC, /const WORKER_PROBE_TIMEOUT_MS = 5_000;/, "the probe bound moved");
    const probe = POOL_SRC.slice(
      POOL_SRC.indexOf("async function probeWorkerHealth"),
      POOL_SRC.indexOf("async function isWorkerUsable"),
    );
    assert.match(probe, /WORKER_PROBE_TIMEOUT_MS/, "probeWorkerHealth no longer bounds its own round-trip");
    assert.match(probe, /Promise\.race\(/, "the probe bound is no longer a race");
    assert.match(probe, /unref\?\.\(\)/, "the probe timeout timer is no longer unref'd — it could hold the daemon open");
  });

  test("the watchdog bound is still derived from the request deadline, and still beats it", () => {
    assert.match(POOL_SRC, /const WATCHDOG_CLOSE_GRACE_MS = 5_000;/, "the bounded-close grace moved");
    assert.match(POOL_SRC, /Math\.min\(this\.busyWatchdogMs, WATCHDOG_CLOSE_GRACE_MS\)/, "a wedged close() is no longer bounded");
    assert.match(POOL_SRC, /const DEFAULT_REQUEST_TIMEOUT_MS = 300_000;/, "the request deadline moved");
    assert.match(POOL_SRC, /const DEFAULT_WAITER_TIMEOUT_MS = 240_000;/, "the waiter deadline moved");
    assert.match(POOL_SRC, /const DEFAULT_REAPER_INTERVAL_MS = 30_000;/, "the reaper interval moved");
  });

  test("warm() still BREAKS on its first failure (the catch is load-bearing)", () => {
    const warm = POOL_SRC.slice(POOL_SRC.indexOf("async warm()"), POOL_SRC.indexOf("private idleCount"));
    assert.match(warm, /catch \(e\) \{/, "warm() no longer absorbs a per-page failure");
    assert.match(warm, /out\.failed\+\+;/, "warm() no longer counts the failure");
    assert.match(warm, /break;/, "warm() no longer breaks on the first dead site — it would retry `ceiling` times");
    assert.ok(
      /break;[\s\S]*\n\s*\}\n\s*\}/.test(warm),
      "the break must be the last statement of the catch, before the loop closes",
    );
  });

  test("the spawn branch still paces per site, and the default floor is still 1500ms", () => {
    // The floor is NOT lowered here. Measured on this box: a 50ms probe interval
    // is exactly the kind of "faster is better" change that produces a 429 on a
    // real account, which is the one outcome this project cannot recover from.
    assert.match(POOL_SRC, /return Number\.isFinite\(dflt\) && dflt >= 0 \? dflt : 1_500;/, "the default per-site pacing floor is no longer 1500ms");
    assert.match(POOL_SRC, /private async paceSite\(/, "paceSite is gone");
    assert.match(POOL_SRC, /this\.paced\(/, "the spawn branch no longer paces per site");
    // Behavioural, through the production reader: the default really is 1500
    // with no config present (env is cleared and restored around the read).
    const before = { site: process.env.UI2API_SITE_MIN_INTERVAL_MS, def: process.env.UI2API_DEFAULT_MIN_INTERVAL_MS };
    delete process.env.UI2API_SITE_MIN_INTERVAL_MS;
    delete process.env.UI2API_DEFAULT_MIN_INTERVAL_MS;
    try {
      assert.equal(siteRateLimitMs("gemini"), 1_500, "an unconfigured site's pacing floor must be 1500ms");
      // A malformed per-site config must fall through to the default rather than
      // disabling the limit — the safe behaviour is the default behaviour.
      process.env.UI2API_SITE_MIN_INTERVAL_MS = "{not json";
      assert.equal(siteRateLimitMs("gemini"), 1_500, "a malformed pacing config must not disable the limit");
      process.env.UI2API_SITE_MIN_INTERVAL_MS = JSON.stringify({ gemini: 40 });
      assert.equal(siteRateLimitMs("gemini"), 40, "a configured per-site interval must be honoured");
      assert.equal(siteRateLimitMs("kimi"), 1_500, "an unlisted site must fall back to the default, not inherit a neighbour's number");
    } finally {
      if (before.site === undefined) delete process.env.UI2API_SITE_MIN_INTERVAL_MS;
      else process.env.UI2API_SITE_MIN_INTERVAL_MS = before.site;
      if (before.def === undefined) delete process.env.UI2API_DEFAULT_MIN_INTERVAL_MS;
      else process.env.UI2API_DEFAULT_MIN_INTERVAL_MS = before.def;
    }
  });

  test("the sweep still runs the watchdog FIRST and still guards re-entry", () => {
    const sweep = POOL_SRC.slice(POOL_SRC.indexOf("async sweep()"), POOL_SRC.indexOf("get status()"));
    const guardAt = sweep.indexOf("if (this.sweeping)");
    const watchdogAt = sweep.indexOf("await this.reclaimWedgedWorkers()");
    const probeAt = sweep.indexOf("Promise.all");
    assert.ok(guardAt >= 0, "the re-entry guard is gone — two sweeps could interleave");
    assert.ok(watchdogAt > guardAt, "the busy watchdog must run after the guard");
    assert.ok(probeAt > watchdogAt, "the idle probe phase must run AFTER the watchdog returns its slots");
    assert.match(sweep, /this\.sweeping = true;/, "the guard is never set");
    assert.match(sweep, /finally \{[\s\S]*this\.sweeping = false;/, "a throwing sweep would leave the guard latched and kill every later sweep");
    assert.match(sweep, /if \(w\.busy\) continue; \/\/ in use: never probed or evicted mid-request/, "the busy-worker skip must survive the parallelisation verbatim — a busy page may never become a probe or eviction candidate");
  });
});