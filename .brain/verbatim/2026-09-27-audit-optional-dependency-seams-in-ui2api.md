Repo: /home/me/Documents/projects/ui2api (TypeScript, node:test suites). READ-ONLY AUDIT — do NOT edit any file, do NOT commit. Report findings only.

## CONTEXT

A real, measured CI failure just proved a recurring DISEASE in this repo:

src/runtime/requirements.ts:410-412 reads host probes through a "maybe-injected seam" pattern:
```ts
const missingLibs = (deps.missingSharedLibraries ?? defaultMissingSharedLibraries)(libs);
const fonts      = (deps.fontCount ?? defaultFontCount)();
const has        = (deps.hasBinary ?? defaultHasBinary);
```
A test fixture (`makeDeps` in test/requirements.test.ts) injected only SOME of them. The un-injected ones fell through to the REAL host (`ldconfig -p`, `fc-list`), so the test passed on the operator's desktop box and FAILED on a bare CI runner. It shipped as a "fix" (commit 61ab1e1) that injected 2 of the 4 seams in that block and missed the other 2, so CI stayed red.

Two structural enablers:
1. `?? defaultX` on a field the interface declares REQUIRED — the fallback looks intentional, and the type says callers must supply it, so a reader trusts it.
2. **tsconfig.json has `"exclude": ["node_modules","dist","test"]`** — the `test/` directory is NEVER typechecked. So a fixture that omits a required field produces ZERO type error, and `npx tsc --noEmit` (which only checks `src/**/*.ts`) stays green while the hole is live. There is no test that would catch it either.

## YOUR TASK — find every OTHER instance of this disease

1. Grep all of `src/**/*.ts` for the optional-seam pattern: `deps.<name> ?? default`, `?? default<Name>`, and any similar `x ?? someDefaultFn` where the left side is a dependency-injection field. List EVERY occurrence with file:line, the interface field, and whether the field is declared optional (`?`) or required in its interface.
2. For each, determine: is there a test fixture anywhere in `test/**` that constructs this deps object and DOES NOT inject that field? Grep `test/**` for the fixture constructor and cross-reference the field list. The dangerous case is exactly: interface says REQUIRED (or the code has a `?? default` fallback) + some test builds the object without it + test/ is not typechecked.
3. Separately: identify every test helper in `test/**` that constructs a deps/fixture object literal typed as a `src/` interface, and check whether `tsc` would catch a missing field there. Report the general risk.
4. Report whether any CI/verification command in `package.json` typechecks `test/**` (check the `test:unit` script, any `tsconfig*.json`, and `.github/workflows/ci.yml` + `.gitlab-ci.yml`). State plainly: is there ANY gate today that would catch a missing fixture field? If no, say so — that is the most important finding.
5. Rank the concrete instances by risk: which ones could make CI red on a different runner today?

## REPORT BACK
- A table: file:line | seam field | interface optional? | injected by which test fixture? | live host probe? | CI risk (high/med/low)
- The plain answer to "is there any gate that catches a missing fixture field today?"
- The 3 highest-risk concrete instances with file:line and the exact command that would reproduce each one's failure on a bare runner (reason about what differs: missing binary, missing font, no network, no /dev/shm, non-root, different libc, etc.)
Be concrete, cite file:line for every claim.
