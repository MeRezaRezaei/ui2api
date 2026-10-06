import { strict as assert } from "node:assert";
import { test } from "node:test";

import {
  CHALLENGE_MARKERS,
  CLASS_PRECONDITIONS,
  NON_ANSWER_TEXT_PATTERNS,
  NO_ANSWER_REFUSAL_PATTERNS,
  UNMATCHED_SELECTOR_PATTERNS,
  VERIFICATION_CLASSES,
  COMPOSER_PROBE_SITE_HOLE,
  capabilityDataEvidence,
  challengeMarkerIn,
  composerRefusalIn,
  composerRefusalMatcher,
  classifyOutcome,
  CONTROL_ABSENT_PATTERNS,
  classPrecondition,
  controlAbsentIn,
  emptyCapabilityResult,
  falsifiesClaim,
  argumentScopedClasses,
  assertsNoMeasurementClasses,
  notProbedDisposition,
  HAZARD_SCOPES,
  NOT_PROBED_REASONS,
  MANIFEST_MUTATION_MARKER,
  declaredNotProbedPrecondition,
  loginMarkerIn,
  noAnswerRefusalIn,
  nonAnswerTextIn,
  unmatchedSelectorIn,
  unmeasuredAfterMeasuredResponse,
} from "../src/prompt/verification-class.js";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { NO_ANSWER_REFUSAL_RE, redactInternalError, renderNoAnswerRefusal, RETRY } from "../src/prompt/error-redaction.js";
// The RUNNER's own exported refusal clause — imported, never retyped. See the
// case block at the foot of this file for why a copy would be the defect.
import { NO_TRANSCRIPT_CONTROL_REFUSAL } from "../src/capabilities/youtube.js";
import { controlAbsentClauses } from "../src/prompt/verification-class.js";

// The classifier is pure, so every pin below is hermetic: no browser, no
// network, no clock. The inputs are the values the DEPLOYED service actually
// reported in the 2026-09-30 sweep (capabilities/model-verification.json), not
// invented ones.

const IDLE = { busy: 0, total: 4, queued: 0 };
const BUSY = { busy: 3, total: 4, queued: 2 };

/**
 * A composer refusal, AS THE WIRE CARRIES IT.
 *
 * This used to be a hand-typed copy of the DRIVER'S OWN INTERNAL sentence
 * (`no composer found on <site> - the site UI may have changed. …`). That
 * sentence never reaches a client — `redactInternalError` rewrites it — so every
 * case below was pinned against text no measurement can ever supply, which is
 * exactly how `COMPOSER-DRIFT` sat in the classifier as a rule that could not
 * fire. The helper now projects the driver's own throw through the OWNER's own
 * projection (`wireComposerRefusal`, below), so these cases are stated in the
 * words the daemon actually hands a client.
 */
const NO_COMPOSER = (site: string): string => wireComposerRefusal(site);

// ── the three anti-bot rows ──────────────────────────────────────────────────

test("WALL-CHALLENGE: a Cloudflare interstitial the server reported is a wall, never a login", () => {
  const c = classifyOutcome({
    httpStatus: 502,
    message: NO_COMPOSER("grok"),
    page: { title: "Attention Required! | Cloudflare", url: "https://grok.com/" },
    poolAtRequest: IDLE,
  });
  assert.equal(c.cls, "WALL-CHALLENGE");
  assert.match(c.reason, /attention required/);
});

test("WALL-CHALLENGE: the Cloudflare 'Just a moment...' interstitial is the same class", () => {
  const c = classifyOutcome({
    httpStatus: 502,
    message: NO_COMPOSER("perplexity"),
    page: { title: "Just a moment...", url: "https://www.perplexity.ai/" },
    poolAtRequest: IDLE,
  });
  assert.equal(c.cls, "WALL-CHALLENGE");
  assert.match(c.reason, /just a moment/);
});

test("WALL-CHALLENGE: a Vercel Security Checkpoint is the same class", () => {
  const c = classifyOutcome({
    httpStatus: 502,
    message: NO_COMPOSER("t3chat"),
    page: { title: "Vercel Security Checkpoint", url: "https://t3.chat/" },
    poolAtRequest: IDLE,
  });
  assert.equal(c.cls, "WALL-CHALLENGE");
  assert.match(c.reason, /security checkpoint/);
});

// ── the four loaded-but-no-composer rows ────────────────────────────────────

for (const [model, title, url] of [
  ["blackbox", "Blackbox: The high-trust platform for frontier inference", "https://www.blackbox.ai/"],
  ["codex", "Codex in ChatGPT | AI Coding Agents for Software Engineering", "https://chatgpt.com/codex/"],
  ["copilot", "Microsoft Copilot", "https://copilot.microsoft.com/"],
  ["notion", "The AI workspace that works for you. | Notion", "https://www.notion.com/"],
] as const) {
  test(`COMPOSER-DRIFT: ${model} loaded a real product page with no composer and no login wall`, () => {
    const c = classifyOutcome({
      httpStatus: 502,
      message: NO_COMPOSER(model),
      page: { title, url },
      poolAtRequest: IDLE,
    });
    assert.equal(c.cls, "COMPOSER-DRIFT", `${model} expected COMPOSER-DRIFT, got ${c.cls}: ${c.reason}`);
  });
}

// ── the classes that already existed must still classify the same ───────────

test("SIGN-OUT: the server's own 'requires sign-in' message stays SIGN-OUT", () => {
  const c = classifyOutcome({
    httpStatus: 502,
    message: "no answer appeared on kimi within 60000ms. This site requires sign-in. sign in once via `ui2api analyse https://www.kimi.ai --login`",
    poolAtRequest: IDLE,
  });
  assert.equal(c.cls, "SIGN-OUT");
});

test("SIGN-OUT: a reported /sign_in page is a sign-out, NOT composer drift", () => {
  const c = classifyOutcome({
    httpStatus: 502,
    message: NO_COMPOSER("deepseek"),
    page: { title: "DeepSeek - Into the Unknown", url: "https://chat.deepseek.com/sign_in" },
    poolAtRequest: IDLE,
  });
  assert.equal(c.cls, "SIGN-OUT");
  assert.match(c.reason, /sign-in surface/);
});

test("SIGN-OUT: a reported /login redirect is a sign-out, NOT composer drift", () => {
  for (const [title, url] of [
    ["Sign in - Claude", "https://claude.ai/login?from=logout&reauth=1"],
    ["Hugging Face - The AI community building the future.", "https://huggingface.co/login?next=https%3A%2F%2Fh"],
    ["Poe - Fast, Helpful AI Chat", "https://poe.com/login?redirect_url=%2F"],
  ] as const) {
    const c = classifyOutcome({ httpStatus: 502, message: NO_COMPOSER("x"), page: { title, url }, poolAtRequest: IDLE });
    assert.equal(c.cls, "SIGN-OUT", `${url} expected SIGN-OUT, got ${c.cls}`);
  }
});

test("ANSWERS: HTTP 200 with real model output is ANSWERS", () => {
  const c = classifyOutcome({ httpStatus: 200, answerText: "Duck.ai said GPT-5.6 Luna PONG 2nd opinion", message: "", poolAtRequest: IDLE });
  assert.equal(c.cls, "ANSWERS");
});

test("CONTENDED-TIMEOUT: no response at a BUSY pool is contention, and only there", () => {
  const c = classifyOutcome({ httpStatus: 0, noResponse: true, message: "no response within 150000ms (client abort)", poolAtRequest: BUSY });
  assert.equal(c.cls, "CONTENDED-TIMEOUT");
});

// ── the two actions must NOT share one class (criterion 1) ─────────────────

test("the wall and the drift are DISTINCT classes — a page cannot be both", () => {
  const wall = VERIFICATION_CLASSES.indexOf("WALL-CHALLENGE");
  const drift = VERIFICATION_CLASSES.indexOf("COMPOSER-DRIFT");
  assert.notEqual(wall, drift);
  assert.notEqual(wall, -1);
  assert.notEqual(drift, -1);

  // Same status, same idle pool, same "no composer" message — the ONLY thing
  // that differs is the reported page, and the class follows the page.
  const base = { httpStatus: 502, message: NO_COMPOSER("grok"), poolAtRequest: IDLE };
  const asWall = classifyOutcome({ ...base, page: { title: "Attention Required! | Cloudflare", url: "https://grok.com/" } });
  const asDrift = classifyOutcome({ ...base, page: { title: "Grok", url: "https://grok.com/" } });
  assert.equal(asWall.cls, "WALL-CHALLENGE");
  assert.equal(asDrift.cls, "COMPOSER-DRIFT");
});

// ── precedence: a challenge interstitials a login page too ──────────────────

test("a challenge beats a login on the same page — 'capture a session' is the wrong action for a bot wall", () => {
  const c = classifyOutcome({
    httpStatus: 502,
    message: NO_COMPOSER("x"),
    page: { title: "Just a moment... | Cloudflare", url: "https://example.com/login" },
    poolAtRequest: IDLE,
  });
  assert.equal(c.cls, "WALL-CHALLENGE");
});

// ── no class may be a free-text escape hatch (criterion 2) ──────────────────

test("every class in the closed set declares a machine-checkable precondition", () => {
  for (const c of VERIFICATION_CLASSES) {
    const p = classPrecondition(c);
    assert.ok(p, `${c} has no precondition`);
    assert.ok(Array.isArray(p.requiredFields), `${c}.requiredFields is not an array`);
    assert.equal(typeof p.requiresPoolState, "boolean", `${c}.requiresPoolState is not boolean`);
    assert.equal(typeof p.requiresIdlePool, "boolean", `${c}.requiresIdlePool is not boolean`);
  }
});

test("the two new classes require a measured page and an idle pool; UNMEASURED requires nothing", () => {
  for (const c of ["WALL-CHALLENGE", "COMPOSER-DRIFT"] as const) {
    const p = classPrecondition(c);
    assert.ok(p.requiredFields.includes("observedPage"), `${c} must require observedPage`);
    assert.ok(p.requiredFields.includes("evidence"), `${c} must require evidence`);
    assert.ok(p.requiresPoolState, `${c} must require pool state`);
    assert.ok(p.requiresIdlePool, `${c} must require an idle pool`);
  }
  assert.deepEqual(classPrecondition("UNMEASURED").requiredFields, []);
});

test("a measured response the rule cannot honestly file is UNCLASSIFIED, never a class", () => {
  // An unknown 503 with no page and no recognisable message. Parking it in
  // UNMEASURED says "never reached" when a 503 WAS reached; parking it in
  // SIGN-OUT asserts a credential problem nobody observed.
  const c = classifyOutcome({ httpStatus: 503, message: "upstream unavailable", poolAtRequest: IDLE });
  assert.equal(c.cls, "UNCLASSIFIED");
  assert.notEqual(c.cls, "UNMEASURED");
});

test("'no composer found' with NO reported page is the PAGE-LESS twin, never a class that claims a cause", () => {
  // This case used to assert UNCLASSIFIED, and it passed for the wrong reason: it
  // fed the DRIVER'S INTERNAL sentence, which the old `/no composer found/i`
  // matcher matched — but no wire row carries that sentence, so the case was
  // pinning a state no measurement can be in. Fed the SENTENCE THE WIRE ACTUALLY
  // CARRIES, the page-less row is `UNATTRIBUTED-NO-COMPOSER` — a real class,
  // reached by a real measurement, which asserts the CONDITION and refuses to
  // assert the CAUSE. That is the honest answer, and it is deliberately not
  // COMPOSER-DRIFT: with no page, a sign-in surface and an anti-bot wall were
  // never ruled out, so "retune the selectors" would be a fabrication.
  const c = classifyOutcome({ httpStatus: 502, message: NO_COMPOSER("mystery"), poolAtRequest: IDLE });
  assert.equal(c.cls, "UNATTRIBUTED-NO-COMPOSER", `the page-less composer refusal lost its class: ${c.cls}: ${c.reason}`);
  assert.notEqual(c.cls, "COMPOSER-DRIFT", "a row with NO page must never claim the retune — the page is the whole evidence for a cause");
  assert.match(c.reason, /NO CAUSE IS ESTABLISHED/);
});

test("no response at an IDLE pool is UNCLASSIFIED, not contention and not a class", () => {
  const c = classifyOutcome({ httpStatus: 0, noResponse: true, message: "client abort", poolAtRequest: IDLE });
  assert.equal(c.cls, "UNCLASSIFIED");
});

test("the marker tables are finite and reviewable, and empty-ish input matches nothing", () => {
  assert.ok(CHALLENGE_MARKERS.length > 0);
  assert.equal(challengeMarkerIn({ title: "Some Product Page", url: "https://example.com/" }), null);
  assert.equal(loginMarkerIn({ title: "Some Product Page", url: "https://example.com/" }), null);
  // A query string mentioning login is not a login page — only the PATH counts.
  assert.equal(loginMarkerIn({ title: "Docs", url: "https://example.com/docs?next=/login" }), null);
  assert.ok(loginMarkerIn({ title: "Docs", url: "https://example.com/login" }));
});

// ── RULE 9 predicate: UNMEASURED after a measured response (criterion 5) ────

test("unmeasuredAfterMeasuredResponse: the exact 7-row shape this goal fixes IS reported", () => {
  const legacy = [
    { model: "grok", class: "UNMEASURED", evidence: "POST /v1/chat/completions {model:grok} -> HTTP 502 in 80087ms at pool 0/3 idle" },
    { model: "notion", class: "UNMEASURED", evidence: "POST -> HTTP 502 in 30533ms at pool 0/4 idle" },
  ];
  const bad = unmeasuredAfterMeasuredResponse(legacy);
  assert.equal(bad.length, 2, `expected both legacy rows reported, got ${JSON.stringify(bad)}`);
  assert.ok(bad.some((s) => s.includes("grok")));
  assert.ok(bad.some((s) => s.includes("HTTP 502")));
});

test("unmeasuredAfterMeasuredResponse: a genuinely-never-reached row is NOT reported", () => {
  const good = [{ model: "brand-new", class: "UNMEASURED", evidence: "not probed in this sweep" }];
  assert.deepEqual(unmeasuredAfterMeasuredResponse(good), []);
});

test("unmeasuredAfterMeasuredResponse: a non-UNMEASURED row quoting a status is NOT its business", () => {
  const rows = [{ model: "gemini", class: "ANSWERS", evidence: "HTTP 200 in 24204ms" }];
  assert.deepEqual(unmeasuredAfterMeasuredResponse(rows), []);
});

test("unmeasuredAfterMeasuredResponse: a bare UNMEASURED row with no evidence is not flagged", () => {
  assert.deepEqual(unmeasuredAfterMeasuredResponse([{ model: "x", class: "UNMEASURED" }]), []);
});

test("CLASS_PRECONDITIONS covers exactly the closed set — no orphan, no gap", () => {
  assert.deepEqual(Object.keys(CLASS_PRECONDITIONS).sort(), [...VERIFICATION_CLASSES].sort());
});

// ── the two conditions GOAL 164 added a class for ───────────────────────────
//
// v0 returned HTTP 200 at an idle pool carrying 'Exploring ideas...' — a status
// string from the site's own agent-activity region, not the answer. venice
// never returned 200 at all: its answer selectors matched ZERO nodes while the
// page held the answer. Neither row could be filed honestly under any existing
// member, so the set was widened ON PURPOSE, and every pin below holds the
// widening to the same standard the six original classes were held to.

const V0_EVIDENCE =
  "POST /v1/chat/completions {model:v0, prompt 'Reply with exactly: PONG'} -> HTTP 200 in 13543ms at pool 0/3 IDLE, queued 0, and the body carried the answer text 'Exploring ideas...'. A real 200, real content, from v0's own site, that is NOT the requested token.";

const VENICE_EVIDENCE =
  "POST /v1/chat/completions {model:venice} -> HTTP 502 in 109302ms at pool 0/4 IDLE, queued 0, message 'page.evaluate: Execution context was destroyed'. VENICE ACTUALLY ANSWERED 'PONG' — the GOAL-160 answer selectors match ZERO nodes in venice's real DOM, so no ANCESTOR of the answer matches either and the selectors could never match.";

test("NON-ANSWER-READ: a 2xx at an idle pool carrying text that is not the answer", () => {
  const c = classifyOutcome({ httpStatus: 200, message: V0_EVIDENCE, poolAtRequest: IDLE });
  assert.equal(c.cls, "NON-ANSWER-READ", `expected NON-ANSWER-READ, got ${c.cls}: ${c.reason}`);
  assert.match(c.reason, /never ANSWERS/);
  assert.notEqual(c.cls, "ANSWERS", "a 2xx carrying a non-answer must never be filed as ANSWERS");
});

// GOAL 167: the pin above passed while the branch was DEAD. It omitted
// answerText, and the ANSWERS branch is gated on a non-empty answerText — so
// with no answerText present that input could not reach the ANSWERS branch even
// when it sat in front of it, and the green test proved nothing about the
// ordering. The shape the class actually exists for is a 2xx that DID return
// text (the service served it, so the driver has it) which the service itself
// says is not the answer; that is what the next pin feeds, and it is the input
// that returned ANSWERS before the branch was moved ahead of it.

test("REACHABILITY: a 2xx that DID return text the service names as a non-answer is NON-ANSWER-READ, not ANSWERS", () => {
  const served = "Exploring ideas...";
  const c = classifyOutcome({
    httpStatus: 200,
    answerText: served,
    message: V0_EVIDENCE,
    poolAtRequest: IDLE,
  });
  assert.equal(c.cls, "NON-ANSWER-READ", `the branch is still unreachable for the shape it names — got ${c.cls}: ${c.reason}`);
  assert.notEqual(c.cls, "ANSWERS", "a read that returned a node the service itself names as a non-answer is not ANSWERS");
});

test("ANTI-VACUITY: the reordering must not steal a real answer — a 2xx carrying ordinary output is still ANSWERS", () => {
  const real = classifyOutcome({
    httpStatus: 200,
    answerText: "PONG",
    message: "HTTP 200 in 24204ms at pool 0/4 idle; body carried answer text 'PONG'",
    poolAtRequest: IDLE,
  });
  assert.equal(real.cls, "ANSWERS", `a genuine answer was stolen by the non-answer rule — got ${real.cls}: ${real.reason}`);

  // …and at a BUSY pool the marker-bearing 2xx is still refused rather than
  // answered in either direction, because under contention it is a measurement
  // of the queue.
  const contended = classifyOutcome({
    httpStatus: 200,
    answerText: "Exploring ideas...",
    message: V0_EVIDENCE,
    poolAtRequest: BUSY,
  });
  assert.equal(contended.cls, "UNCLASSIFIED", "a non-answer 2xx under contention must be refused, not filed in either direction");
});

test("ANSWER-UNREADABLE: an answer selector that matched nothing, at an idle pool", () => {
  const c = classifyOutcome({ httpStatus: 502, message: VENICE_EVIDENCE, poolAtRequest: IDLE });
  assert.equal(c.cls, "ANSWER-UNREADABLE", `expected ANSWER-UNREADABLE, got ${c.cls}: ${c.reason}`);
  assert.match(c.reason, /DRIVER cannot read this model/);
  assert.match(c.reason, /does NOT mean the model failed to answer/);
});

test("the two new classes are DISTINCT — a read that returned the wrong node is not a read that returned nothing", () => {
  const unread = classifyOutcome({ httpStatus: 502, message: VENICE_EVIDENCE, poolAtRequest: IDLE });
  const nonAnswer = classifyOutcome({ httpStatus: 200, message: V0_EVIDENCE, poolAtRequest: IDLE });
  assert.notEqual(unread.cls, nonAnswer.cls);
  // The separating observation: v0's body carried text and the service named it
  // as not-the-answer; venice's carried no answer text at all and the service
  // named a zero-node selector match. Neither marker appears in the other row.
  assert.equal(nonAnswerTextIn(VENICE_EVIDENCE), null, "venice's evidence must not claim a non-answer 2xx");
  assert.equal(unmatchedSelectorIn(V0_EVIDENCE), null, "v0's evidence must not claim a zero-node match");
  // …and venice really did answer, so a consumer must not read this as a model
  // that cannot answer. The class says the DRIVER could not read it.
  assert.notEqual(unread.cls, "ANSWERS");
  assert.notEqual(unread.cls, "SIGN-OUT");
  assert.notEqual(unread.cls, "WALL-CHALLENGE");
});

test("both new classes are distinct from COMPOSER-DRIFT — a composer that found nothing is a third condition", () => {
  const drift = classifyOutcome({
    httpStatus: 502,
    message: NO_COMPOSER("blackbox"),
    page: { title: "Blackbox: The high-trust platform for frontier inference", url: "https://www.blackbox.ai/" },
    poolAtRequest: IDLE,
  });
  assert.equal(drift.cls, "COMPOSER-DRIFT");
  assert.notEqual(drift.cls, "NON-ANSWER-READ", "a missing composer is not a read that served a non-answer");
  assert.notEqual(drift.cls, "ANSWER-UNREADABLE", "a missing composer is not a zero-node answer-selector match");
  // The separating observation: COMPOSER-DRIFT requires the server to have
  // REPORTED a page and named a missing composer. The SAME sentence with NO page
  // is the page-LESS twin, which is a different class precisely because it
  // cannot license the retune — so "distinct" here means the page, not the words.
  const pageLess = classifyOutcome({ httpStatus: 502, message: NO_COMPOSER("x"), poolAtRequest: IDLE });
  assert.equal(pageLess.cls, "UNATTRIBUTED-NO-COMPOSER", `the page-less twin lost its class: ${pageLess.cls}`);
  assert.notEqual(pageLess.cls, "COMPOSER-DRIFT", "no page, no cause: the two must not collapse into one");
  // …and at a BUSY pool even the page-less twin is refused, so the pair cannot be
  // told apart by anything weaker than the evidence each one names.
  assert.equal(
    classifyOutcome({ httpStatus: 502, message: NO_COMPOSER("x"), poolAtRequest: BUSY }).cls,
    "UNCLASSIFIED",
    "a composer refusal at a busy pool is a measurement of the queue in BOTH twins",
  );
});

// ── the anti-vacuity half: the widening must not become an escape hatch ──────

test("ANTI-VACUITY: an observation matching NEITHER new condition is still UNCLASSIFIED, never a class", () => {
  // A 200 that carried a real answer, and a 502 that named neither condition.
  // Before the widening this was the only possible outcome for a row the rules
  // cannot explain; it must remain possible afterwards, or the two new classes
  // have become a place to hide anything unclassifiable.
  const unknown200 = classifyOutcome({ httpStatus: 200, message: "HTTP 200 in 9000ms, body carried some text", poolAtRequest: IDLE });
  assert.equal(unknown200.cls, "UNCLASSIFIED", "a 2xx with no non-answer claim must not become NON-ANSWER-READ");

  const unknown502 = classifyOutcome({ httpStatus: 502, message: "something went wrong", poolAtRequest: IDLE });
  assert.equal(unknown502.cls, "UNCLASSIFIED", "a 502 with no zero-match claim must not become ANSWER-UNREADABLE");

  // And the two markers are not free-text: they are finite, reviewable lists,
  // and text that merely resembles them is not a match.
  assert.equal(nonAnswerTextIn("the answer was fine and complete"), null);
  assert.equal(unmatchedSelectorIn("the selector matched three nodes"), null);
  assert.ok(NON_ANSWER_TEXT_PATTERNS.length > 0 && UNMATCHED_SELECTOR_PATTERNS.length > 0);
});

test("ANTI-VACUITY: neither new class may be filed at a BUSY pool — that is contention, not a model property", () => {
  assert.equal(
    classifyOutcome({ httpStatus: 200, message: V0_EVIDENCE, poolAtRequest: BUSY }).cls,
    "UNCLASSIFIED",
    "a non-answer 2xx measured under contention is a measurement of the queue",
  );
  assert.equal(
    classifyOutcome({ httpStatus: 502, message: VENICE_EVIDENCE, poolAtRequest: BUSY }).cls,
    "UNCLASSIFIED",
    "a zero-node selector match measured under contention is a measurement of the queue",
  );
});

test("both new classes declare a machine-checkable precondition and it is stricter than UNMEASURED's", () => {
  for (const c of ["NON-ANSWER-READ", "ANSWER-UNREADABLE"] as const) {
    const p = classPrecondition(c);
    for (const f of ["measuredAt", "method", "evidence"] as const) {
      assert.ok(p.requiredFields.includes(f), `${c} must require ${f}`);
    }
    assert.ok(p.requiresPoolState, `${c} must require pool state`);
    assert.ok(p.requiresIdlePool, `${c} must require an idle pool`);
  }
  assert.deepEqual(classPrecondition("UNMEASURED").requiredFields, []);
});

// ── the SHIPPED record: the two re-filed rows derive, and their measured
//    values are the ones the measurement produced ────────────────────────────

interface ShippedRow {
  model?: string;
  measuredAt?: unknown;
  class?: unknown;
  httpStatus?: unknown;
  evidence?: unknown;
  poolAtRequest?: unknown;
}

const SHIPPED = (JSON.parse(
  readFileSync(resolve(process.cwd(), "capabilities/model-verification.json"), "utf8"),
) as { records: ShippedRow[] }).records;

const rowFor = (model: string): ShippedRow => {
  const r = SHIPPED.find((x) => x.model === model);
  assert.ok(r, `the record must carry a ${model} row`);
  return r as ShippedRow;
};

/** The refusal the DEPLOYED service emitted, COMPOSED FROM ITS OWNER rather than
 *  re-typed. `src/prompt/error-redaction.ts` owns the clause, the template, the
 *  render and the retry tail; `src/prompt/verification-class.ts` owns only the
 *  matcher. This file used to carry the whole sentence as a literal — which made
 *  it a third owner of a sentence the service emits, and the copy that would have
 *  survived a reword of the emitter while the row it feeds kept claiming the
 *  class. Deriving it here means a reword of the emitter moves THIS fixture too,
 *  and `test/error-redaction.test.ts`'s exclusivity gate is then the only place
 *  that can decide whether the new words are still the shipped contract. */
const SHIPPED_REFUSAL = `${renderNoAnswerRefusal("v0", "90000")} ${RETRY}`;

test("UNATTRIBUTED-NO-ANSWER: the service's own named refusal, at an idle pool, with no page", () => {
  const c = classifyOutcome({ httpStatus: 502, message: SHIPPED_REFUSAL, poolAtRequest: IDLE });
  assert.equal(c.cls, "UNATTRIBUTED-NO-ANSWER", `expected UNATTRIBUTED-NO-ANSWER, got ${c.cls}: ${c.reason}`);
  // The reason must say the cause is UNKNOWN, and must deny each candidate by
  // name — a class whose wording let a reader conclude which cause is real
  // would be the defect this row exists to prevent.
  assert.match(c.reason, /NO CAUSE IS ESTABLISHED/);
  assert.match(c.reason, /not "the site is rate-limited", not "log in", and not contention/);
  assert.match(c.reason, /re-measure with a discriminator/);
});

test("the shipped v0 row re-derives UNATTRIBUTED-NO-ANSWER from its OWN evidence, and the row carries it", () => {
  const r = rowFor("v0");
  const derived = classifyOutcome({
    httpStatus: r.httpStatus as number,
    message: r.evidence as string,
    poolAtRequest: r.poolAtRequest as { busy?: unknown; total?: unknown; queued?: unknown },
  });
  // The measured values are the ones the 2026-09-30 GOAL-165 sweep printed: four
  // serial attempts at an idle pool, every one the SAME named 502 refusal.
  assert.equal(r.httpStatus, 502);
  assert.deepEqual(r.poolAtRequest, { busy: 0, total: 3, queued: 0 });
  assert.equal(derived.cls, "UNATTRIBUTED-NO-ANSWER", `the shipped evidence must derive the class the row carries, got ${derived.cls}: ${derived.reason}`);
  assert.equal(r.class, derived.cls, "the row must carry what the classifier derives — RULE 11 re-derives every measured row, so a hand-filed class is caught");
  assert.notEqual(r.class, "ANSWERS", "v0 never returned an answer; upgrading it would be a fabrication");
  assert.notEqual(r.class, "CONTENDED-TIMEOUT", "the pool was IDLE, so this is not a measurement of the queue");
  assert.notEqual(r.class, "SIGN-OUT", "the refusal LISTS a possible sign-in wall among its candidates and asserts none of them");
  // The refusal sentence the class keys on really is in the row's evidence —
  // otherwise the row would be asserting a refusal the record does not carry.
  assert.ok(noAnswerRefusalIn(r.evidence as string), "the v0 row's evidence must carry the service's own refusal sentence");
});

test("the class cannot be read as a diagnosis: it is NOT any one of the causes the service named", () => {
  // The refusal names three candidates. This class must hold none of them as
  // its own claim, and each of the three named conditions must keep its own
  // row when the evidence actually supports it.
  assert.equal(NO_ANSWER_REFUSAL_PATTERNS.length, 1);
  assert.ok(noAnswerRefusalIn(SHIPPED_REFUSAL), "the refusal marker must match the service's own sentence");
  // A sentence that merely mentions timeouts is not a match, so the marker
  // cannot be widened into prose-shaped free text.
  assert.equal(noAnswerRefusalIn("the request timed out after a while"), null);
  assert.equal(noAnswerRefusalIn("the site returned no content"), null);
  // The matched pattern is the OWNER'S, compared by source — this file used to
  // assert against a hand-typed `"did not return an answer(?: within \d+\s*ms)?"`,
  // which is the exact copy this change removed: it would have kept passing
  // against a matcher that no longer matched anything, because the expectation
  // was the same words twice rather than the shipped pattern. Asserting against
  // `NO_ANSWER_REFUSAL_RE.source` asks the question that matters — is the
  // classifier running the derived matcher, or one of its own?
  assert.equal(
    noAnswerRefusalIn(SHIPPED_REFUSAL),
    NO_ANSWER_REFUSAL_RE.source,
    "the classifier must run the owner's derived matcher, not a pattern of its own",
  );
  assert.ok(
    new RegExp(NO_ANSWER_REFUSAL_RE.source, "i").test(SHIPPED_REFUSAL),
    "the derived matcher must actually match the sentence the emitter renders — a source-equality " +
      "assertion on its own would pass for a matcher that matches nothing",
  );
});

test("MUTUAL EXCLUSION: the new class cannot swallow a class that was already derivable", () => {
  // (1) a 502 whose message NAMES a credential requirement is still SIGN-OUT,
  // even though it also carries the refusal sentence.
  const signOut = classifyOutcome({
    httpStatus: 502,
    message: `${SHIPPED_REFUSAL} v0 requires sign-in before any answer can be produced.`,
    poolAtRequest: IDLE,
  });
  assert.equal(signOut.cls, "SIGN-OUT", `a named credential requirement was swallowed: ${signOut.cls}: ${signOut.reason}`);

  // (2) a 502 whose REPORTED PAGE is an anti-bot surface is still WALL-CHALLENGE.
  const wall = classifyOutcome({
    httpStatus: 502,
    message: SHIPPED_REFUSAL,
    page: { title: "Just a moment...", url: "https://v0.dev/" },
    poolAtRequest: IDLE,
  });
  assert.equal(wall.cls, "WALL-CHALLENGE", `a challenge page was swallowed: ${wall.cls}: ${wall.reason}`);

  // (3) a 502 whose page LOADED and reported no composer is still COMPOSER-DRIFT —
  // both on its own and when the refusal sentence rides along with it.
  const driftAlone = classifyOutcome({
    httpStatus: 502,
    message: NO_COMPOSER("v0"),
    page: { title: "v0", url: "https://v0.dev/chat" },
    poolAtRequest: IDLE,
  });
  assert.equal(driftAlone.cls, "COMPOSER-DRIFT", `a missing composer was swallowed: ${driftAlone.cls}: ${driftAlone.reason}`);
  const driftWithRefusal = classifyOutcome({
    httpStatus: 502,
    message: `${SHIPPED_REFUSAL} ${NO_COMPOSER("v0")}`,
    page: { title: "v0", url: "https://v0.dev/chat" },
    poolAtRequest: IDLE,
  });
  assert.equal(driftWithRefusal.cls, "COMPOSER-DRIFT", `a missing composer was swallowed by the new branch: ${driftWithRefusal.cls}: ${driftWithRefusal.reason}`);

  // (4) the SAME refusal at a BUSY pool is still UNCLASSIFIED — a queue
  // measurement, never a model property, in either direction.
  const busy = classifyOutcome({ httpStatus: 502, message: SHIPPED_REFUSAL, poolAtRequest: BUSY });
  assert.equal(busy.cls, "UNCLASSIFIED", `the refusal at a busy pool was filed as a model property: ${busy.cls}: ${busy.reason}`);
  assert.match(busy.reason, /measurement of the queue/);

  // (5) a CONTENDED-TIMEOUT is untouched: no response at all, at a busy pool,
  // with the same refusal sentence in the message the record carries.
  const contended = classifyOutcome({ httpStatus: 0, noResponse: true, message: SHIPPED_REFUSAL, poolAtRequest: BUSY });
  assert.equal(contended.cls, "CONTENDED-TIMEOUT", `a contention row was re-filed: ${contended.cls}: ${contended.reason}`);
  const contendedAtIdle = classifyOutcome({ httpStatus: 0, noResponse: true, message: SHIPPED_REFUSAL, poolAtRequest: IDLE });
  assert.equal(contendedAtIdle.cls, "UNCLASSIFIED", "no response at an IDLE pool is not contention and not an unattributed refusal — the response was never reached");
});

test("ANTI-VACUITY: the refusal marker is not a free-text escape hatch for any other 502", () => {
  const other = classifyOutcome({ httpStatus: 502, message: "something went wrong", poolAtRequest: IDLE });
  assert.equal(other.cls, "UNCLASSIFIED", "a 502 naming no condition must stay the classifier's refusal");
  // …and the class requires the refusal sentence, so it cannot be reached by
  // dropping an observedPage onto a row that reports nothing else.
  const noSentence = classifyOutcome({ httpStatus: 502, message: "no answer", page: { title: "v0", url: "https://v0.dev/" }, poolAtRequest: IDLE });
  assert.equal(noSentence.cls, "UNCLASSIFIED", "a 502 without the service's own refusal sentence is not an unattributed refusal");
});

test("the new class declares a machine-checkable precondition, enforced by RULE 10", () => {
  const p = classPrecondition("UNATTRIBUTED-NO-ANSWER");
  for (const f of ["measuredAt", "method", "evidence"] as const) {
    assert.ok(p.requiredFields.includes(f), `UNATTRIBUTED-NO-ANSWER must require ${f}`);
  }
  assert.ok(p.requiresPoolState, "UNATTRIBUTED-NO-ANSWER must require poolAtRequest {busy,total}");
  assert.ok(p.requiresIdlePool, "UNATTRIBUTED-NO-ANSWER must require an IDLE pool — at a busy pool the same refusal is a measurement of the queue");
  // observedPage is deliberately NOT required: the service reported no page on
  // this path, and demanding one would make the class unreachable, not stricter.
  assert.ok(!p.requiredFields.includes("observedPage"), "requiring observedPage would make the class unreachable — the refusal path reports no page");
  assert.ok(CLASS_PRECONDITIONS["UNATTRIBUTED-NO-ANSWER"].requiredFields.length > 0, "a class that requires nothing is a free-text escape hatch");
});

test("the shipped venice row re-derives NON-ANSWER-READ, and the classifier AGREES from the record's own evidence", () => {
  const r = rowFor("venice");
  const derived = classifyOutcome({
    httpStatus: r.httpStatus as number,
    message: r.evidence as string,
    poolAtRequest: r.poolAtRequest as { busy?: unknown; total?: unknown; queued?: unknown },
  });
  assert.equal(derived.cls, "NON-ANSWER-READ", `expected NON-ANSWER-READ from the shipped venice evidence, got ${derived.cls}: ${derived.reason}`);
  assert.equal(r.class, derived.cls, "the row must carry the derived class — RULE 11 re-derives every measured row");
  assert.equal(r.measuredAt, "2026-09-30T16:33:30Z");
  assert.equal(r.httpStatus, 200);
  assert.deepEqual(r.poolAtRequest, { busy: 0, total: 3, queued: 0 });
  assert.match(r.evidence as string, /41793ms/);
  assert.match(r.evidence as string, /NOT the requested token/);
  assert.notEqual(r.class, "ANSWERS", "the 200 served the model's intermediate reasoning, not the requested token");
});

test("the ANSWERS set did not grow — re-filing is not promoting", () => {
  const answering = SHIPPED.filter((r) => r.class === "ANSWERS").map((r) => r.model).sort();
  assert.deepEqual(answering, ["duckduckgo", "gemini"], `the ANSWERS set changed: ${answering.join(", ")} — v0 must not be promoted to ANSWERS by a widened vocabulary`);
  // Every row is now filed in a member of the closed set, which is what lets
  // RULE 4 stand down — and the class v0 carries is the refusal itself, never a
  // cause the refusal only listed as a candidate.
  const unclassified = SHIPPED.filter((r) => r.class === "UNCLASSIFIED").map((r) => r.model).sort();
  assert.deepEqual(unclassified, [], `no row may be parked on the classifier's refusal token, got ${unclassified.join(", ")}`);
  const unattributed = SHIPPED.filter((r) => r.class === "UNATTRIBUTED-NO-ANSWER").map((r) => r.model).sort();
  assert.deepEqual(unattributed, ["v0"], `only v0 may carry the unattributed refusal, got ${unattributed.join(", ")}`);
});


// ─────────────────────────────────────────────────────────────────────────────
// RETURNS-DATA — the class that makes a CAPABILITY surface measurable
//
// THE DEFECT. Every member above keys on a CHAT ANSWER: ANSWERS needs a
// matched per-measurement nonce plus `answerChars>0` plus `doneReason:"stable"`,
// and the six failure members key on a page marker or a message the driver
// emitted. MEASURED against the live daemon on 127.0.0.1:9797, `araprat_search`
// answers HTTP 200 with `ok:true` and 29 real rows at `data.results` — and the
// pre-widening vocabulary derived UNCLASSIFIED for it, which is not a class, so
// `scripts/audit/record-roundtrip.mjs` refused to write the row at all. No
// capability surface could ever be recorded as MEASURED: a checker whose
// vocabulary cannot express the thing it is asked to check.
//
// WHAT THE INPUTS BELOW ARE. The 200/ok:true/29-row shape is the real measured
// `POST /capability/araprat` response (the row it produced is in
// capabilities/roundtrip.json); the empty one is the real measured
// `duckduckgo_chat_history` response; the refusal is the real shape
// `src/capabilities/gated.ts:38 loginGatedResult` emits.
// ─────────────────────────────────────────────────────────────────────────────

const ARAPRAT_ROWS = { topLevelKeys: ["capability", "data", "latencyMs", "method", "ok"], rowsPath: "data.results", count: 29, rows: 29 };

test("RETURNS-DATA: a capability surface that returned real rows is a MEASURABLE outcome, not UNCLASSIFIED forever", () => {
  const c = classifyOutcome({ httpStatus: 200, message: "", capabilityOk: true, resultShape: ARAPRAT_ROWS, poolAtRequest: IDLE });
  assert.equal(c.cls, "RETURNS-DATA", `expected RETURNS-DATA, got ${c.cls}: ${c.reason}`);
  assert.match(c.reason, /29 record\(s\)/);
  assert.match(c.reason, /data\.results/);
  // The class says ONE thing, and the reason must not let a reader read more
  // into it: it is about the output SHAPE, not the content, and it borrows
  // nothing from the chat rules.
  assert.match(c.reason, /not its content and not a chat answer/);
});

test("RETURNS-DATA: the empty result set is a MEASUREMENT OF NOTHING and stays on the classifier's refusal", () => {
  const c = classifyOutcome({
    httpStatus: 200,
    message: "",
    capabilityOk: true,
    resultShape: { topLevelKeys: ["capability", "data", "ok"], rowsPath: "data.chats", count: 0, rows: 0 },
    poolAtRequest: IDLE,
  });
  assert.notEqual(c.cls, "RETURNS-DATA", "an empty result set must not be filed as data returned");
  assert.equal(c.cls, "UNCLASSIFIED", `the empty case must be the classifier's refusal, got ${c.cls}: ${c.reason}`);
  // The reason must NAME the decision, because this is the line: the read
  // reached the site and the site returned no records, which is not evidence
  // that the surface produces results.
  assert.match(c.reason, /SUCCESSFUL MEASUREMENT OF NOTHING/);
  assert.match(c.reason, /needs its OWN class member on purpose/);
  assert.equal(emptyCapabilityResult({ capabilityOk: true, resultShape: { count: 0, rows: 0, rowsPath: "data.chats" } }), true);
});

test("RETURNS-DATA: a refusal that reached the wire (ok:false, login-gated) must NEVER derive the data class", () => {
  const c = classifyOutcome({
    httpStatus: 502,
    // The real `loginGatedResult` error string (src/capabilities/gated.ts:38).
    message: "login-required: araprat_comment needs an authorized captured araprat session (ui2api profile capture <url> --login first); recipe shipped, not yet executable",
    capabilityOk: false,
    resultShape: { topLevelKeys: ["capability", "ok", "error", "loginGated"], rowsPath: null, count: null, rows: null },
    poolAtRequest: IDLE,
  });
  assert.notEqual(c.cls, "RETURNS-DATA", "a named refusal was filed as data returned — the single worst outcome of this widening");
  assert.notEqual(c.cls, "ANSWERS", "a refusal is not an answer");
  assert.notEqual(c.cls, "UNMEASURED", "UNMEASURED means never reached; this response WAS reached and must be named, not parked");
});

test("RETURNS-DATA: the DECLARED count alone, or the two halves disagreeing, derives nothing", () => {
  const declaredOnly = classifyOutcome({
    httpStatus: 200,
    message: "",
    capabilityOk: true,
    resultShape: { topLevelKeys: ["capability", "data", "ok"], rowsPath: "data.results", count: 29, rows: null },
    poolAtRequest: IDLE,
  });
  assert.notEqual(declaredOnly.cls, "RETURNS-DATA", `a runner's declared count alone bought the class (${declaredOnly.cls})`);

  const disagreeing = classifyOutcome({
    httpStatus: 200,
    message: "",
    capabilityOk: true,
    resultShape: { topLevelKeys: ["capability", "data", "ok"], rowsPath: "data.results", count: 29, rows: 0 },
    poolAtRequest: IDLE,
  });
  assert.notEqual(disagreeing.cls, "RETURNS-DATA", `a self-contradicting result (count 29 over 0 rows) bought the class (${disagreeing.cls})`);
  assert.equal(capabilityDataEvidence({ httpStatus: 200, capabilityOk: true, resultShape: { topLevelKeys: ["a"], rowsPath: "data.results", count: 29, rows: 0 } }), null);

  // A payload with no keys at all is not a result, it is a refusal that forgot
  // to say ok:false.
  const keyless = classifyOutcome({
    httpStatus: 200,
    message: "",
    capabilityOk: true,
    resultShape: { topLevelKeys: [], rowsPath: "data.results", count: 3, rows: 3 },
    poolAtRequest: IDLE,
  });
  assert.notEqual(keyless.cls, "RETURNS-DATA", `a keyless payload bought the class (${keyless.cls})`);
});

test("RETURNS-DATA: a non-2xx capability response is not this class however good its shape", () => {
  const c = classifyOutcome({ httpStatus: 502, message: "", capabilityOk: true, resultShape: ARAPRAT_ROWS, poolAtRequest: IDLE });
  assert.notEqual(c.cls, "RETURNS-DATA", `a 502 with a good shape bought the class (${c.cls})`);
});

test("RETURNS-DATA: under contention it is a measurement of the QUEUE, in both directions", () => {
  // A capability runner drives a SHARED browser out of the warm pool, so at a
  // busy pool the page the rows were read from may not be this request's own
  // result — the capability form of the stale-echo hazard a nonce kills on chat.
  const c = classifyOutcome({ httpStatus: 200, message: "", capabilityOk: true, resultShape: ARAPRAT_ROWS, poolAtRequest: BUSY });
  assert.equal(c.cls, "UNCLASSIFIED", `rows read under contention were filed as a surface property (${c.cls})`);
  assert.match(c.reason, /measurement of the queue/);
});

test("MUTUAL EXCLUSION: the widening stole nothing that was already derivable", () => {
  // (1) a chat answer with a matched nonce is still ANSWERS, even when the row
  // also carries a capability shape (a harness that recorded both).
  const both = classifyOutcome({
    httpStatus: 200,
    answerText: "PONG-abc",
    message: "",
    capabilityOk: true,
    resultShape: ARAPRAT_ROWS,
    poolAtRequest: IDLE,
  });
  assert.equal(both.cls, "ANSWERS", `the capability branch swallowed a real answer (${both.cls}): ${both.reason}`);

  // (2) every pre-existing failure class still derives from its own evidence,
  // with no capability fields anywhere in the input.
  assert.equal(classifyOutcome({ httpStatus: 502, message: NO_COMPOSER("grok"), page: { title: "Attention Required! | Cloudflare", url: "https://grok.com/" }, poolAtRequest: IDLE }).cls, "WALL-CHALLENGE");
  assert.equal(classifyOutcome({ httpStatus: 200, message: V0_EVIDENCE, poolAtRequest: IDLE }).cls, "NON-ANSWER-READ");
  assert.equal(classifyOutcome({ httpStatus: 502, message: VENICE_EVIDENCE, poolAtRequest: IDLE }).cls, "ANSWER-UNREADABLE");
  assert.equal(classifyOutcome({ httpStatus: 502, message: `${SHIPPED_REFUSAL} v0 requires sign-in before any answer can be produced.`, poolAtRequest: IDLE }).cls, "SIGN-OUT");

  // (3) a plain 200 with neither chat nor capability evidence is STILL the
  // classifier's refusal — the widening did not become an escape hatch.
  const plain = classifyOutcome({ httpStatus: 200, message: "HTTP 200 in 9000ms", poolAtRequest: IDLE });
  assert.equal(plain.cls, "UNCLASSIFIED", `a 200 with no evidence of anything became a class (${plain.cls})`);
});

test("RETURNS-DATA declares a machine-checkable precondition, stricter than ANSWERS's", () => {
  const p = classPrecondition("RETURNS-DATA");
  for (const f of ["measuredAt", "method", "evidence", "capabilityOk", "resultShape"] as const) {
    assert.ok(p.requiredFields.includes(f), `RETURNS-DATA must require ${f} — the gate enforces requiredFields, so an unnamed field is an ungoverned one`);
  }
  assert.ok(p.requiresPoolState, "RETURNS-DATA must require poolAtRequest {busy,total}");
  assert.ok(p.requiresIdlePool, "RETURNS-DATA must require an IDLE pool — a capability reads a SHARED browser, so a busy pool is a measurement of the queue");
  // observedPage is deliberately NOT required: `/capability` answers the runner's
  // result, not the driver's page observation, so demanding one would make the
  // class unreachable rather than stricter.
  assert.ok(!p.requiredFields.includes("observedPage"), "requiring observedPage would make RETURNS-DATA unreachable on /capability");
  // It is derived from the same fields the classifier reads, which is what makes
  // the re-derivation check (not a name check) the thing that catches a lie.
  assert.deepEqual(
    [...p.requiredFields].sort(),
    ["capabilityOk", "evidence", "measuredAt", "method", "resultShape"].sort(),
  );
});

test("the vocabulary grew by exactly ONE member (RETURNS-DATA), and no existing class changed meaning", () => {
  // ANSWERS is still the ONLY class a chat answer can derive, and it is still
  // gated on the same three things.
  const answers = classifyOutcome({ httpStatus: 200, answerText: "PONG", message: "", poolAtRequest: IDLE });
  assert.equal(answers.cls, "ANSWERS");
  assert.equal(classifyOutcome({ httpStatus: 200, answerText: "   ", message: "", poolAtRequest: IDLE }).cls, "UNCLASSIFIED", "whitespace is not an answer");
  assert.equal(classifyOutcome({ httpStatus: 500, answerText: "PONG", message: "", poolAtRequest: IDLE }).cls, "UNCLASSIFIED", "a 5xx is never ANSWERS");
  // DERIVED, never remembered: the count is a fact about the closed set above,
  // and a stale one is worse than none — it would let a member be added or
  // dropped while every pin in this file stayed green.
  assert.equal(VERIFICATION_CLASSES.length, 13, `the closed set is ${VERIFICATION_CLASSES.length}: ${VERIFICATION_CLASSES.join(", ")}`);
  assert.ok(VERIFICATION_CLASSES.includes("RETURNS-DATA"));
  assert.ok(VERIFICATION_CLASSES.includes("UNATTRIBUTED-NO-COMPOSER"));
  // Every member is spelled out, so a rename cannot slip through the length pin.
  assert.deepEqual(
    [...VERIFICATION_CLASSES].sort(),
    [
      "ANSWER-UNREADABLE",
      "ANSWERS",
      "COMPOSER-DRIFT",
      "CONTENDED-TIMEOUT",
      "MUTATING-NOT-PROBED",
      "NON-ANSWER-READ",
      "RETURNS-DATA",
      "SIGN-OUT",
      "UNATTRIBUTED-NO-ANSWER",
      "UNATTRIBUTED-NO-COMPOSER",
      "UNATTRIBUTED-NO-TRANSCRIPT",
      "UNMEASURED",
      "WALL-CHALLENGE",
    ],
  );
  assert.deepEqual(Object.keys(CLASS_PRECONDITIONS).sort(), [...VERIFICATION_CLASSES].sort());
});

test("RETURNS-DATA arm 2: a SINGLE-RECORD result is measurable — it is a record, not a collection", () => {
  // MEASURED against the live daemon: `araprat_video_detail` answers
  // `{ok:true, data:{id, url, title, description, related:[…], relatedCount:n}}`
  // — one record beside a count that describes a SECONDARY collection, so the
  // list arm cannot fire. Under arm 1 alone this real, populated, live result
  // derived UNCLASSIFIED, which is the defect this class exists to kill, one
  // surface down.
  const c = classifyOutcome({
    httpStatus: 200,
    message: "",
    capabilityOk: true,
    resultShape: {
      topLevelKeys: ["capability", "data", "latencyMs", "method", "ok"],
      rowsPath: null,
      count: null,
      rows: null,
      recordPath: "data",
      recordKeys: ["description", "id", "related", "relatedCount", "title", "url"],
      nonEmptyValues: 5,
      declaredZeroCount: false,
    },
    poolAtRequest: IDLE,
  });
  assert.equal(c.cls, "RETURNS-DATA", `a populated single record did not derive the class, got ${c.cls}: ${c.reason}`);
  assert.match(c.reason, /POPULATED RECORD at data/);
  assert.match(c.reason, /WEAKER of this class's two evidence arms/);
});

test("RETURNS-DATA arm 2 is GUARDED: an empty shell, an empty sibling, or a declared zero count is not data", () => {
  const base = {
    topLevelKeys: ["capability", "data", "ok"],
    rowsPath: null,
    count: null,
    rows: null,
    recordPath: "data",
    recordKeys: ["id", "title"],
    nonEmptyValues: 2,
    declaredZeroCount: false,
  };
  // (1) a record with no populated values is a shell, not a result.
  const shell = classifyOutcome({
    httpStatus: 200,
    message: "",
    capabilityOk: true,
    resultShape: { ...base, nonEmptyValues: 0 },
    poolAtRequest: IDLE,
  });
  assert.notEqual(shell.cls, "RETURNS-DATA", `an empty result object bought the class (${shell.cls})`);

  // (2) a record with no keys at all is not a record.
  const keyless = classifyOutcome({
    httpStatus: 200,
    message: "",
    capabilityOk: true,
    resultShape: { ...base, recordKeys: [] },
    poolAtRequest: IDLE,
  });
  assert.notEqual(keyless.cls, "RETURNS-DATA", `a keyless record bought the class (${keyless.cls})`);

  // (3) THE LOAD-BEARING ONE. MEASURED: `duckduckgo_chat_history` answers
  // `{ok:true, data:{count: 0, chats: [], stores:[…5…], sidebar:{…}}}` — a
  // populated `stores` array sits right beside the empty result, so without the
  // `declaredZeroCount` anchor the record arm would have filed a genuinely EMPTY
  // result as data returned. That is the exact failure the empty decision exists
  // to prevent, reached through the arm added afterwards.
  const emptyWithPopulatedSibling = classifyOutcome({
    httpStatus: 200,
    message: "",
    capabilityOk: true,
    resultShape: {
      topLevelKeys: ["capability", "data", "ok"],
      rowsPath: "data.chats",
      count: 0,
      rows: 0,
      recordPath: "data",
      recordKeys: ["chats", "count", "sidebar", "stores"],
      nonEmptyValues: 3,
      declaredZeroCount: true,
    },
    poolAtRequest: IDLE,
  });
  assert.notEqual(emptyWithPopulatedSibling.cls, "RETURNS-DATA", `a populated sibling talked an EMPTY result into the class (${emptyWithPopulatedSibling.cls})`);
  assert.equal(emptyWithPopulatedSibling.cls, "UNCLASSIFIED");
  assert.match(emptyWithPopulatedSibling.reason, /SUCCESSFUL MEASUREMENT OF NOTHING/);
});

// ─────────────────────────────────────────────────────────────────────────────
// THE COMPOSER REFUSAL — UNATTRIBUTED-NO-COMPOSER
//
// WHAT THIS KILLS. MEASURED, `deepseek` answers the daemon's own wire with
//   HTTP 502 {"error":{"code":"ui2api_driver_error","message":"deepseek did not
//   present a usable prompt input on its chat page this time — the site may have
//   changed its layout, or it may be showing a sign-in or consent wall. Retry; …"}}}
// — a real, named, honest outcome of a real site, carrying no `title`/`url`.
// `NO_COMPOSER_PATTERN` matches the DRIVER's internal sentence, which redaction
// rewrites before any client sees it, and the page-keyed `COMPOSER-DRIFT` branch
// needs an `observedPage` this path never reports. So the measurement derived
// UNCLASSIFIED, the write seam REFUSED the row, and the record lost a true
// measurement while the gate went on reporting the site as merely unmeasured.
//
// THE DERIVATION IS PROVEN HERE, NOT ASSERTED IN THE CLASSIFIER, because the
// probe this file matches is typed in the classifier while the sentence it must
// match is owned by `src/prompt/error-redaction.ts` and the raw refusal that
// produces it is owned by `src/prompt/driver.ts`. The pin below reads the
// DRIVER'S OWN THROW out of its source, projects it through the OWNER'S OWN
// consumer function, and requires the shipped matcher to find it — so neither
// half can drift alone without this going red.
// ─────────────────────────────────────────────────────────────────────────────

const DRIVER_SRC = readFileSync(resolve(process.cwd(), "src/prompt/driver.ts"), "utf8");

/** The driver's own composer-refusal sentence, read out of its source — the
 *  first template chunk of the `DriverRefusal` throw that names a composer. */
function driverComposerRefusal(site: string, url: string): string {
  const throws = [...DRIVER_SRC.matchAll(/throw new DriverRefusal\(\s*((?:`[^`]*`\s*\+\s*)*`[^`]*`)/g)];
  const composerThrow = throws.find((m) => m[1]!.includes("no composer found"));
  assert.ok(composerThrow, "src/prompt/driver.ts no longer throws a named composer refusal — the class this gate pins has no emitter left to measure");
  const first = /`([^`]*)`/.exec(composerThrow[1]!)![1]!;
  const rendered = first
    .replace("${this.profile.id}", site)
    .replace("${this.profile.url}", url)
    .replace("${title}", "")
    .replace("${url}", "");
  assert.ok(!rendered.includes("${"), `the driver's composer throw grew a substitution this pin does not fill: ${rendered}`);
  return rendered;
}

/** What the daemon actually hands a client for that refusal. */
function wireComposerRefusal(site: string): string {
  return redactInternalError(driverComposerRefusal(site, `https://${site}.example/`), { site });
}

test("the composer matcher is COMPUTED by the module that emits the sentence — the driver's own throw is what it matches", () => {
  const m = composerRefusalMatcher();
  assert.ok(m, "the derivation produced no matcher — the daemon's own projection must yield one, or the class is silently unreachable");
  // The clause the matcher carries IS the owner's projection of the DRIVER'S OWN
  // words, minus the shared `RETRY` tail. Nothing in this file's matcher is a
  // hand-typed copy of that sentence.
  const wire = wireComposerRefusal("deepseek");
  assert.ok(
    wire.includes(m.clause.replace(COMPOSER_PROBE_SITE_HOLE, "deepseek")),
    `the shipped matcher does not match the daemon's own projection of the driver's own throw.\n  clause: ${m.clause}\n  wire:   ${wire}`,
  );
  // …and it is the SAME clause every other site produces, with only the name
  // moving — which is what "derived" means here rather than "typed per site".
  // The matched span additionally carries the shared `RETRY` tail when the wire
  // has one, which is why the tail is an OPTIONAL group in the pattern.
  assert.ok(
    composerRefusalIn(wireComposerRefusal("kimi"))!.startsWith(m.clause.replace(COMPOSER_PROBE_SITE_HOLE, "kimi")),
    "the derived clause must not depend on which site was measured",
  );
});

test("the composer matcher is NOT a name match on prose: it matches neither the no-answer projection nor the generic fallback", () => {
  const m = composerRefusalMatcher()!;
  // Every refusal this daemon projects ends with the same `RETRY` tail and most
  // of them name the site as the subject, so a hand-typed fragment — or a matcher
  // built from the wrong projection — would pull these in behind it.
  const otherProjections = [
    redactInternalError("no answer appeared on kimi within 60000ms. This site requires sign-in.", { site: "kimi" }),
    redactInternalError(new Error("boom at /opt/ui2api/src/prompt/driver.ts:730"), { site: "kimi" }),
    redactInternalError("pool saturated (queue timeout)", { site: "kimi" }),
    redactInternalError(new Error("Target page, context or browser has been closed"), { site: "kimi" }),
  ];
  for (const sentence of otherProjections) {
    assert.equal(composerRefusalIn(sentence), null, `a DIFFERENT refusal matched the composer matcher: ${sentence}`);
    assert.ok(!m.re.test(sentence), `the derived pattern matched a different refusal: ${sentence}`);
  }
});

test("UNATTRIBUTED-NO-COMPOSER: the real deepseek shape on the daemon's own wire derives the class", () => {
  const wire = `${wireComposerRefusal("deepseek")} — code=ui2api_driver_error`;
  const c = classifyOutcome({ httpStatus: 502, message: wire, poolAtRequest: IDLE });
  assert.equal(c.cls, "UNATTRIBUTED-NO-COMPOSER", `expected UNATTRIBUTED-NO-COMPOSER, got ${c.cls}: ${c.reason}`);
  // It must NOT be filed as either attributed reading: nothing observed a
  // sign-in surface, and nothing observed a page that loaded without a composer.
  assert.notEqual(c.cls, "SIGN-OUT");
  assert.notEqual(c.cls, "COMPOSER-DRIFT");
  assert.match(c.reason, /NO CAUSE IS ESTABLISHED/);
  assert.match(c.reason, /CONTRADICTS a published `verified` claim rather than qualifying it/);
});

test("the class's reason quotes the MATCHED SPAN, so the gate's re-derivation from that evidence finds it again", () => {
  // This is what makes the row re-derivable at all: test/round-trip-record-truth
  // feeds `row.evidence` back through classifyOutcome. A reason that quoted the
  // pattern SOURCE (escaped metacharacters and all) would not survive its own
  // round trip; a reason that quoted nothing would leave the row's class
  // unprovable from its own fields.
  const c = classifyOutcome({ httpStatus: 502, message: `${wireComposerRefusal("deepseek")} — code=ui2api_driver_error`, poolAtRequest: IDLE });
  const again = classifyOutcome({ httpStatus: 502, message: `class derived by classifyOutcome() via src/prompt/verification-class.ts: ${c.reason}`, poolAtRequest: IDLE });
  assert.equal(again.cls, c.cls, `the evidence did not re-derive its own class: ${again.cls} vs ${c.cls}`);
});

test("FALSIFIER (b): the SAME 502 code carrying a DIFFERENT refusal is not this class", () => {
  // `kimi` and `tencent-aistudio` answer the same status with the same daemon
  // code — so the code cannot be the discriminator, and if it were, every
  // driver refusal would read as a composer refusal.
  const noAnswer = `${redactInternalError("no answer appeared on kimi within 60000ms.", { site: "kimi" })} — code=ui2api_driver_error`;
  const c = classifyOutcome({ httpStatus: 502, message: noAnswer, poolAtRequest: IDLE });
  assert.equal(c.cls, "UNATTRIBUTED-NO-ANSWER", `a different refusal bought the composer class: ${c.cls}: ${c.reason}`);
  assert.notEqual(c.cls, "UNATTRIBUTED-NO-COMPOSER");
});

test("FALSIFIER (c): the composer sentence at a 2xx, or with no status behind it, is not this class", () => {
  const wire = wireComposerRefusal("deepseek");
  for (const httpStatus of [200, 204, 400]) {
    const c = classifyOutcome({ httpStatus, message: wire, poolAtRequest: IDLE });
    assert.notEqual(c.cls, "UNATTRIBUTED-NO-COMPOSER", `HTTP ${httpStatus} bought a named failure diagnosis: ${c.cls}`);
  }
  // A 2xx that ALSO carries answer text is ANSWERS, which is the stronger claim
  // and the earlier branch — a refusal sentence riding along with a real answer
  // must not demote it.
  const answered = classifyOutcome({ httpStatus: 200, message: wire, answerText: "PONG-abc", poolAtRequest: IDLE });
  assert.equal(answered.cls, "ANSWERS");
});

test("the class is unreachable at a BUSY pool, and a row that DOES report a page is the WITH-PAGE twin instead", () => {
  const wire = wireComposerRefusal("deepseek");
  const busy = classifyOutcome({ httpStatus: 502, message: wire, poolAtRequest: BUSY });
  assert.equal(busy.cls, "UNCLASSIFIED", `a busy pool bought a named diagnosis: ${busy.cls}`);
  assert.match(busy.reason, /NON-idle pool/);
  // THE WITH-A-PAGE ROW IS NOW `COMPOSER-DRIFT`, and this is the change of mind
  // this case records. It used to be UNCLASSIFIED, declining on the grounds that
  // "with a page in hand the condition can be attributed" — which was true and
  // was the actual defect: the condition could be attributed, and the class that
  // exists to carry an attributed composer failure had a matcher (the driver's
  // internal sentence) that no wire row could ever satisfy. So the page-less
  // branch was the ONLY branch the wire could reach, and the with-a-page case was
  // UNCLASSIFIED for a reason that named a class nothing could file.
  //
  // The page here has already been CLEARED of a challenge and of a sign-in
  // surface by the page-keyed rules above (both run first), so attributing it is
  // not a guess: "loaded, not a wall, not a login, no composer" is precisely what
  // COMPOSER-DRIFT means, and it is the one member that licenses the retune.
  const withPage = classifyOutcome({
    httpStatus: 502,
    message: wire,
    page: { title: "DeepSeek", url: "https://chat.deepseek.com/" },
    poolAtRequest: IDLE,
  });
  assert.equal(withPage.cls, "COMPOSER-DRIFT", `a LOADED page with no composer was refused as unattributable: ${withPage.cls}: ${withPage.reason}`);
  assert.match(withPage.reason, /the page LOADED \(title: DeepSeek \| url: https:\/\/chat\.deepseek\.com\/\)/);
  assert.match(withPage.reason, /profile\/selector retune/, "the reason must still license the retune, not a login and not a retry");

  // …and the page-LESS member is untouched by any of this: same sentence, no
  // page, no cause. The two are distinguished ONLY by the presence of the page,
  // so neither can be reached through the other's evidence.
  const withoutPage = classifyOutcome({ httpStatus: 502, message: wire, poolAtRequest: IDLE });
  assert.equal(withoutPage.cls, "UNATTRIBUTED-NO-COMPOSER", `the page-less case was lost: ${withoutPage.cls}`);

  // A page that IS a wall or a login still wins, because those rules run first:
  // the with-a-page branch must not become a catch-all for "a page was reported".
  assert.equal(
    classifyOutcome({ httpStatus: 502, message: wire, page: { title: "Attention Required! | Cloudflare", url: "https://deepseek.com/" }, poolAtRequest: IDLE }).cls,
    "WALL-CHALLENGE",
    "a challenge page was swallowed by the composer branch — COMPOSER-DRIFT must stay downstream of the page-keyed rules",
  );
  assert.equal(
    classifyOutcome({ httpStatus: 502, message: wire, page: { title: "Sign in - DeepSeek", url: "https://chat.deepseek.com/login" }, poolAtRequest: IDLE }).cls,
    "SIGN-OUT",
    "a sign-in surface was swallowed by the composer branch — COMPOSER-DRIFT must stay downstream of the page-keyed rules",
  );

  // And a 2xx carrying the same sentence is still refused: a composer refusal
  // arrives as a 5xx, and a 2xx that names one is a contradiction, not a drift.
  assert.equal(
    classifyOutcome({ httpStatus: 200, message: wire, page: { title: "DeepSeek", url: "https://chat.deepseek.com/" }, poolAtRequest: IDLE }).cls,
    "UNCLASSIFIED",
    "a 2xx naming a composer refusal bought a 5xx-only diagnosis",
  );
});

test("FALSIFIER: the DRIVER'S INTERNAL sentence — the one the old matcher keyed on — is no longer a COMPOSER-DRIFT", () => {
  // THE ANTI-VACUITY OF THE FIX, stated as its own case. The removed matcher was
  // `/no composer found/i`, so the raw internal sentence is the input that used
  // to produce COMPOSER-DRIFT. If someone re-adds a matcher on internal text,
  // this goes RED; if the derivation silently stops matching the wire sentence,
  // the cases above go RED. Both halves are pinned, which is the point: a rule
  // that can only fire on text the wire does not carry is the defect, so its
  // RETURN is pinned too.
  const internal = driverComposerRefusal("deepseek", "https://deepseek.example/");
  assert.match(internal, /no composer found/, "precondition: the driver's own throw really is the internal sentence this case is about");

  const withPage = classifyOutcome({
    httpStatus: 502,
    message: internal,
    page: { title: "DeepSeek", url: "https://chat.deepseek.com/" },
    poolAtRequest: IDLE,
  });
  assert.notEqual(
    withPage.cls,
    "COMPOSER-DRIFT",
    `the internal sentence bought COMPOSER-DRIFT again — a matcher on text the wire does not carry is the defect this round closed; got ${withPage.cls}: ${withPage.reason}`,
  );
  // …and it is UNCLASSIFIED rather than mis-filed: the wire never carries it, so
  // no real row can be in this state, and inventing a class for it would be the
  // same blind spot one level up.
  assert.equal(withPage.cls, "UNCLASSIFIED", `the internal sentence must derive UNCLASSIFIED, got ${withPage.cls}: ${withPage.reason}`);

  // The whole point of deriving rather than matching: the wire sentence and the
  // internal sentence are DIFFERENT strings, and only the first is reachable.
  assert.notEqual(internal, wireComposerRefusal("deepseek"), "precondition: redaction must actually rewrite the sentence, or this whole case is vacuous");
});

test("FALSIFIER (a): a HAND-TYPED class on fields that do not support it re-derives to UNCLASSIFIED", () => {
  // Exactly what the write seam would refuse, and exactly what the record-truth
  // gate's re-derivation catches: the row claims the class, its own evidence
  // does not carry the refusal, so the shipped rule refuses the claim. Under the
  // pre-widening vocabulary this row's fields derived UNCLASSIFIED and no gate
  // could object to the typed name at all.
  const claimed = classifyOutcome({
    httpStatus: 502,
    message: "class derived by classifyOutcome() via src/prompt/verification-class.ts: this row says UNATTRIBUTED-NO-COMPOSER",
    poolAtRequest: IDLE,
  });
  assert.equal(claimed.cls, "UNCLASSIFIED", `a hand-typed class survived re-derivation: ${claimed.cls}`);
});

test("the driver's INTERNAL composer sentence with no page is still UNCLASSIFIED — only the wire's projection is a class", () => {
  // The raw prose never reaches a client, so a matcher keyed on it describes a
  // shape nothing on the wire produces. It must not become a second, reachable
  // spelling of this class by accident.
  const c = classifyOutcome({ httpStatus: 502, message: driverComposerRefusal("mystery", "https://mystery.example/"), poolAtRequest: IDLE });
  assert.equal(c.cls, "UNCLASSIFIED", `the driver's internal prose derived a class: ${c.cls}`);
});

test("UNATTRIBUTED-NO-COMPOSER declares a machine-checkable precondition, and it is the page-LESS twin of COMPOSER-DRIFT", () => {
  const p = classPrecondition("UNATTRIBUTED-NO-COMPOSER");
  assert.deepEqual([...p.requiredFields].sort(), ["evidence", "measuredAt", "method"]);
  assert.ok(p.requiresPoolState);
  assert.ok(p.requiresIdlePool, "at a busy pool the same refusal is a measurement of the queue");
  assert.ok(
    !p.requiredFields.includes("observedPage"),
    "requiring observedPage would make the class unreachable — the refusal path reports no page, which is the whole reason this member exists",
  );
  // And the two composer classes stay DISTINCT in the closed set, with different
  // remedies: one may claim a layout change, this one may not.
  assert.notEqual(VERIFICATION_CLASSES.indexOf("COMPOSER-DRIFT"), VERIFICATION_CLASSES.indexOf("UNATTRIBUTED-NO-COMPOSER"));
  assert.notEqual(classPrecondition("COMPOSER-DRIFT").requiredFields.includes("observedPage"), false);
});

// ── UNATTRIBUTED-NO-TRANSCRIPT: a control the target page does not offer ─────
//
// The cases below are stated in the RUNNER's own words, imported from the module
// that emits them — never typed here. `/capability` answers `send(res,
// result.ok ? 200 : 502, result)` with the runner's object verbatim, so this
// sentence is the exact text a client sees, and a hand-typed copy here would be
// a second copy of a sentence `src/capabilities/youtube.ts` owns: a reword there
// would leave this matcher matching nothing while every gate stayed green.

test("UNATTRIBUTED-NO-TRANSCRIPT: the real youtube_transcript refusal is a NAMED class, not UNCLASSIFIED", () => {
  // MEASURED live on the daemon (ca7d62c): HTTP 502 in ~3.4s with this exact
  // message, on two different videos. Before the member existed this derived
  // UNCLASSIFIED and `record-roundtrip.mjs` REFUSED the row — a real measurement,
  // thrown away.
  const c = classifyOutcome({ httpStatus: 502, message: NO_TRANSCRIPT_CONTROL_REFUSAL, poolAtRequest: IDLE });
  assert.equal(c.cls, "UNATTRIBUTED-NO-TRANSCRIPT", `expected the named class, got ${c.cls}: ${c.reason}`);
  assert.match(c.reason, /LISTS its candidate causes/, "the reason must say the refusal asserts no cause");
  assert.match(c.reason, /asserts NEITHER/);
});

test("FALSIFIER (a): a HAND-TYPED class on fields that do not support it re-derives to UNCLASSIFIED", () => {
  // The exact laundering this class must not permit: a row that merely NAMES the
  // class, with no refusal sentence in its own evidence, re-derives to nothing.
  const claimed = classifyOutcome({
    httpStatus: 502,
    message: "class derived by classifyOutcome() via src/prompt/verification-class.ts: this row says UNATTRIBUTED-NO-TRANSCRIPT",
    poolAtRequest: IDLE,
  });
  assert.equal(claimed.cls, "UNCLASSIFIED", `a hand-typed class survived re-derivation: ${claimed.cls}`);
});

test("FALSIFIER (b): a DIFFERENT 502 code never derives UNATTRIBUTED-NO-TRANSCRIPT", () => {
  // The refusal clauses are not generic 5xx prose. A driver refusal, the
  // no-answer refusal, a sign-in assertion and an anonymous message must each
  // keep the class they already had.
  for (const [what, message, expected] of [
    ["the page-less composer refusal", NO_COMPOSER("deepseek"), "UNATTRIBUTED-NO-COMPOSER"],
    ["the named no-answer refusal", renderNoAnswerRefusal("kimi", "60000"), "UNATTRIBUTED-NO-ANSWER"],
    ["a sign-in assertion", "no answer appeared on kimi within 60000ms. This site requires sign-in.", "SIGN-OUT"],
    ["an anonymous message", "something else went wrong upstream", "UNCLASSIFIED"],
  ] as const) {
    const c = classifyOutcome({ httpStatus: 502, message, poolAtRequest: IDLE });
    assert.equal(c.cls, expected, `${what} derived ${c.cls}, not ${expected}`);
    assert.notEqual(c.cls, "UNATTRIBUTED-NO-TRANSCRIPT", `${what} wrongly derived the transcript class`);
  }
});

test("FALSIFIER: the same refusal at a BUSY pool is UNCLASSIFIED — a measurement of the queue", () => {
  const c = classifyOutcome({ httpStatus: 502, message: NO_TRANSCRIPT_CONTROL_REFUSAL, poolAtRequest: BUSY });
  assert.equal(c.cls, "UNCLASSIFIED", `a busy-pool row derived ${c.cls}`);
  assert.match(c.reason, /measurement of the queue/);
});

test("FALSIFIER: the same refusal on a 2xx is UNCLASSIFIED — a runner refusal arrives in a 5xx", () => {
  const c = classifyOutcome({ httpStatus: 200, message: NO_TRANSCRIPT_CONTROL_REFUSAL, poolAtRequest: IDLE });
  assert.equal(c.cls, "UNCLASSIFIED", `a 2xx carrying the refusal derived ${c.cls}`);
});

test("ONE class, not two: the refusal names BOTH causes and asserts NEITHER, and no field separates them", () => {
  // THE DECISION, pinned so it cannot be quietly reversed by widening. "the site
  // has no captions" and "this repo's selector has gone stale" are completely
  // different findings, and the file deliberately refuses to tell them apart:
  // the runner emits ONE sentence listing both and asserting neither, and
  // MEASURED both candidates produced the byte-identical sentence — a
  // 12-year-old tutorial video (E5p4TgCNd1I) and a mainstream channel's video
  // (vr0EqEj0-zo, from this repo's own live youtube_search results) alike. A
  // two-member split would be a guess wearing a class's clothes. The honest
  // widening is in the OWNER: `src/capabilities/youtube.ts` would have to check
  // for a caption track and refuse with a DIFFERENT named sentence per case.
  const c = classifyOutcome({ httpStatus: 502, message: NO_TRANSCRIPT_CONTROL_REFUSAL, poolAtRequest: IDLE });
  assert.ok(c.reason.includes("this repo's selector has gone stale"), "the reason must name both candidates");
  assert.ok(c.reason.includes("byte-identical sentence"), "the reason must record that the response does not separate them");
  assert.ok(c.reason.includes("ONE class and not two"), "the reason must state the one-class decision where a reader will meet it");
  // And the vocabulary offers exactly one member for it: two would be the split.
  const members = VERIFICATION_CLASSES.filter((v) => /TRANSCRIPT/.test(v));
  assert.deepEqual([...members], ["UNATTRIBUTED-NO-TRANSCRIPT"], "the vocabulary must not carry a second, indistinguishable member");
});

test("UNATTRIBUTED-NO-TRANSCRIPT declares a machine-checkable precondition", () => {
  const p = classPrecondition("UNATTRIBUTED-NO-TRANSCRIPT");
  assert.deepEqual([...p.requiredFields].sort(), ["evidence", "measuredAt", "method"]);
  assert.ok(p.requiresPoolState);
  assert.ok(p.requiresIdlePool, "at a busy pool the same refusal is a measurement of the queue");
  assert.ok(
    !p.requiredFields.includes("observedPage"),
    "requiring observedPage would make the class unreachable — /capability answers the runner's result, never a page observation",
  );
});

test("the matcher is DERIVED from the runner that emits it, never typed here", () => {
  // The pattern's SOURCE must be the runner's own exported clause, character for
  // character. If someone pastes the sentence into this file instead of importing
  // it, the two diverge the moment the owner rewords — and the class silently
  // stops matching. So: rebuild the escaped source and compare it to the
  // imported clause's own escape.
  const imported = controlAbsentClauses()[0];
  assert.equal(typeof imported, "string");
  const escaped = imported.replace(/[\\^$*+?()[\]{}|]/g, "\\$&");
  assert.ok(CONTROL_ABSENT_PATTERNS.some((re) => re.source === escaped), "the matcher must be built from the runner's own exported clause, not a typed copy");
  // And it must be an actual match against the runner's own refusal.
  assert.equal(controlAbsentIn(imported), imported, "the runner's own refusal must match the derived clause");
  // A sentence that merely resembles it is not a match: the clause is required.
  assert.equal(controlAbsentIn("the transcript button was not found"), null);
});

test("THE OWNER still owns the words: youtube.ts refuses with the exported clause, not a private copy", () => {
  // A source-level pin, because a derivation whose input lives in another file
  // cannot be proven from here. If the runner stops USING the export, the export
  // rots into a second copy and the matcher follows a sentence nothing emits.
  const src = readFileSync(resolve("src/capabilities/youtube.ts"), "utf8");
  const defAt = src.indexOf("export const NO_TRANSCRIPT_CONTROL_REFUSAL");
  assert.ok(defAt > 0, "the runner must EXPORT its refusal clause — an unexported clause cannot be derived from");
  const usesAfter = (src.slice(defAt).match(/NO_TRANSCRIPT_CONTROL_REFUSAL/g) ?? []).length;
  assert.ok(usesAfter >= 2, `the export must be USED by the refusal, not merely declared: ${usesAfter} mention(s) at/after its definition`);
  assert.ok(/error:\s*NO_TRANSCRIPT_CONTROL_REFUSAL/.test(src), "the runner's refusal must read the export, not a literal");
  assert.ok(!/error:\s*"no-transcript-button/.test(src), "the runner must not carry a private copy of its own refusal sentence");
});

test("a scoped non-delivery QUALIFIES a published claim; every other named failure still CONTRADICTS one", () => {
  // THE DECISION ON THE CLAIM, pinned. A `verified` claim is a claim about the
  // SURFACE; this row is about ONE `videoId`, and the refusal names two causes
  // while choosing neither. Demoting on it would assert a surface-wide failure
  // from a target-scoped observation. But it must not PROMOTE either: `UNMEASURED`
  // and an unknown string are non-falsifying too, and the difference is that they
  // assert nothing at all.
  assert.equal(falsifiesClaim("UNATTRIBUTED-NO-TRANSCRIPT"), false, "a scoped non-delivery must not demote");
  assert.deepEqual([...argumentScopedClasses()], ["UNATTRIBUTED-NO-TRANSCRIPT"], "the exception must be enumerable, not a boolean");
  for (const cls of ["UNATTRIBUTED-NO-COMPOSER", "UNATTRIBUTED-NO-ANSWER", "COMPOSER-DRIFT", "SIGN-OUT", "WALL-CHALLENGE", "ANSWER-UNREADABLE", "NON-ANSWER-READ"]) {
    assert.equal(falsifiesClaim(cls), true, `${cls} must still contradict a published claim`);
  }
  assert.equal(falsifiesClaim("UNMEASURED"), false, "UNMEASURED asserts nothing, so it cannot falsify");
  assert.equal(falsifiesClaim("NOT-A-CLASS"), false, "a string outside the closed set is not a class at all");
  // Membership is derived from the closed set, so a member added later is
  // contradicting BY DEFAULT rather than by omission. `UNMEASURED` is the one
  // other non-falsifying member, and for a DIFFERENT and stronger reason: it
  // asserts nothing at all, so it cannot falsify anything, whereas a scoped
  // non-delivery asserts a real refusal. The two are deliberately NOT the same
  // set — collapsing them would let "nothing was established" borrow the excuse
  // that is only sound for "something was established about one argument".
  assert.deepEqual(
    VERIFICATION_CLASSES.filter((c) => !falsifiesClaim(c)).sort(),
    ["MUTATING-NOT-PROBED", "UNATTRIBUTED-NO-TRANSCRIPT", "UNMEASURED"],
    "the non-falsifying set must be exactly the argument-scoped class plus the two that assert nothing was measured",
  );
  // …and the two that assert nothing are ENUMERABLE, so a reader is not asked to
  // trust the boolean above. `MUTATING-NOT-PROBED` joins `UNMEASURED` here and
  // NOT `UNATTRIBUTED-NO-TRANSCRIPT`: a declaration means NOTHING WAS ASKED,
  // while a scoped non-delivery means something was measured and failed. Filing a
  // declaration as though it were a scoped failure would let an untouched
  // capability borrow the excuse that is only sound for a real refusal.
  assert.deepEqual([...assertsNoMeasurementClasses()].sort(), ["MUTATING-NOT-PROBED", "UNMEASURED"]);
  assert.equal(
    argumentScopedClasses().includes("MUTATING-NOT-PROBED"),
    false,
    "a DECLARATION is not argument-scoped — nothing was asked of the surface at all, so there is no argument to scope it to",
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// MUTATING-NOT-PROBED — THE DECLARATION, AND WHY IT IS NOT A `classifyOutcome`
//
// THE CLASS THIS SECTION IS ABOUT. `youtube_comment`, `youtube_like`,
// `youtube_subscribe`, `youtube_upload` and `youtube_playlist_add` are
// irreversible (or bounded-but-public) writes under the operator's own logged-in
// session, and they were deliberately never probed. With nothing in
// `capabilities/roundtrip.json` to say so, "we chose not to publish a video" and
// "nobody got round to it" were the same record — and the first is the SAFE one.
//
// WHY IT IS NOT A `classifyOutcome()` MEMBER, and this is the load-bearing
// decision rather than a stylistic one: `classifyOutcome` is pure over a
// MEASURED HTTP RESPONSE. This capability has none, because nothing was asked. A
// member reachable only by actually performing the irreversible operation is a
// rule that cannot fire without doing the thing it forbids — the "a gate that
// cannot fire" defect in its most expensive form. So the class is produced by a
// DECLARATION, validated by `notProbedDisposition`, and the two are separate
// shapes that cannot be confused (asserted below, both directions).
//
// WHY NOT A PROSE NOTE BESIDE THE RECORD either: an absent row reads as
// PERMISSION. That is the failure this closes.
// ─────────────────────────────────────────────────────────────────────────────

/** A DECLARATION as the record writes one — the exact field set, so a change to
 *  the shipped shape shows up here as a failing accept rather than as a
 *  validator that quietly stopped checking something. */
const GOOD_DECLARATION = {
  class: "MUTATING-NOT-PROBED",
  site: "youtube",
  capability: "youtube_upload",
  hazard: "irreversible-write",
  notProbedReason: "public-irreversible-write",
  manifestTrace: 'capabilities/youtube/manifest.json capabilities[] entry id=youtube_upload kind="action"',
  declaredAt: "2026-10-06T16:24:37.000Z",
  manifestKind: "action",
} as const;

test("MUTATING-NOT-PROBED: a complete declaration is ACCEPTED, and every clause it satisfied is named", () => {
  const d = notProbedDisposition({ ...GOOD_DECLARATION });
  assert.equal(d.ok, true, `a complete declaration was refused: ${d.refusals.join("; ")}`);
  assert.deepEqual(d.refusals, [], "an accepted declaration carries no refusals");
  // The pass must SAY WHY, so a green run is evidence rather than an absence of
  // complaints — a validator that only reports failures proves nothing on success.
  assert.ok(
    d.satisfied.some((s) => s.includes("hazard=irreversible-write")),
    `the satisfied clauses must name the hazard, got ${JSON.stringify(d.satisfied)}`,
  );
  assert.ok(d.satisfied.some((s) => s.includes('manifest kind="action"')), "the manifest trace must be part of the acceptance");
});

test("MUTATING-NOT-PROBED: classifyOutcome can NEVER derive it — there was no response to classify", () => {
  // THE REASON this is a declaration and not a classifier member. Every shape a
  // measurement can arrive in is fed here, including the most generous one: a
  // perfect 2xx with a real payload. If any of them derived the class, a reader
  // could not tell a decision from a receipt — and worse, the only way to make
  // the gate fire would be to perform the mutation.
  const IDLE = { busy: 0, total: 2, queued: 0 };
  const shapes = [
    { httpStatus: 200, answerText: "PONG", message: "", poolAtRequest: IDLE },
    { httpStatus: 200, capabilityOk: true, resultShape: { topLevelKeys: ["ok"], rowsPath: "d", count: 1, rows: 1 }, message: "", poolAtRequest: IDLE },
    { httpStatus: 502, message: "youtube_upload requires sign-in", poolAtRequest: IDLE },
    { httpStatus: 0, noResponse: true, message: "", poolAtRequest: IDLE },
    // And the sharpest one: a row whose OWN fields say it is a declaration. The
    // classifier must still refuse, because it reads a RESPONSE and there is none
    // — this is what stops `classifyOutcome` from ever being the thing that
    // produces a declaration.
    { ...GOOD_DECLARATION, httpStatus: 0, message: "public-irreversible-write", poolAtRequest: IDLE },
  ];
  for (const shape of shapes) {
    const cls = classifyOutcome(shape as never).cls;
    assert.notEqual(
      cls,
      "MUTATING-NOT-PROBED",
      `classifyOutcome derived MUTATING-NOT-PROBED from ${JSON.stringify(shape).slice(0, 90)} — the declaration class must be unreachable from the classifier, or reaching it would require performing the mutation it forbids`,
    );
  }
});

test("MUTATING-NOT-PROBED: the declaration's precondition is DISJOINT from RETURNS-DATA's, so a mutation can never read as a read", () => {
  const mutation = classPrecondition("MUTATING-NOT-PROBED");
  const read = classPrecondition("RETURNS-DATA");
  // FALSIFIER (b) in the vocabulary's own terms: the class a READ gets and the
  // class a WRITE gets must not share a required field, or a row could satisfy
  // both lettered sets at once.
  for (const field of read.requiredFields) {
    assert.equal(
      mutation.requiredFields.includes(field),
      false,
      `MUTATING-NOT-PROBED requires ${String(field)}, which RETURNS-DATA also requires — a ${String(field)} field could then satisfy BOTH preconditions and youtube_upload could read as youtube_search`,
    );
  }
  // …and the declaration's OWN required set is the disposition's fields, which is
  // what makes "a decision with a named reason" the minimum that means anything.
  assert.deepEqual(
    [...mutation.requiredFields].sort(),
    ["capability", "declaredAt", "hazard", "manifestTrace", "notProbedReason", "site"].sort(),
  );
  assert.deepEqual(declaredNotProbedPrecondition(), mutation, "the exported accessor must BE the table entry, not a copy");
  // A declaration needs NO pool state and NO measured page, because nothing was
  // asked — demanding them would make the class unreachable rather than stricter,
  // which is the mistake this file's other preconditions explicitly avoid.
  assert.equal(mutation.requiresPoolState, false, "a declaration asserts no request was issued, so there is no pool state to require");
  assert.equal(mutation.requiresIdlePool, false, "no request, no contention");
});

test("MUTATING-NOT-PROBED: a declaration carrying a MEASURED field is REFUSED by name", () => {
  // THE DECISIVE CLAUSE, and the one that makes "a declaration is not a
  // measurement" a check rather than a convention. Without it a row could be
  // probed, found wanting, and relabelled — which would turn a real measurement
  // into a decision and quietly remove it from every gate.
  for (const field of ["measuredAt", "httpStatus", "probeNonceMatched", "resultShape", "poolAtRequest", "daemonCommit", "doneReason", "answerChars"]) {
    const d = notProbedDisposition({ ...GOOD_DECLARATION, [field]: field === "probeNonceMatched" ? true : "x" });
    assert.equal(d.ok, false, `a declaration carrying ${field} was ACCEPTED — a probe-produced field must make it a measurement, not a decision`);
    assert.ok(
      d.refusals.some((r) => r.includes(field) && /MEASUREMENT wearing a declaration/.test(r)),
      `the refusal for ${field} must NAME the field and say what it is: ${JSON.stringify(d.refusals)}`,
    );
  }
});

test("MUTATING-NOT-PROBED: an UNSPECIFIED manifest kind is a REFUSAL, never a pass", () => {
  // The honest reading of "the manifest does not say this is an action" is "we
  // cannot tell", and `we cannot tell` must not become permission. This is the
  // same direction every other gate in this repo takes when a source is silent.
  for (const manifestKind of [undefined, null, "", "   ", "read", "ui-path"]) {
    const d = notProbedDisposition({ ...GOOD_DECLARATION, manifestKind });
    assert.equal(d.ok, false, `manifestKind=${JSON.stringify(manifestKind)} was ACCEPTED — only the manifest's own kind:"action" may carry a declaration`);
    assert.ok(
      d.refusals.some((r) => r.includes("kind")),
      `the refusal must name the manifest kind requirement: ${JSON.stringify(d.refusals)}`,
    );
  }
  // …and the positive case, so the clause is not satisfied by refusing everything.
  assert.equal(notProbedDisposition({ ...GOOD_DECLARATION, manifestKind: MANIFEST_MUTATION_MARKER }).ok, true);
});

test("MUTATING-NOT-PROBED: every reason and every hazard is a CLOSED set, and a declaration with no reason is refused", () => {
  // A declaration with no named reason is indistinguishable from an oversight —
  // which is the exact conflation this class exists to end — so an empty reason
  // is a refusal, never a default.
  for (const notProbedReason of [undefined, null, "", "   ", "n/a", "because", "we didn't want to"]) {
    const d = notProbedDisposition({ ...GOOD_DECLARATION, notProbedReason });
    assert.equal(d.ok, false, `notProbedReason=${JSON.stringify(notProbedReason)} was ACCEPTED — a refusal to probe with no named reason IS an oversight`);
  }
  for (const hazard of [undefined, null, "", "unknown", "public-irreversible-write"]) {
    assert.equal(
      notProbedDisposition({ ...GOOD_DECLARATION, hazard }).ok,
      false,
      `hazard=${JSON.stringify(hazard)} was ACCEPTED — an unclassified hazard is not a hazard statement, and "unknown" is not a member`,
    );
  }
  // Both sets are finite and every member is independently acceptable, so the
  // closed tables cannot rot into "nothing validates".
  assert.deepEqual([...HAZARD_SCOPES].sort(), ["irreversible-write", "reversibility-unestablished-write", "reversible-write"]);
  assert.deepEqual(
    [...NOT_PROBED_REASONS].sort(),
    ["credentialed-write-no-authorised-test-use", "public-irreversible-write", "public-mutation-not-measurement"],
  );
  for (const hazard of HAZARD_SCOPES) {
    for (const notProbedReason of NOT_PROBED_REASONS) {
      assert.equal(
        notProbedDisposition({ ...GOOD_DECLARATION, hazard, notProbedReason }).ok,
        true,
        `the closed tables name (${hazard}, ${notProbedReason}) but no declaration can use it — a closed set nobody can file against is a gate that cannot pass`,
      );
    }
  }
});

test("MUTATING-NOT-PROBED: a trace that names no manifest is refused, and a measured row is never retyped as a declaration", () => {
  // Both halves of "traceable to the manifest, never inferred from silence".
  for (const manifestTrace of [undefined, null, "", "youtube_upload", "the README says it is irreversible"]) {
    const d = notProbedDisposition({ ...GOOD_DECLARATION, manifestTrace });
    assert.equal(d.ok, false, `manifestTrace=${JSON.stringify(manifestTrace)} was ACCEPTED — a declaration must trace to the manifest entry that declares the mutation`);
  }
  // A MEASURED row relabelled: the refusal must say which way round the lie runs.
  const retyped = notProbedDisposition({ ...GOOD_DECLARATION, class: "RETURNS-DATA" });
  assert.equal(retyped.ok, false, "a RETURNS-DATA row was accepted as a declaration");
  assert.ok(
    retyped.refusals.some((r) => /retyped as a declaration/.test(r)),
    `the refusal must name the relabelling hazard: ${JSON.stringify(retyped.refusals)}`,
  );
  // …and a missing date: a declaration that cannot be aged out is a permanent one.
  assert.equal(notProbedDisposition({ ...GOOD_DECLARATION, declaredAt: undefined }).ok, false);
  assert.equal(notProbedDisposition({ ...GOOD_DECLARATION, declaredAt: "last tuesday" }).ok, false);
});

test("MUTATING-NOT-PROBED: the shipped record's declarations are the SHAPE the validator accepts, and none of them carries a measured field", () => {
  // THE HONESTY PROOF, read off the shipped file rather than off this test's own
  // fixture: a green validator case proves nothing if the published record does
  // not use it. Every declaration in `capabilities/roundtrip.json` is read here,
  // paired with the INSTALLED manifest's own kind, and must validate — and every
  // OTHER row in the record must not be one.
  const record = JSON.parse(readFileSync(resolve(process.cwd(), "capabilities/roundtrip.json"), "utf8")) as {
    rows: Record<string, unknown>[];
  };
  const declarations = record.rows.filter((r) => r.class === "MUTATING-NOT-PROBED");
  assert.ok(
    declarations.length > 0,
    "capabilities/roundtrip.json carries NO MUTATING-NOT-PROBED declaration — the class is unexercised in the shipped record, so a green run here would prove nothing about it",
  );
  for (const row of declarations) {
    const site = String(row.site);
    const manifest = JSON.parse(readFileSync(resolve(process.cwd(), "capabilities", site, "manifest.json"), "utf8")) as {
      capabilities: { id: string; kind?: string }[];
    };
    const entry = manifest.capabilities.find((c) => c.id === String(row.capability));
    assert.ok(entry !== undefined, `${site}/${String(row.capability)} is declared in the record but its manifest declares no such capability`);
    const d = notProbedDisposition({ ...row, manifestKind: entry!.kind });
    assert.equal(d.ok, true, `${site}/${String(row.capability)} carries a declaration the shipped validator REFUSES: ${d.refusals.join("; ")}`);
    assert.equal(
      (NOT_PROBED_REASONS as readonly string[]).includes(String(row.notProbedReason)),
      true,
      `${site}/${String(row.capability)} declares reason ${JSON.stringify(row.notProbedReason)}, outside the closed set`,
    );
  }
  // Every MEASURED row keeps its provenance, so the two shapes are not merely
  // distinguishable in principle: a reader can tell them apart with one field.
  for (const row of record.rows.filter((r) => r.class !== "MUTATING-NOT-PROBED")) {
    assert.notEqual(row.provenance, "declared", `${String(row.site)}/${String(row.capability)} is a ${String(row.class)} row carrying provenance=declared — only a declaration may claim that provenance`);
  }
});
