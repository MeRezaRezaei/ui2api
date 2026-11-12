Repo: /home/me/Documents/projects/ui2api. WORK FAST AND BOUNDED: aim to finish within ~15 tool calls. Do not explore broadly. Do NOT commit, do NOT run `git add`, do NOT run any status/cancel tool. Do not launch a browser. Do not run the full test suite. Do NOT restart any service.

You own NO files — this is a DIAGNOSIS task. Do NOT edit, create or delete any file.

## THE ANOMALY
The service was deployed for the first time and is live on 127.0.0.1:9797:
```
curl -s 'http://127.0.0.1:9797/accounts?site=araprat'  -> ONE account listed
curl -s 'http://127.0.0.1:9797/accounts?site=gemini'    -> accounts: []  (EMPTY)
```
Yet the vault HAS a gemini account on disk: `data/sessions/gemini.google.com/merezarezaei@gmail.com/state.json`
exists (plus a second `osbulk` account). So a documented consumer surface returns an empty
list where a real account exists.

## ANSWER THESE, MEASURED
1. Ground truth: what is on disk for both hosts, and what does
   `npx tsx src/cli.ts requirements araprat` / `... requirements gemini` report?
2. Find the handler for `GET /accounts?site=` and give `file:line` for where gemini diverges
   from araprat. Per AGENTS.md it sets the chat-profile FIRST then any installed capability
   package — gemini is BOTH a builtin profile and has a `capabilities/gemini/` package, so
   it may take the first branch and consult a different account source.
3. **Is it a DEFECT or correct-but-undocumented?** An empty list where a real stored account
   exists is a bug on a documented surface. Say which it is, with evidence.
4. **Is it deploy-specific?** Compare the live service against the same query run in-process
   from the repo (e.g. any CLI command that lists accounts, or
   `UI2API_DATA_DIR=data npx tsx src/cli.ts requirements`). If the dev tree and the deployed
   service disagree about the SAME vault, that is a second and more serious finding — say so.

## RULES
- READ-ONLY: no restarts, no writes to `/opt/ui2api` or `data/`, do not run `deploy.sh`.
- Every number must come from a command you ran. If you cannot measure it, write
  "NOT MEASURED" — never estimate.

## REPORT BACK (keep it short)
- One line: defect, correct-but-undocumented, or deploy-specific divergence?
- Ground truth for both hosts.
- The code path with `file:line`, and exactly where gemini diverges.
- Whether dev tree and deployed service agree about the same vault.
- Anything contradicting this brief.
