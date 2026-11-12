Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test). Do NOT commit. Three other agents are working in this tree concurrently.

## FILE OWNERSHIP — STRICT AND DISJOINT
You own: `src/prompt/http.ts`, and you may create `test/pool-refusal-truth.test.ts` and edit `src/prompt/pool.ts`.
Do NOT touch `test/**` files you do not create, `AGENTS.md`, `README.md`, `docs/**`, `.brain/`, `capabilities/**`, or any CI config.

## FINDING 1 — two declared error codes the daemon can never send (measured, all four bad-body shapes)

`invalid_json` (declared around `src/prompt/http.ts:401`) and `payload_too_large` (around `:391`) are codes the registry advertises and **no client can ever receive**.

The measured mechanism: `readJson` is awaited INSIDE `handleRequest`, whose own catch (around `http.ts:941`) has **no `HttpClientError` branch** — so a malformed request body is reclassified as a bare **500 `internal_error`**. Measured across all four bad-body shapes (`[]`, `null`, `"x"`, `{not json`): every one answers **500**. An oversized body `req.destroy()`s the socket, so the client gets **ECONNRESET and no answer at all**. The outer `HttpClientError` mapping around `http.ts:1007` is unreachable for both.

This violates the project's core red line: **nothing advertised may be unreachable.** A consumer reading the declared codes is told a refusal class exists that the daemon will never emit.

Note: `test/codefor-prose-table.test.ts` (NOT yours — do not edit) has already PINNED this as a named measured defect so it cannot rot into folklore, and its author deliberately did not fix it, because "changing which code a refusal carries is a breaking change to the daemon's error contract". **That judgement is correct and it is why you exist: make the decision, with the evidence, and implement it.**

## YOUR TASK — decide, then implement

1. **Re-measure all of it yourself.** Do not take the numbers on faith. Confirm: the declared codes and where they are declared; that `readJson` failures land in a catch with no `HttpClientError` branch; that all four bad-body shapes answer 500; that an oversized body destroys the socket with no answer; and that the `HttpClientError` mapping is therefore unreachable for both. Then **enumerate EVERY other declared code** and determine, by measurement, whether it is reachable. If there are more than these two, that is the headline.
2. **Decide the correct end state, and justify it as a contract change, not a bugfix.** The real question is: should these two refusals carry their DECLARED codes (so the registry's promise is kept and clients can branch on them), or should the codes be REMOVED because the daemon genuinely does not emit them? Weigh, with evidence:
   - Who consumes the declared codes? A consumer branching on `errorCode` (the generated PHP client exposes it as a public readonly field, and the code table is a documented contract) is currently told a class exists that never arrives.
   - What does a client actually experience today for a bad body? 500 `internal_error` — which is *itself* a lie, because the request was the client's fault, not the server's.
   - Is there a compatibility cost to either choice, and who bears it?
   State the decision plainly. If the honest answer is "emit the declared codes, and fix the catch that swallows them", that is a small, correct, high-value change. If it is "the codes should never have been declared", remove them and say what a consumer loses. **Do not do both, and do not do neither.**
3. **Implement the decision**, following the repo's existing truth-gate idiom. Look at how `HttpClientError` and the code mapping are structured, and at how the capability refusals are emitted — a refusal in this codebase ships a machine code by design, so follow that shape rather than inventing one.
4. **Consider the socket-destroy case separately.** An oversized body currently gives the client ECONNRESET and no answer, which no code can fix by classification. Decide whether that should become a real, named refusal with a code (reading the body with a bound — note the repo already has a `UI2API_ATTACH_MAX_BYTES` precedent for exactly this kind of byte cap, and `src/runtime/file-attach.ts` shows the idiom). If you fix it, the client gets an answer instead of a dead socket; if you do not, say explicitly why not and leave it pinned as a known gap.
5. **Pin the result** inside a real top-level `test(...)` in `test/pool-refusal-truth.test.ts` (your file): assert every DECLARED code is REACHABLE — i.e. drive the daemon for real over loopback and prove each declared code can actually arrive. That is the gate that would have caught this, and it generalises: a declared-but-unreachable code is a promise the daemon does not keep. Prove it RED first by reintroducing the swallowing catch, then green with the fix.

## FINDING 2 — a THIRD hand-written prose table, adjacent to the one just pinned

`poolRefusal()` at `src/prompt/http.ts:436-441` is a **second** hand-written prose table: a copy of the pool's own message prefixes. It decides whether the pool's refusal classes get labelled at all. The measured rot risk: if the pool's message is reworded in `src/prompt/http.ts`/`pool.ts`, this table's entries die silently — which is exactly the failure `test/codefor-prose-table.test.ts` now pins for the OTHER table.

The honest fix, per that agent's own analysis: **import the pool's own prefix constants** so the table follows a reword automatically, rather than keeping a copy that must be hand-synced. Assess whether the pool's prefixes can be exported as constants without a circular import (`pool.ts` ← `http.ts` direction matters — get this right or you will create an import cycle, which is worse than the duplication). If a clean derivation is possible, do it; if it would create a cycle or otherwise couple modules that should stay apart, keep the copy, PIN it against drift, and say why the copy must stay.

## RULES
- Never fabricate a code, a class, or a contract. Every refusal you emit must be one the daemon genuinely produces.
- Do NOT weaken or delete an existing assertion.
- Do NOT weaken compiler strictness or edit any tsconfig. `npm run typecheck` must stay at 0 errors.
- New pins inside real top-level `test(...)` — never inside a bare `describe` body.
- **Never claim a live browser verification you did not perform** — you do not need a browser for any of this; drive the daemon over loopback.
- Do not run the full suite (CI runs it in the background). Do not launch a browser. Do not commit.
- **Do not use `git add` at all** — the orchestrator stages. A shorthand stage once swept four in-flight agents' files into my commit.

## VERIFY — report REAL numbers
- Your reachability measurement: every declared code, reachable or not, with how you proved each.
- Your test: real `tests`/`pass`/`fail`, plus the mutation red output.
- `npx tsc --noEmit` and `npm run typecheck` → clean.
- `npx tsx --test --test-timeout=120000 test/codefor-prose-table.test.ts` → must still be green (7/7) after your change; it pins the neighbouring table and your edit must not break it.

## REPORT BACK
- The reachability table: every declared code, reachable or not, with evidence.
- **Your decision on the two dead codes, stated as a contract change with its compatibility cost and who bears it.** Lead with this.
- What you implemented, and the diff.
- The oversized-body decision: fixed or not, and why.
- Finding 2: derived or pinned, with the import-cycle reasoning.
- The reachability gate's assertions, its mutation proof, all real counts, both tsc results, and confirmation codefor-prose-table stayed 7/7.
- Anything that contradicts this brief.
