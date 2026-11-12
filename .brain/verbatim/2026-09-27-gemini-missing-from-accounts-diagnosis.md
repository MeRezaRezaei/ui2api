Repo: /home/me/Documents/projects/ui2api. You own NO files — this is a DIAGNOSIS task. Do NOT edit, create, or delete any file. Do NOT commit, do NOT run `git add`, do NOT restart any service. Do not launch a browser. Do not run the full test suite.

## THE ANOMALY
The service was just deployed for the first time and is live on `127.0.0.1:9797`. Against
that live service:

```
$ curl -s 'http://127.0.0.1:9797/accounts?site=araprat'
{ "site":"araprat","host":"www.aparat.com","accounts":[ { "slug":"merezarezaei@gmail.com", ... } ] }   # ONE account listed

$ curl -s 'http://127.0.0.1:9797/accounts?site=gemini'
{ "site":"gemini","host":"gemini.google.com","accounts":[] }                                              # EMPTY
```

But the vault **does** have a gemini account on disk:
`data/sessions/gemini.google.com/merezarezaei@gmail.com/state.json` exists and is listed
by `data/sessions/gemini.google.com/osbulk/` as a second one. So either the endpoint's
resolution is wrong for a builtin-profile site, or the gemini account is being filtered out
for a reason, or the two sites genuinely take different code paths.

This matters because `/accounts` is a documented consumer surface (it is how a caller picks
which stored account drives a request), and an empty list where a real account exists is
either a bug or an undocumented filter. `gemini` is a BUILTIN profile AND has a
`capabilities/gemini/` package, so it may resolve through a different branch than
`araprat` (packaged-only).

## YOUR TASK — measure, don't reason
1. **Establish the ground truth**: enumerate what is actually in the vault for both hosts
   (`data/sessions/gemini.google.com/*/state.json` and `data/sessions/www.aparat.com/*/`),
   and what `ui2api requirements gemini` / `ui2api requirements araprat` report.
2. **Find the code path** that answers `GET /accounts?site=`. Identify why araprat returns
   the account and gemini does not — with `file:line`. AGENTS.md says the handler sets the
   chat-profile FIRST and then any installed capability package, so check whether gemini
   takes the first branch and whether that branch consults a different account source.
3. **Decide whether this is a DEFECT or correct behaviour**, and say which, with evidence:
   - If a real stored account is being hidden from a documented surface, that is a defect.
   - If `/accounts?site=` is deliberately scoped to packaged capability sites only, then it
     is a DOCUMENTED-vs-ACTUAL mismatch, because builtin sites are served on the same daemon.
4. **Check whether it is specific to the deploy.** Compare the live service's answer with
   what the same endpoint reports when the same tree is run in-process, e.g.
   `npx tsx src/cli.ts requirements` and any CLI command that lists accounts. If the dev
   tree and the deployed service disagree about the same vault, that is a second and more
   serious finding — say so.
5. Note whether `gemini` is currently usable at all (its lock hash is known to have drifted
   after a re-capture), but do NOT attempt a live prompt.

## RULES
- READ-ONLY on the box: no restarts, no writes to `/opt/ui2api` or `data/`, no `deploy.sh`.
- Every number must come from a command you ran. If you cannot measure something, write
  "NOT MEASURED" — never estimate.

## REPORT BACK
- Lead with one line: is this a defect in the `/accounts` surface, correct-but-undocumented
  behaviour, or a deploy-specific divergence? Give the evidence either way.
- The ground truth for both hosts.
- The code path with `file:line`, and exactly where gemini diverges from araprat.
- Whether the dev tree and the deployed service agree about the same vault.
- Real commands and outputs for everything.
- Anything contradicting this brief.
