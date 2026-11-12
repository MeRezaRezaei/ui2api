READ-ONLY. Repo: /home/me/Documents/projects/ui2api.

HARD RULES: modify/create/delete NOTHING. No git. No test runs. No browser. Wrap every command in `timeout -k 5 <secs> <cmd>`. `npx tsx` FORBIDDEN. Read-only only.

TASK (child level L3 — do exactly this one file, do not widen, do not spawn agents):
In the single file /home/me/Documents/projects/ui2api/AGENTS.md, find every LINE that claims a site or capability is verified/live-verified/works-live, and report the line NUMBER plus the line quoted verbatim.

Run exactly these two commands (each already timeout-bounded):
  timeout -k 5 25 grep -nEi "verif|proof|ALL_OK|full.surface|live round|works live|ok:true" AGENTS.md

Then report ONLY:
A) A markdown table with one row per matching line that asserts a SITE/CAPABILITY is verified or works live:
   `capability-or-site | line number | quoted line (trim the quoted cell to ~160 chars, escape pipes as \|)`
B) The full VERBATIM text (untrimmed) of every line matching `proof` — these are pure-prose evidence claims.
C) The line numbers of the section that lists "Site status" claims.

Deliver this in your FIRST reply — do not do further exploration. Compact markdown only.
