You are lane `l2-composer-page-reachability`, LEVEL L2, in /home/me/Documents/projects/ui2api. READ-ONLY research. Do not edit any file. Do not run a browser, do not touch data/**, do not restart the daemon.

Set `export TMPDIR=/home/me/.cache/orch/tmp` in every shell command and give EVERY command a real `timeout -k 5 <secs>` sized to its real duration.

QUESTION (one narrow thing, answer it precisely):

In `/home/me/Documents/projects/ui2api/src/prompt/verification-class.ts`, the `COMPOSER-DRIFT` branch (~line 685) requires BOTH:
  (a) `NO_COMPOSER_PATTERN` (`/no composer found/i`) matches `o.message`, AND
  (b) `o.page` (an ObservedPage with title+url) is present.
`o.page` comes from the record's `observedPage` field.

Establish, by READING THE CODE (cite `file:line` for every claim), whether ANY code path in the repo can actually produce a record/Outcome where the message matches `/no composer found/i` AND `page`/`observedPage` is non-null. Specifically trace:

1. Where does the string "no composer found" get thrown/produced? (expected: src/prompt/driver.ts) and what is the FULL raw sentence.
2. Where does `observedPage` get SET on the wire / in the record? Look at `src/prompt/http.ts` (search for `observedPage`, `title`, `url` on the refusal/502 paths) and at the record-writing path `scripts/audit/record-roundtrip.mjs` (search for `observedPage`). Is `observedPage` ever populated for a 5xx composer-refusal row, or only for successful rounds?
3. Does `redactInternalError` in `src/prompt/error-redaction.ts` rewrite the "no composer found" sentence? Show the matching clause and the rendered consumer sentence.
4. Are there ANY other producers of a message containing "no composer found" that would also carry a page? Grep the whole repo for `no composer found`.

DELIVERABLE (plain text, no files written):
- A verdict: REACHABLE or UNREACHABLE for the with-a-page COMPOSER-DRIFT branch.
- The evidence chain with `file:line` citations for each of the 4 numbered points.
- If REACHABLE: name the exact producer and say what `observedPage` would carry.
- If UNREACHABLE: say precisely which of (a) or (b) fails, with the line that proves it.
Do not propose a fix. Just the finding.
