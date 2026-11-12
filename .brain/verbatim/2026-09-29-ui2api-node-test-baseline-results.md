You are an L2 agent in /home/me/Documents/projects/ui2api. Do EXACTLY the narrow thing asked, nothing more. Do not edit any file. Do not run the full `npm run test:unit` or `npm test` or `npm run build` — a CI pipeline is running and other agents are working in this tree. Every command must carry a real timeout.

TASK: establish a BASELINE for a set of node:test files, so a later edit can be judged honestly as pre-existing-vs-introduced.

Run each of these files INDIVIDUALLY and bounded, from the repo root, in this order:

timeout -k 5 180 node --import tsx --test --test-timeout=120000 test/served-routes-truth.test.ts
timeout -k 5 180 node --import tsx --test --test-timeout=120000 test/capability-allowlist.test.ts
timeout -k 5 180 node --import tsx --test --test-timeout=120000 test/http-body-shape.test.ts
timeout -k 5 180 node --import tsx --test --test-timeout=120000 test/account-surface.test.ts
timeout -k 5 180 node --import tsx --test --test-timeout=120000 test/no-internal-error-echo.test.ts
timeout -k 5 180 node --import tsx --test --test-timeout=120000 test/v1-surface-agreement.test.ts
timeout -k 5 180 node --import tsx --test --test-timeout=120000 test/doc-numbers-truth.test.ts
timeout -k 5 180 node --import tsx --test --test-timeout=120000 test/gate-wiring.test.ts
timeout -k 5 180 node --import tsx --test --test-timeout=120000 test/openai-full-contract-truth.test.ts
timeout -k 5 180 node --import tsx --test --test-timeout=120000 test/capability-dispatch-table.test.ts

If one exits 124 (timeout) say so explicitly and name the file — that is a NAMED result, not a shrug. If a run fails, capture the failing test names and the assertion message text (first ~10 lines of failure output) verbatim.

Also report, with a command you actually ran:
`timeout -k 5 60 node -e "const {readdirSync}=require('node:fs'); console.log('testfiles on disk:', readdirSync('test').filter(f=>f.endsWith('.test.ts')).length)"`

RETURN, terse, exactly: for each of the 10 files, the file name, the exit code, the `# pass` / `# fail` counts from the last lines, and if it failed the failing test names. Then the on-disk test file count. Do not interpret or advise.
