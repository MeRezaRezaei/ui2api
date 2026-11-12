// The wigolo tier may not INVENT a success, and a broken session may not become
// a silent logged-out run.
//
// Two defects, both the same species — an absent FACT read as a positive claim:
//
//   1. `dom.paste` / `dom.press` did `action_results?.find(...)?.output ?? { ok: true }`.
//      The daemon answers HTTP 200 for a page it read fine while an individual
//      action was skipped (the selector matched nothing), dropped by a version
//      skew, or never attempted. The absence therefore answered `{ ok: true }`
//      and the caller went on believing the text was pasted or the keys were
//      pressed. The native tier beside it is honest (`{insertedChars}` /
//      `{pressed}`), so the two tiers disagreed and the wigolo tier was the liar.
//      That is a FABRICATED SUCCESS — the project's core "no fabricated traffic"
//      invariant — and the corpus gate that exists for this class
//      (test/capability-untested-critical-path.test.ts) scans src/capabilities
//      ONLY, which is exactly why it never saw a sibling defect in src/plugin.
//
//   2. `getNativePage()` wrapped the vault read in a bare `catch {}`, so an
//      unreadable or unparseable session file silently produced NO cookies and
//      the caller believed it had driven the stored session.
//
// Hermetic: a stub wigolo daemon on loopback answers /health + /v1/fetch, so no
// real daemon, browser or site is involved — `WIGOLO_DAEMON_URL` points the
// runtime at it and autostart is disabled, so a failure here can never be a
// missing daemon. The session half writes real files under a temp dir.

import { createServer, type Server } from "node:http";
import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";
import { createWigoloContext, readStoredSessionCookies } from "../src/plugin/wigolo-context.js";
import type { WigoloFetchOutput } from "../src/runtime/wigolo.js";

// The payload the stub daemon answers the next /v1/fetch with. Typed as the
// daemon's OWN output shape, so a payload can never drift from what the real
// daemon emits (a test that invents its own field set proves nothing).
let nextPayload: WigoloFetchOutput = { url: "", title: "", markdown: "", metadata: {}, links: [], images: [], cached: false };

function startStubDaemon(): Promise<{ server: Server; url: string }> {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      if (req.method === "GET" && req.url === "/health") {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ status: "healthy" }));
        return;
      }
      if (req.method === "POST" && req.url === "/v1/fetch") {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify(nextPayload));
        return;
      }
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: "not_found", error_reason: "no stub route" }));
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      resolve({ server, url: `http://127.0.0.1:${port}` });
    });
  });
}

const BASE_URL = "https://example.test/chat";

function makeContext(): ReturnType<typeof createWigoloContext> {
  return createWigoloContext({ dataDir: "/tmp/ui2api-wigolo-fabricated-success" }, { baseUrl: BASE_URL });
}

// A page the daemon read FINE — markdown, no error, no challenge. The only thing
// wrong is that it carries no action_result for the action we asked for, which is
// precisely the shape that used to answer `{ ok: true }`.
function blankPage(): WigoloFetchOutput {
  return { url: BASE_URL, title: "Chat", markdown: "# the page rendered fine", metadata: {}, links: [], images: [], cached: false };
}

// A page the daemon read FINE, carrying results for a DIFFERENT action only.
function pageWithoutActionResult(): WigoloFetchOutput {
  return { ...blankPage(), action_results: [{ action_index: 0, type: "click", success: true, output: { clicked: true } }] };
}

async function refusal(p: Promise<unknown>): Promise<Error> {
  try {
    const value = await p;
    assert.fail(`expected a refusal, got a resolved value: ${JSON.stringify(value)}`);
  } catch (e) {
    // assert.fail throws too — a resolved {ok:true} must not pass as a refusal.
    if ((e as Error).message.startsWith("expected a refusal")) throw e;
    return e as Error;
  }
}

describe("wigolo may not invent a success (action_results)", () => {
  let server: Server;

  before(async () => {
    const started = await startStubDaemon();
    server = started.server;
    process.env.WIGOLO_DAEMON_URL = started.url;
    process.env.UI2API_WIGOLO_AUTOSTART = "0";
  });

  after(() => {
    server.close();
    delete process.env.WIGOLO_DAEMON_URL;
    delete process.env.UI2API_WIGOLO_AUTOSTART;
  });

  it("refuses a paste whose action_result is absent — never { ok: true }", async () => {
    nextPayload = pageWithoutActionResult();
    const err = await refusal(makeContext().dom.paste("#composer", "hello"));
    // The refusal names the ACTION that produced no result.
    assert.match(err.message, /wigolo refused/);
    assert.match(err.message, /"paste"/);
    // ...and it cannot be read as a success.
    assert.ok(!/\bok\b\s*[:=]\s*true/i.test(err.message), `message reads as a success: ${err.message}`);
  });

  it("refuses a press whose action_result is absent, and names keys", async () => {
    nextPayload = pageWithoutActionResult();
    const err = await refusal(makeContext().dom.press("#composer", ["Enter"]));
    assert.match(err.message, /wigolo refused/);
    assert.match(err.message, /"keys"/);
  });

  it("refuses when action_results is missing from the answer entirely", async () => {
    const { action_results: _dropped, ...noResults } = pageWithoutActionResult();
    nextPayload = noResults as WigoloFetchOutput;
    const err = await refusal(makeContext().dom.paste("#composer", "hello"));
    assert.match(err.message, /"paste"/);
  });

  it("refuses an entry whose output is empty (no output is not a landed input)", async () => {
    nextPayload = { ...pageWithoutActionResult(), action_results: [{ action_index: 0, type: "paste", success: false, output: null }] };
    const err = await refusal(makeContext().dom.paste("#composer", "hello"));
    assert.match(err.message, /"paste"/);
  });

  it("still succeeds when the entry IS present (no over-blocking)", async () => {
    nextPayload = { ...pageWithoutActionResult(), action_results: [{ action_index: 0, type: "paste", success: true, output: { insertedChars: 5 } }] };
    const pasted = await makeContext().dom.paste("#composer", "hello");
    assert.deepEqual(pasted, { insertedChars: 5 }, "the daemon's own output must pass through untouched");

    nextPayload = { ...pageWithoutActionResult(), action_results: [{ action_index: 0, type: "keys", success: true, output: { pressed: ["Enter"] } }] };
    const pressed = await makeContext().dom.press("#composer", ["Enter"]);
    assert.deepEqual(pressed, { pressed: ["Enter"] });
  });

  it("still returns markdown for a plain page read (click is not action-gated)", async () => {
    nextPayload = pageWithoutActionResult();
    assert.equal(await makeContext().dom.click("#composer"), "# the page rendered fine");
  });
});

describe("a broken stored session refuses instead of running logged-out", () => {
  let dir: string;

  before(() => {
    dir = mkdtempSync(join(tmpdir(), "ui2api-wigolo-session-"));
  });

  after(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  function write(name: string, body: string): string {
    const p = join(dir, name);
    writeFileSync(p, body);
    return p;
  }

  it("refuses an unparseable session, naming the session", () => {
    const p = write("corrupt.json", "{ this is not json");
    const err = (() => {
      try {
        readStoredSessionCookies(p, "example.test", false);
      } catch (e) {
        return e as Error;
      }
      assert.fail("expected a refusal, got a resolved value");
    })();
    assert.match(err.message, /session refused for example\.test/);
    assert.match(err.message, /not valid JSON/);
    assert.ok(err.message.includes(p), `the refusal must name the file it refused: ${err.message}`);
  });

  it("refuses JSON that is not a cookie array, naming the shape it got", () => {
    const p = write("object.json", '{"cookies":[]}');
    const err = (() => {
      try {
        readStoredSessionCookies(p, "example.test", false);
      } catch (e) {
        return e as Error;
      }
      assert.fail("expected a refusal, got a resolved value");
    })();
    assert.match(err.message, /session refused for example\.test/);
    assert.match(err.message, /not a cookie array/);
    assert.match(err.message, /object/);
  });

  it("refuses an UNREADABLE session (a directory is unreadable as a file)", () => {
    // EISDIR rather than chmod 000: a permissions-based unreadable case passes
    // silently when the suite runs as root, a shape-based one does not.
    const p = join(dir, "adir");
    mkdirSync(p, { recursive: true });
    const err = (() => {
      try {
        readStoredSessionCookies(p, "example.test", false);
      } catch (e) {
        return e as Error;
      }
      assert.fail("expected a refusal, got a resolved value");
    })();
    assert.match(err.message, /session refused for example\.test/);
    assert.match(err.message, /unreadable/);
  });

  it("refuses a MISSING session when auth was expected (the posture cannot be honoured)", () => {
    const missing = join(dir, "does-not-exist.json");
    const err = (() => {
      try {
        readStoredSessionCookies(missing, "example.test", true);
      } catch (e) {
        return e as Error;
      }
      assert.fail("expected a refusal, got a resolved value");
    })();
    assert.match(err.message, /session refused for example\.test/);
    assert.match(err.message, /no stored session/);
  });

  it("allows a MISSING session when anonymous is the declared posture (no over-blocking)", () => {
    assert.deepEqual(readStoredSessionCookies(join(dir, "nope.json"), "example.test", false), []);
  });

  it("returns a well-formed cookie array untouched", () => {
    const p = write("good.json", JSON.stringify([{ name: "sid", value: "abc", domain: "example.test" }]));
    assert.deepEqual(readStoredSessionCookies(p, "example.test", true), [{ name: "sid", value: "abc", domain: "example.test" }]);
  });
});

// A correct helper that nothing CALLS is a gate that cannot fire — the phantom
// gate this repo has been bitten by. getNativePage launches a real browser
// before it reads the session, so the refusal is unreachable from a hermetic
// test; these assertions read the production source instead and hold the wiring
// itself in place. Reverting the call site to the old bare `catch {}` fails here.
const REPO = process.cwd();

describe("the session refusal is WIRED into getNativePage", () => {
  const src = readFileSync(new URL("../src/plugin/wigolo-context.ts", import.meta.url), "utf8");

  function getNativePageBody(): string {
    const start = src.indexOf("async function getNativePage(");
    assert.notEqual(start, -1, "getNativePage must exist");
    const end = src.indexOf("\n  }\n", start);
    assert.notEqual(end, -1, "getNativePage must have a body");
    return src.slice(start, end);
  }

  it("getNativePage reads the session through the refusing reader", () => {
    assert.match(getNativePageBody(), /readStoredSessionCookies\(/);
  });

  it("getNativePage no longer swallows the read (no empty catch left in it)", () => {
    const body = getNativePageBody();
    assert.ok(!/catch\s*(\([^)]*\))?\s*\{\s*\}/.test(body), `getNativePage still swallows a failure: ${body}`);
  });

  it("no module in src/plugin/ answers an absent fact with an invented { ok: true }", () => {
    // WHY THIS RULE LIVES HERE AND NOT IN test/capability-untested-critical-path.test.ts.
    // That gate is THE fabrication gate, but every one of its rules is keyed to
    // RUNNER_DIR (src/capabilities) and to the http.ts dispatch table — the
    // listConversations arms, the driver answer arms, the wall-as-success arms.
    // src/plugin/ is named by no dispatch table and has none of those idioms, so
    // re-pointing those rules at it would produce a gate that passes because it
    // finds nothing: a green gate with a blind spot is exactly the failure that
    // let `?? { ok: true }` sit in src/plugin/wigolo-context.ts through a whole
    // corpus gate. The plugin layer therefore gets its OWN owner, scanning its
    // own directory — and it scans the WHOLE directory, not the one file this
    // goal happened to find, because a one-file pin leaves the next sibling free.
    // src/capabilities is deliberately NOT re-scanned here: that corpus already
    // has an owner, and two gates judging one corpus is duplicated logic that
    // rots the moment one of them is deleted.
    const pluginDir = join(REPO, "src", "plugin");
    const offenders = readdirSync(pluginDir)
      .filter((f) => f.endsWith(".ts"))
      .filter((f) => /(\?\?|\|\|)\s*\{\s*ok:\s*true\s*\}/.test(readFileSync(join(pluginDir, f), "utf8")));
    assert.deepEqual(offenders, [], `src/plugin/ invents a success in: ${offenders.join(", ")}`);
  });
});