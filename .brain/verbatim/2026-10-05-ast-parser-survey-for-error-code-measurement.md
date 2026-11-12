You are lane `l2-ast-facility-survey`, LEVEL L2, in /home/me/Documents/projects/ui2api. READ-ONLY. Do not edit any file. Do not run a browser, do not touch data/**.

Set `export TMPDIR=/home/me/.cache/orch/tmp` and give EVERY command a real `timeout -k 5 <secs>`.

QUESTION (one narrow thing):

`/home/me/Documents/projects/ui2api/test/helpers/error-contract-measure.ts` contains a function `shapeMessageCodes()` that harvests error-code strings from `/home/me/Documents/projects/ui2api/src/prompt/http.ts` using REGEX source-scanning, and it THROWS BY NAME when it cannot read the source. The residual I must answer: **can a code string assembled at RUNTIME (e.g. `const code = "ui2api_" + kind;` or a template literal, or a value pulled from an object at runtime) be measured without a full AST parser?**

Survey what is AVAILABLE in this repo to answer that:

1. Read `test/helpers/error-contract-measure.ts` fully. Report (with `file:line`): the exact harvesting functions it defines, which regexes, and the exact throw sites (message text) of `shapeMessageCodes`.
2. Is the `typescript` package already a dependency (it is used by `npx tsc`)? Check `package.json` devDependencies/dependencies and confirm the installed copy: `ls -d node_modules/typescript` and print its `version`. Report whether it can be imported at test time as a module (e.g. `import ts from "typescript"`) — check `node_modules/typescript/package.json` `exports`/`main`.
3. Are any of these present in node_modules: `ts-morph`, `@typescript-eslint/typescript-estree`, `acorn`, `@babel/parser`, `esbuild`, `esprima`, `meriyah`, `sucrase`? Check each with `ls -d node_modules/<name>` and report present/absent with its version.
4. Do any EXISTING test files in this repo ALREADY import `typescript` (or any of the above) at test time? Grep `test/` for `from "typescript"` and `from "ts-morph"` and `require("typescript")`. Report every hit with `file:line`. This tells me whether the repo already has a precedent I should follow rather than invent.
5. CRITICAL: does the repo already have a "code view" helper that extracts a function body from TS source by brace counting? The registry notes one lane found a hand-rolled brace counter fails on a function whose return type is an object literal. Grep `test/` and `test/helpers/` for such helpers (search for terms like `slice`, `codeView`, `brace`, `functionBody`, `extractFunction`, `bodyOf`). Report what exists and its known limitation, with `file:line`.

DELIVERABLE (plain text, no files written):
- The list of harvesting functions + throw sites in the helper (file:line).
- A table: parser available? version? importable at test time? already used by any test?
- The existing code-view helper(s) and their stated limitation.
- A one-line VERDICT on whether a runtime-assembled code string is measurable here WITHOUT an AST, and what the cheapest sound mechanism would be if it is.
Do not implement anything.
