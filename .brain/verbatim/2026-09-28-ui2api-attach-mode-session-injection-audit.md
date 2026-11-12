You are an L2 READ-ONLY audit agent in /home/me/Documents/projects/ui2api. You produce a report, NOT code. Do NOT create or modify ANY file. Do NOT `git add`/`git commit`. Do NOT write to `data/`. Do NOT restart services. Do NOT run the full test suite.

## CONTEXT (already proven, do not re-measure)
The daemon silently loses logged-in sessions because the session-injection block is skipped in attach mode:
- `src/prompt/pool.ts:251` `this.attach = Boolean(opts.attach || process.env.UI2API_ATTACH_PORT)` → true on this box (the systemd unit sets `UI2API_ATTACH_PORT=9222` for `/opt/ui2api/dist/cli.js promptd`).
- `src/prompt/pool.ts:459` passes `defaultContext: this.attach || realProfileOnly` into `ChatDriver`.
- `src/prompt/driver.ts:184` `usingDefaultContext = this.defaultContext && this.browser.contexts().length > 0` → true.
- `src/prompt/driver.ts:216` `if (!usingDefaultContext) { …injectSnapshot… }` → injection NEVER RUNS, no log, no error.
- `addInitScript` itself is PROVEN FINE over CDP (marker landed). The origin gate matches for kimi. So the fault is purely "injection is never called".

## YOUR JOB — find every OTHER place the same class of bug hides
Sweep the codebase read-only and answer, with `file:line` evidence for every claim:

1. **The same skip in capability runners.** Nearly every runner in `src/capabilities/*.ts` (kimi.ts, deepseek.ts, gemini.ts, chatgpt.ts, claude.ts, copilot.ts, huggingchat.ts, hunyuan.ts, venice.ts, gmail.ts, youtube.ts, araprat.ts, tencent-aistudio.ts) has the pattern `if (!usingUserChrome()) { …injectSnapshot… }`. Determine, per runner, whether that gate is correct-by-design (the user's REAL profile is already loaded, so replaying would be wrong) or is a bug. Read how each runner obtains its `context`/`browser` — a runner that receives a CALLER-supplied context (e.g. from `sharedBrowser()` in the pool, i.e. the daemon's ATTACHED browser) but still skips injection on `usingUserChrome()` grounds is the same bug wearing a different hat. Identify precisely which runners are reachable from the DAEMON (`POST /prompt`, `POST /capability/<site>`, `GET /v1/chat/completions`) and therefore affected, versus which are only reachable from the CLI.
2. **The same skip in the other seams.** `src/plugin/context.ts:54` (`if (!usingUserChrome())`), `src/runtime/browser-session.ts:105`, `src/analyzer/explore.ts:104`, `src/capabilities/tencent-aistudio.ts:103-133`. Same question for each.
3. **The reporting lie.** `src/prompt/posture.ts:136` `realProfileInPlay()` answers `Boolean(userChromeProfile())` from the DAEMON's own env. On this box `/status` reported `realProfileInPlay: false` while the daemon was in fact driving a real persistent Chrome profile (`--user-data-dir=/home/ui2api/.config/ui2api-chrome`, pid 5165) over CDP. Confirm from source that `realProfileInPlay` cannot see an ATTACHED browser's profile, and pin the exact `file:line`. State precisely what a reader of `/status` is misled about. Also check `src/runtime/browser.ts` `userChromeProfile()` and `resolveChromeOwner` to be certain the attached profile is invisible to that resolver.
4. **Existing tests that would or would not have caught this.** Search `test/**` for anything asserting that a vault snapshot is actually injected in attach mode, or anything asserting the `driver.ts` injection block's reachability. Report whether a regression test for this class already exists. If one exists and is green, explain why it is vacuous. If none exists, say so plainly.
5. **Ranked list.** End with a ranked list of the distinct defects found, each as `file:line` + a one-line minimal fix + why that fix is correct, ordered by blast radius × likelihood.

## RULES
- READ-ONLY. No writes, no service restarts, no `deploy.sh`, no full test suite.
- Bounded commands only: prefix with `timeout -k 5 <secs>`.
- Every claim needs `file:line` evidence from a file you actually read. Do not speculate without labelling it as speculation.
- Prefer reading the actual files over reasoning about what they probably contain.
