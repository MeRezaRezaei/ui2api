Repo: /home/me/Documents/projects/ui2api. NESTING: you MAY spawn your own subagents (depth <= 5) — e.g. one for the vault, one for accounts, one for the driver. Do NOT commit, do NOT run `git add`, do not write to `data/`, do not restart services, do not run `deploy.sh`.

## FILE OWNERSHIP
You own NO existing file. You may create `test/session-injection-fidelity.test.ts` and reports under `scripts/audit/`. Do NOT modify `src/**` or any existing `test/**` — if a fix is needed, REPORT `file:line` and the change, and say clearly why it is correct.

## THE FRICTION, and it is the most expensive one in this session
Kimi works from the CLI and fails through the daemon. Measured facts, all on this box:
- the vault snapshot for `www.kimi.ai` carries 5 cookies and 36 localStorage entries INCLUDING `access_token` and `msh_user_id` (kimi's auth is in localStorage, not cookies);
- the daemon still answers `no answer appeared on kimi within 60000ms. This site requires sign-in` at `dist/prompt/driver.js:527`;
- the CLI, same code, same vault, returns a real DOM-read answer;
- the daemon DRIVES A DIFFERENT BROWSER than the CLI does;
- `/status` reported `realProfileInPlay: false`;
- CDP inspection of the browser the daemon drives showed `https://www.kimi.ai/` with 35 localStorage keys and `access_token: false`, `msh_user_id: false` — i.e. **that browser has no kimi auth at all**;
- the injection seam is `src/runtime/session-store.ts` `injectSnapshot` → `context.addCookies(...)` + `context.addInitScript(storageReplayScript(snap))`, and the replay script is gated on `location.origin === snap.origin`.

**The central question you must answer by experiment, not by reading:** does `addInitScript` actually reach pages in a browser ATTACHED over CDP? A CDP-attached context behaves differently from one this process launched, and a `addInitScript` that silently does nothing would produce exactly the measured symptom — a correct vault and a signed-out page, with no error anywhere.

**Your experiments (read-only, temp dirs only, no writes to `data/`):**
1. Prove or disprove that `addInitScript` lands on a CDP-attached context: attach to `127.0.0.1:9222`, open a page on a harmless origin, have the init script set a marker in `localStorage`, and read it back. Report the marker or its absence. **This is the single most valuable measurement in the task.**
2. Compare with the SAME script on a browser this process LAUNCHES. The difference, if any, is the finding.
3. If the origin gate is implicated, test whether `snap.origin` matches the origin the page actually lands on after kimi's redirects, and whether an origin mismatch would silently skip the replay.
4. State which layer is at fault: the injection mechanism, the origin match, the browser identity, or the vault contents.

## WRITE `test/session-injection-fidelity.test.ts`
Assert the property that would have caught this class of bug:
- the replay script must be a no-op it can DETECT — if injection did not land, the test must fail, not pass quietly;
- the origin gate must be proven to match the real origin, and a mismatch must be a NAMED failure rather than a silent skip;
- assert the replay actually populates cookies and localStorage for a matching origin, in a temp context;
- anti-vacuity: it must FAIL if the replay body is emptied or the origin comparison is removed. Show the reds.

## RULES
- READ-ONLY on the real vault and `/opt/ui2api`. Temp dirs only.
- You MAY talk to the browser on 9222 read-only (open a page, read localStorage, close it) — that is what the daemon does and it is not destructive. Do NOT log in, do NOT change any site state.
- `npm run typecheck` stays at 0. Do not run the full suite.

## REPORT BACK
- Lead with: does `addInitScript` reach a CDP-attached page — YES or NO, with the marker evidence.
- Which layer is at fault, and the minimal correct fix (`file:line`).
- The origin-match result.
- Your gate: `tests`/`pass`/`fail` + mutation reds.
- What you could not measure, and why.
