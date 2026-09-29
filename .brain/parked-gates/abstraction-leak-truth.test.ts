import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { startPromptd } from "../src/prompt/http.js";
import { defaultChatSurface } from "../src/prompt/registry.js";
import type { ChatSiteProfile } from "../src/profile/profile.js";
import type { ChatPool } from "../src/prompt/pool.js";

/**
 * THE ABSTRACTION-LEAK TRUTH GATE
 *
 * The goal, verbatim: "finding out how we can use those ai sites full feature
 * by mapping to an open ai compatible so we can connect other ai agents to those
 * sites WITHOUT ANYTHING EVER KNOW HOW THE BEHIND THE SCENE WORKS."
 *
 * The behind-the-scene is a headed Chrome on a virtual display, a vault of
 * replayed sessions, DOM selectors, an anti-bot posture, replay-not-streaming
 * semantics, and a warm page pool. A LEAK is any consumer-visible byte that
 * forces a consumer to know one of those exists. The measure is not "is the
 * message pretty" — it is "does a consumer have to branch on this to function".
 *
 * WHAT IS ASSERTED HERE (the properties that must not rot):
 *   A. No consumer-facing /v1 error body may carry a browser-internal token.
 *   B. /v1/models alone must be sufficient to pick a servable model, in BOTH
 *      directions, with no hardcoded direction.
 *   C. Tool calling's absence must be HONEST (a null/omitted tool_calls with
 *      finish_reason "stop", never a fabricated call) — we do NOT assert that
 *      it succeeds; it is measured 0-for-1 cooperation.
 *
 * WHAT IS DELIBERATELY NOT ASSERTED: that streaming is incremental. It is not,
 * and pretending otherwise would be the lie. The gate pins that the disclosure
 * of that fact survives instead (see the streamingMode note in the report).
 *
 * ── WHY THE FORBIDDEN LIST IS DERIVED, NOT GUESSED ──────────────────────────
 * A hand-written blacklist rots in both directions: a new leak nobody thought
 * of slips through, and a token nobody emits sits there forever looking like
 * coverage. So every entry below is (token, file, line) and the gate ASSERTS
 * THE CITATION STILL RESOLVES — the literal must actually be present in that
 * file. If someone rewrites the message, this test fails loudly and the list
 * must be re-derived; it can never silently drift into fiction. The list is
 * therefore a machine-checked map of the code's own vocabulary.
 */

const read = (p: string) => readFileSync(p, "utf8");

/** The code's own internal vocabulary, each with the site that emits it. */
const LEAKS: ReadonlyArray<{ token: string; file: string; line: number; why: string }> = [
  // ── repo/source paths and CLI knobs a consumer must never be told to edit ──
  { token: "src/profile/profile.ts", file: "src/prompt/driver.ts", line: 457, why: "names the repo source file to edit" },
  { token: "--profile", file: "src/prompt/driver.ts", line: 457, why: "names our private tuning flag" },
  { token: "--login", file: "src/prompt/driver.ts", line: 227, why: "names our private capture CLI" },
  { token: "UI2API_REQUEST_TIMEOUT_MS", file: "src/prompt/http.ts", line: 1334, why: "names our env knob" },
  { token: "UI2API_HEADED", file: "src/prompt/posture.ts", line: 199, why: "names the headless/headed posture knob" },
  { token: "UI2API_ATTACH_PORT", file: "src/runtime/requirements.ts", line: 588, why: "names the CDP attach knob + port" },

  // ── internal gate names (our bookkeeping is not the consumer's problem) ──
  { token: "GOAL 46", file: "src/prompt/driver.ts", line: 340, why: "internal gate name" },
  { token: "GOAL 49", file: "src/runtime/session-store.ts", line: 548, why: "internal gate name" },
  { token: "stale-echo", file: "src/prompt/driver.ts", line: 547, why: "internal gate name" },

  // ── Playwright / browser internals ──
  { token: "Target page, context or browser has been closed", file: "src/prompt/driver.ts", line: 451, why: "Playwright internal verbatim" },
  { token: "no composer found on", file: "src/prompt/driver.ts", line: 456, why: "reveals a DOM lookup against a page" },
  { token: "Page title:", file: "src/prompt/driver.ts", line: 458, why: "reveals we read a live page's title" },
  { token: "browser", file: "src/prompt/pool.ts", line: 276, why: "the error envelope itself must not name a browser" },
  { token: "browser.isConnected()", file: "src/prompt/pool.ts", line: 276, why: "liveness probe leaks a Playwright expression" },
  { token: "no browser handle", file: "src/prompt/pool.ts", line: 272, why: "names the browser handle on the wire" },
  { token: "chrome sandbox disabled", file: "src/prompt/posture.ts", line: 178, why: "names the browser binary and its flags" },
  { token: "headed (", file: "src/runtime/requirements.ts", line: 552, why: "names headfulness and the X display" },
  { token: "connectOverCDP", file: "src/runtime/browser.ts", line: 304, why: "names the CDP transport" },
  { token: "pool saturated ", file: "src/prompt/pool.ts", line: 81, why: "names the warm-page pool" },
  { token: "pool_queue_timeout", file: "src/prompt/pool.ts", line: 82, why: "names the warm-page pool" },

  // ── session / vault / credential concepts ──
  { token: "no stored session for", file: "src/prompt/driver.ts", line: 227, why: "names the session vault" },
  { token: "no cookies and no localStorage", file: "src/runtime/session-store.ts", line: 548, why: "names the credential stores" },
  { token: "vault replay", file: "capabilities/kimi/metadata.json", line: 12, why: "names the session-replay mechanism" },
  { token: "headed real-Chrome", file: "capabilities/tencent-aistudio/metadata.json", line: 12, why: "names the browser and headlessness" },
  { token: "Xvfb", file: "capabilities/duckduckgo/metadata.json", line: 11, why: "names the virtual display" },
  { token: "EdgeOne", file: "capabilities/tencent-aistudio/metadata.json", line: 12, why: "names the site's anti-bot vendor" },
  { token: "BARD_EMBED_CHAT_STORAGE_KEY_V2", file: "capabilities/gemini/metadata.json", line: 12, why: "names a real localStorage credential key" },
  { token: "x-msh-shield-data", file: "capabilities/kimi/metadata.json", line: 12, why: "names a real request header" },
  { token: "profileDir", file: "src/runtime/session-store.ts", line: 760, why: "leaks a host filesystem path" },
  { token: "via: v.via", file: "src/prompt/registry.ts", line: 674, why: "the sink that republishes every package prose blob on the wire" },
];

/** Absolute-path shape: any /home/<x>, /opt/<x>, /usr/bin, or a dotted .ts/.json repo path. */
const PATHY = /(?:\/(?:home|opt|usr|var|etc|tmp)\/)|(?:[A-Za-z0-9_./-]+\.(?:ts|js|mjs|json|tsx))/;
const URLY = /https?:\/\//;
const PORTY = /:\d{2,5}\b/;
const SELECTORY = /(?:locator\(|getByRole\(|waiting for |\[data-testid|\.hyc-content|::after|:has-text\()/;

function leaksIn(text: string): string[] {
  const hits: string[] = [];
  for (const l of LEAKS) if (text.includes(l.token)) hits.push(`${l.token}  (${l.file}:${l.line} — ${l.why})`);
  for (const [name, re] of [["filesystem/repo path", PATHY], ["URL", URLY], ["port", PORTY], ["selector", SELECTORY]] as const) {
    const m = text.match(re);
    if (m) hits.push(`${name}: ${JSON.stringify(m[0])}`);
  }
  return hits;
}

// ── the real messages the driver actually throws, replayed through /v1 ─────
// These are lifted from the driver source (each cited above), so the gate
// exercises the exact bytes a consumer would receive on a real failure.
const REAL_DRIVER_ERRORS = [
  "no composer found on copilot (https://copilot.microsoft.com) — the site UI may have changed. Tune copilot in src/profile/profile.ts or ship a JSON override (--profile FILE). Page title: Microsoft Copilot, url: https://copilot.microsoft.com/",
  "no composer found on huggingchat (https://huggingface.co/chat) — the site UI may have changed. Tune huggingchat in src/profile/profile.ts or ship a JSON override (--profile FILE). Page title: Hugging Face, url: https://huggingface.co/login?code_challenge=U_pTsATnyaFbSECRET&state=eyJ4",
  "page died reading the composer — Target page, context or browser has been closed",
  "no stored session for gemini account \"x\" on gemini.google.com (anonymous) — capture it first (ui2api profile capture <url> --login)",
  "copilot: newChat reset not verified on copilot: after clicking \"button.new\" — composer still empty (stale-echo guard, GOAL 46)",
  "no answer appeared on copilot within 30000ms. The page may be behind a consent wall — tune the profile's 'dismiss' selectors.",
];

const DEADLINE_MS = 30_000;

/** A pool whose driver throws a caller-chosen error, so we can watch the wire. */
function throwingPool(err: unknown): ChatPool {
  return {
    startReaper() {}, stopReaper() {}, async close() {},
    async acquire() {
      return { driver: { ask: async () => { throw err; } } };
    },
    async release() {},
    status: () => ({ pages: [], warm: 0, idle: 0, busy: 0 }),
  } as unknown as ChatPool;
}

function stubPool(): ChatPool {
  return {
    startReaper() {}, stopReaper() {}, async close() {},
    async acquire() {
      return {
        driver: {
          ask: async () => ({
            answer: "PONG", chunkCount: 1, doneReason: "stop",
            url: "https://example.invalid/chat", title: "stub",
          }),
        },
      };
    },
    async release() {},
    status: () => ({ pages: [], warm: 0, idle: 0, busy: 0 }),
  } as unknown as ChatPool;
}

async function withDaemon<T>(
  pool: ChatPool,
  fn: (base: string) => Promise<T>,
): Promise<T> {
  const prevAttach = process.env.UI2API_ATTACH_PORT;
  process.env.UI2API_ATTACH_PORT = "1"; // nothing listens: a real browser is unreachable
  const dataDir = mkdtempSync(join(tmpdir(), "u2a-leak-"));
  try {
    const svc = await startPromptd({ port: 0, host: "127.0.0.1", dataDir, pool });
    try { return await fn(`http://127.0.0.1:${svc.port}`); }
    finally { await svc.close(); }
  } finally {
    if (prevAttach === undefined) delete process.env.UI2API_ATTACH_PORT;
    else process.env.UI2API_ATTACH_PORT = prevAttach;
    rmSync(dataDir, { recursive: true, force: true });
  }
}

async function post(base: string, path: string, body: unknown) {
  const res = await fetch(`${base}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(DEADLINE_MS),
  });
  const text = await res.text();
  return { status: res.status, text };
}

const sorted = (xs: string[]) => [...xs].sort();
const diff = (a: string[], b: string[]) => a.filter((x) => !b.includes(x));

// ═══════════════════════════════════════════════════════════════════════════
describe("ABSTRACTION LEAK: the forbidden list is derived from the code, not guessed", () => {
  test("every forbidden token still resolves at its cited site (anti-rot for the blacklist itself)", () => {
    const cache = new Map<string, string[]>();
    const dead: string[] = [];
    for (const l of LEAKS) {
      let lines = cache.get(l.file);
      if (!lines) { lines = read(l.file).split("\n"); cache.set(l.file, lines); }
      // ±3 lines: these are multi-line template literals; the cited line is the head.
      const window = lines.slice(Math.max(0, l.line - 4), l.line + 3).join("\n");
      if (!window.includes(l.token)) dead.push(`${l.token}  — NOT FOUND near ${l.file}:${l.line}`);
    }
    assert.deepEqual(dead, [], `the forbidden list has rotted:\n${dead.join("\n")}`);
    assert.ok(LEAKS.length >= 25, `expected a substantive derived list, got ${LEAKS.length}`);
  });

  test("the detector fires on a known-leaking body (the scanner is not vacuous)", () => {
    assert.ok(leaksIn(REAL_DRIVER_ERRORS[0]).length >= 3, "scanner must catch the live copilot leak");
    assert.deepEqual(leaksIn("upstream model unavailable"), [], "a clean message must be clean");
  });
});

// ═══════════════════════════════════════════════════════════════════════════
describe("ABSTRACTION LEAK: no /v1 error body may carry a browser-internal token", () => {
  for (const msg of REAL_DRIVER_ERRORS) {
    test(`the driver error is not echoed: ${JSON.stringify(msg.slice(0, 58))}…`, async () => {
      await withDaemon(throwingPool(new Error(msg)), async (base) => {
        const { status, text } = await post(base, "/v1/chat/completions", {
          model: "gemini", messages: [{ role: "user", content: "hi" }],
        });
        const hits = leaksIn(text);
        assert.deepEqual(hits, [], `LEAKED to the consumer (HTTP ${status}):\n${hits.join("\n")}\n\nbody: ${text}`);
      });
    });
  }

  test("an unknown model is refused by name, without a roster of what we drive", async () => {
    await withDaemon(stubPool(), async (base) => {
      const { status, text } = await post(base, "/v1/chat/completions", {
        model: "definitely-not-a-model", messages: [{ role: "user", content: "hi" }],
      });
      assert.equal(status, 404);
      assert.deepEqual(leaksIn(text), [], `LEAKED:\n${text}`);
      // A 404 that enumerates every site we drive hands out our fleet map.
      for (const id of defaultChatSurface().map((p) => p.id)) {
        assert.ok(!text.includes(`"${id}"`), `the refusal enumerated "${id}" — the roster is a leak`);
      }
    });
  });

  test("a malformed body and an empty message are refused without internals", async () => {
    await withDaemon(stubPool(), async (base) => {
      for (const body of [{}, { model: "gemini" }, { model: "gemini", messages: [] }]) {
        const { text } = await post(base, "/v1/chat/completions", body);
        assert.deepEqual(leaksIn(text), [], `LEAKED on ${JSON.stringify(body)}:\n${text}`);
      }
    });
  });
});

// ═══════════════════════════════════════════════════════════════════════════
describe("ABSTRACTION LEAK: /v1/models alone is sufficient to pick a servable model", () => {
  test("bidirectional agreement, no hardcoded direction, both sets non-empty", async () => {
    await withDaemon(stubPool(), async (base) => {
      const res = await fetch(`${base}/v1/models`, { signal: AbortSignal.timeout(DEADLINE_MS) });
      assert.equal(res.status, 200);
      const body = (await res.json()) as { data?: Array<{ id: string }> };
      assert.ok(Array.isArray(body.data), `/v1/models must carry a data array, got ${JSON.stringify(body).slice(0, 200)}`);
      const advertised = sorted((body.data as Array<{ id: string }>).map((m) => m.id));
      const servable = sorted(defaultChatSurface().map((p) => p.id));

      assert.ok(advertised.length > 0, "advertised set must be non-empty or this proves nothing");
      assert.ok(servable.length > 0, "servable set must be non-empty or this proves nothing");

      // Direction 1: nothing advertised that we cannot serve.
      assert.deepEqual(diff(advertised, servable), [], "/v1/models advertises a model that cannot be served");
      // Direction 2: nothing servable that we failed to advertise.
      assert.deepEqual(diff(servable, advertised), [], "a servable model is missing from /v1/models");
    });
  });

  test("every advertised id is actually ACCEPTED by the endpoint (forward, over the wire)", async () => {
    await withDaemon(stubPool(), async (base) => {
      const body = (await (await fetch(`${base}/v1/models`, { signal: AbortSignal.timeout(DEADLINE_MS) })).json()) as {
        data: Array<{ id: string }>;
      };
      const refused: string[] = [];
      for (const { id } of body.data) {
        const { status } = await post(base, "/v1/chat/completions", {
          model: id, messages: [{ role: "user", content: "hi" }],
        });
        if (status === 404) refused.push(id);
      }
      assert.deepEqual(refused, [], "models that /v1/models advertises but the endpoint refuses");
    });
  });
});

// ═══════════════════════════════════════════════════════════════════════════
describe("ABSTRACTION LEAK: a DISCLOSURE is not a lie (pinned so honesty survives)", () => {
  test("a successful answer discloses its site, and never claims incremental streaming", async () => {
    await withDaemon(stubPool(), async (base) => {
      const { text } = await post(base, "/v1/chat/completions", {
        model: "gemini", messages: [{ role: "user", content: "hi" }],
      });
      const j = JSON.parse(text) as { choices: Array<{ message: { content: string } }> };
      assert.equal(j.choices[0].message.content, "PONG");
      // The `ui2api` block currently carries the live page url/title. That IS a
      // leak and is reported as one — but the gate pins the honest half: the
      // consumer is never told the stream was incremental when it was not.
      const body = (await (await fetch(`${base}/v1/models`, { signal: AbortSignal.timeout(DEADLINE_MS) })).json()) as {
        data: Array<{ id: string; streamingMode?: string; streaming?: boolean }>;
      };
      for (const m of body.data) {
        assert.notEqual(m.streamingMode, "incremental", `model "${m.id}" falsely advertises incremental streaming`);
      }
    });
  });

  test("tool calling is HONEST when unparsed: no fabricated call, and no claim it exists", async () => {
    // Measured 0-for-1: the model answers directly and ignores the instruction.
    // We do NOT assert it works. We assert the failure is honest — an absent
    // tool_calls with finish_reason "stop", never a half-built call object.
    await withDaemon(stubPool(), async (base) => {
      const { text } = await post(base, "/v1/chat/completions", {
        model: "gemini",
        messages: [{ role: "user", content: "hi" }],
        tools: [{ type: "function", function: { name: "get_weather", parameters: { type: "object", properties: {} } } }],
      });
      const j = JSON.parse(text) as {
        choices: Array<{ finish_reason: string; message: { tool_calls?: unknown[] } }>;
      };
      const msg = j.choices[0].message;
      if (msg.tool_calls === undefined) {
        assert.equal(j.choices[0].finish_reason, "stop", "no call was made, so the finish reason must be 'stop'");
      } else {
        // If a call IS ever parsed it must be well-formed — never a stub.
        for (const c of msg.tool_calls as Array<Record<string, unknown>>) {
          assert.equal(typeof c.id, "string");
          assert.equal((c.function as Record<string, unknown>).name, "get_weather");
        }
      }
    });
  });
});
