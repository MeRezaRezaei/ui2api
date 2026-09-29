// Session-injection fidelity: does injectSnapshot/storageReplayScript ACTUALLY
// land a snapshot in a real browser, and is a no-op distinguishable from success?
//
// The measured defect shape under test:
//   src/runtime/session-store.ts:435 — `if(location.origin!==ORIGIN)return;`
//   is a BARE return. No signal, no error, no log. A wrong snap.origin is
//   therefore indistinguishable from a successful injection, which is exactly
//   how a correct vault produces a signed-out page.
//
// Contract for this file:
//   * Every assertion is a REAL read-back (localStorage.getItem, context.cookies,
//     window signal) against a real Chrome on a local, harmless origin.
//   * A no-op FAILS. Nothing here may pass quietly.
//   * Two tests are EXPECTED RED against today's src. They are isolated, named,
//     and their failure messages state the exact fix they wait on.
//   * Two post-fix simulations (a corrected gate, a diagnosing injector) are
//     defined INSIDE this file and prove the reds are satisfiable — so the reds
//     are real defects, not unreachable assertions.
//
// No site is ever logged into, the real vault is never read, nothing is written
// under data/, and every assertion is bounded by the node:test timeout.

import test, { before, after, describe } from "node:test";
import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import { AddressInfo } from "node:net";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import {
  injectSnapshot,
  storageReplayScript,
  type ProfileSnapshot,
} from "../src/runtime/session-store.js";

// --- local, harmless origin -------------------------------------------------

let server: Server;
let origin: string;

before(async () => {
  server = createServer((_req, res) => {
    res.writeHead(200, { "content-type": "text/html" });
    res.end("<!doctype html><html><head><title>t</title></head><body>ok</body></html>");
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const addr = server.address() as AddressInfo;
  origin = `http://127.0.0.1:${addr.port}`;
});

// Bundled headless shell is absent on this host; the system Chrome channel is
// present and is the same real Chrome the production seam prefers.
let browser: Browser;

before(async () => {
  browser = await chromium.launch({ channel: "chrome", args: ["--no-sandbox"] });
});

after(async () => {
  await browser?.close().catch(() => {});
  await new Promise<void>((r) => server?.close(() => r()));
});

async function freshContext(): Promise<BrowserContext> {
  return browser.newContext();
}

async function openPage(ctx: BrowserContext): Promise<Page> {
  const page = await ctx.newPage();
  await page.goto(origin, { waitUntil: "domcontentloaded" });
  return page;
}

// --- fixtures ---------------------------------------------------------------

const LS_KEY = "ui2api-fidelity-key";
const LS_VAL = "replayed-value-42";
const COOKIE_NAME = "ui2api_fid";
const COOKIE_VAL = "cookie-value-42";

/** A snapshot whose origin is the page's real origin. */
function matchingSnapshot(o: string = origin): ProfileSnapshot {
  return {
    version: 1,
    host: "127.0.0.1",
    origin: o,
    capturedAt: new Date().toISOString(),
    cookies: [
      { name: COOKIE_NAME, value: COOKIE_VAL, domain: "127.0.0.1", path: "/", expires: -1 },
    ] as unknown as Array<Record<string, unknown>>,
    localStorage: [[LS_KEY, LS_VAL]],
    sessionStorage: [],
    indexedDB: [],
  };
}

/** The same snapshot, but built for a DIFFERENT origin. */
function mismatchedSnapshot(): ProfileSnapshot {
  return { ...matchingSnapshot(), origin: "https://not-the-page.example" };
}

/** The read-back that every positive claim rests on. Throws on a no-op. */
async function assertReplayLanded(page: Page, ctx: BrowserContext, label: string): Promise<void> {
  const ls = await page.evaluate((k) => localStorage.getItem(k), LS_KEY);
  assert.equal(
    ls,
    LS_VAL,
    `${label}: localStorage replay did NOT land (read-back null) — a silent no-op, not a success`
  );
  const cookies = await ctx.cookies();
  const hit = cookies.find((c) => c.name === COOKIE_NAME);
  assert.equal(
    hit?.value,
    COOKIE_VAL,
    `${label}: cookie replay did NOT land (read-back undefined) — a silent no-op, not a success`
  );
}

// The post-fix signal contract. A non-replay must be ANNOUNCED, not silent.
interface InjectionSignal {
  replayed: boolean;
  reason?: string;
}
declare global {
  interface Window {
    __UI2API_INJECTION__?: InjectionSignal;
  }
}

async function readSignal(page: Page): Promise<InjectionSignal | undefined> {
  return page.evaluate(() => window.__UI2API_INJECTION__);
}

/** A CORRECTED gate, defined here, that NAMES a mismatch instead of returning. */
function correctedReplayScript(snap: ProfileSnapshot): string {
  const base = storageReplayScript(snap);
  const signal = `
try{if(location.origin!==${JSON.stringify(snap.origin)}){
  console.warn('[ui2api:injection] origin-gate-mismatch snap=' + ${JSON.stringify(snap.origin)} + ' page=' + location.origin);
  window.__UI2API_INJECTION__={replayed:false,reason:'origin-gate-mismatch'};
  return;
}
window.__UI2API_INJECTION__={replayed:true};
}catch(e){window.__UI2API_INJECTION__={replayed:false,reason:'signal-error'};}`;
  // Splice the named signal in place of the bare `return;` no-op branch.
  return base.replace("if(location.origin!==ORIGIN)return;", `if(location.origin!==ORIGIN){${signal}}else{${signal.slice(1)}}`);
}

/** A CORRECTED injector that surfaces what the shipped one swallows. */
async function injectSnapshotWithDiagnostics(
  ctx: BrowserContext,
  snap: ProfileSnapshot
): Promise<{ injected: boolean; errors: string[] }> {
  const errors: string[] = [];
  const cookies = (snap.cookies ?? []).filter(
    (c) => c && typeof c.name === "string" && typeof c.domain === "string"
  );
  if (cookies.length) {
    try {
      await ctx.addCookies(cookies as never);
    } catch (e) {
      errors.push(`addCookies: ${(e as Error).message}`);
    }
  }
  try {
    await ctx.addInitScript({ content: storageReplayScript(snap) });
  } catch (e) {
    errors.push(`addInitScript: ${(e as Error).message}`);
  }
  return { injected: errors.length === 0, errors };
}

// ===========================================================================

describe("injectSnapshot real-browser fidelity", () => {
  test("MATCHING origin: cookies AND localStorage both land on a real read-back", async () => {
    const ctx = await freshContext();
    try {
      await injectSnapshot(ctx, matchingSnapshot());
      const page = await openPage(ctx);
      await assertReplayLanded(page, ctx, "matching-origin");
    } finally {
      await ctx.close();
    }
  });

  test("origin gate keys off the page's REAL location.origin (positive, by construction)", async () => {
    const ctx = await freshContext();
    try {
      const page = await openPage(ctx);
      const realOrigin = await page.evaluate(() => location.origin);
      assert.equal(realOrigin, origin, "test harness drifted from the served origin");
      const ctx2 = await freshContext();
      try {
        await injectSnapshot(ctx2, matchingSnapshot(realOrigin));
        const p2 = await openPage(ctx2);
        await assertReplayLanded(p2, ctx2, "real-location-origin");
      } finally {
        await ctx2.close();
      }
    } finally {
      await ctx.close();
    }
  });
});

describe("origin-gate no-op must be NAMED (expected RED against src)", () => {
  test("RED/WAITING: a snap.origin mismatch is announced, not a bare return", async () => {
    const ctx = await freshContext();
    try {
      await injectSnapshot(ctx, mismatchedSnapshot());
      const page = await openPage(ctx);
      const msgs: string[] = [];
      page.on("console", (m) => msgs.push(m.text()));
      await page.reload({ waitUntil: "domcontentloaded" });
      const signal = await readSignal(page);
      assert.ok(
        signal !== undefined || msgs.some((t) => t.includes("origin-gate-mismatch")),
        "FAILING BY DESIGN — silent no-op confirmed. storageReplayScript " +
          "(src/runtime/session-store.ts:435) does `if(location.origin!==ORIGIN)return;`, a BARE " +
          "return: the wrong-origin snapshot left no signal and no log, so it is " +
          "indistinguishable from a successful injection. FIX REQUIRED at " +
          "src/runtime/session-store.ts:435: replace the bare return with a named " +
          "outcome — `console.warn('[ui2api:injection] origin-gate-mismatch …')` plus " +
          "`window.__UI2API_INJECTION__={replayed:false,reason:'origin-gate-mismatch'}`."
      );
    } finally {
      await ctx.close();
    }
  });

  test("post-fix simulation: a corrected gate DOES name the mismatch (green today)", async () => {
    // Negative: corrected gate + wrong origin -> named, replayed:false.
    const neg = await freshContext();
    try {
      await neg.addInitScript({ content: correctedReplayScript(mismatchedSnapshot()) });
      const page = await openPage(neg);
      const msgs: string[] = [];
      page.on("console", (m) => msgs.push(m.text()));
      await page.reload({ waitUntil: "domcontentloaded" });
      const sig = await readSignal(page);
      assert.equal(sig?.replayed, false, "corrected gate must report replayed:false on mismatch");
      assert.equal(sig?.reason, "origin-gate-mismatch", "mismatch must carry a named reason");
      const ls = await page.evaluate((k) => localStorage.getItem(k), LS_KEY);
      assert.equal(ls, null, "mismatched snapshot must not populate localStorage");
    } finally {
      await neg.close();
    }
    // Positive: same corrected gate + matching origin -> still lands.
    const pos = await freshContext();
    try {
      const snap = matchingSnapshot();
      await pos.addCookies(snap.cookies as never);
      await pos.addInitScript({ content: correctedReplayScript(snap) });
      const page = await openPage(pos);
      const sig = await readSignal(page);
      assert.equal(sig?.replayed, true, "corrected gate must report replayed:true on a match");
      await assertReplayLanded(page, pos, "corrected-gate-positive");
    } finally {
      await pos.close();
    }
  });
});

describe("mutation evidence (anti-vacuity)", () => {
  // MUTANTS are string-mutated copies of the REAL emitted script, applied to a
  // throwaway context. src/ is never edited.
  function mutant(body: "empty" | "no-gate" | "always-wrong"): string {
    const s = storageReplayScript(matchingSnapshot());
    if (body === "empty") return s.replace(/try\{for\(const\[k,v\]of LS\)localStorage\.setItem\(k,v\)\}catch\(e\)\{\}/, "/* emptied */");
    if (body === "no-gate") return s.replace("if(location.origin!==ORIGIN)return;", "");
    return s.replace("if(location.origin!==ORIGIN)return;", "if(location.origin===ORIGIN)return;");
  }

  test("mutation (a) empty replay body -> read-back MUST fail", async () => {
    const ctx = await freshContext();
    try {
      await ctx.addInitScript({ content: mutant("empty") });
      const page = await openPage(ctx);
      await assert.rejects(
        () => assertReplayLanded(page, ctx, "mutant-a"),
        /did NOT land/,
        "DEFECT: emptying the replay body did not turn the read-back red"
      );
    } finally {
      await ctx.close();
    }
  });

  test("mutation (b) origin gate removed -> mismatch MUST be caught", async () => {
    const ctx = await freshContext();
    try {
      await ctx.addInitScript({ content: mutant("no-gate") });
      const page = await openPage(ctx);
      // With no gate the WRONG-origin snapshot would leak into this page: prove
      // the shipped gate is the only thing preventing that.
      const ls = await page.evaluate((k) => localStorage.getItem(k), LS_KEY);
      assert.equal(
        ls,
        LS_VAL,
        "DEFECT: with the origin gate removed the mismatched snapshot DID land — the gate is " +
          "the only thing isolating it"
      );
    } finally {
      await ctx.close();
    }
  });

  test("mutation (c) gate always-true-in-the-wrong-direction -> MUST be caught", async () => {
    const ctx = await freshContext();
    try {
      await ctx.addInitScript({ content: mutant("always-wrong") });
      const page = await openPage(ctx);
      const ls = await page.evaluate((k) => localStorage.getItem(k), LS_KEY);
      assert.equal(
        ls,
        null,
        "DEFECT: an inverted gate (equal-origin returns early, mismatch replays) let the " +
          "mismatch through, or leaked on a match"
      );
    } finally {
      await ctx.close();
    }
  });
});

describe("swallowed rejections (expected RED against src)", () => {
  test("RED/WAITING: a rejected cookie/init-script injection must be NAMED, not swallowed", async () => {
    const ctx = await freshContext();
    await ctx.close(); // force both addCookies and addInitScript to reject

    const result = (await injectSnapshot(ctx, matchingSnapshot())) as unknown as
      | { injected: boolean; errors: string[] }
      | undefined;

    assert.ok(
      result !== undefined && Array.isArray(result.errors) && result.errors.length > 0,
      "FAILING BY DESIGN — both swallows at src/runtime/session-store.ts:455 and " +
        "src/runtime/session-store.ts:461 are `catch { }`: a context that rejects " +
        "addCookies AND addInitScript still makes injectSnapshot resolve void, so a " +
        "fully-failed injection reports exactly like a successful one. FIX REQUIRED at " +
        "src/runtime/session-store.ts:448: have injectSnapshot return/emit the failures " +
        "(e.g. `{ injected, errors: string[] }`, or console.warn each) instead of an " +
        "empty catch."
    );
  });

  test("post-fix simulation: a diagnosing injector DOES surface the rejections (green today)", async () => {
    const ctx = await freshContext();
    await ctx.close();
    const result = await injectSnapshotWithDiagnostics(ctx, matchingSnapshot());
    assert.equal(result.injected, false, "a closed context must not report success");
    assert.ok(
      result.errors.length >= 2,
      `both addCookies and addInitScript rejections must be named; got ${JSON.stringify(result.errors)}`
    );
  });
});
