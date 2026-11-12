Repo: /home/me/Documents/projects/ui2api. You own NO files — this is a MEASUREMENT and VERDICT task. Do NOT edit, create, or delete any file. Do NOT commit. Do NOT run `git add`. Be fast and concrete: a handful of well-chosen commands beats a long exploration.

## WHY YOU EXIST — I may have degraded a working production credential, and nobody has checked

I told the operator to run `ui2api profile add-all --known` to rotate world-readable session credentials. **`ui2api` was not on PATH, so it failed; I ran `npm link` and then ran the command myself.** It reported:
```
  youtube.com        -> merezarezaei@gmail.com -> imported
  mail.google.com    -> merezarezaei@gmail.com -> imported
  gemini.google.com  -> merezarezaei@gmail.com -> imported
  chatgpt.com        -> merezarezaei@gmail.com -> decrypt-limited (portal v20)
  chat.deepseek.com  -> merezarezaei@gmail.com -> imported
  www.aparat.com     -> merezarezaei@gmail.com -> decrypt-limited (portal v20)
  www.kimi.ai        -> merezarezaei@gmail.com -> imported
  deepseek.com       -> merezarezaei@gmail.com -> imported
```

**The worry, stated precisely.** `decrypt-limited (portal v20)` means cookies matched but could not be decrypted — a WEAKER snapshot than a good one. If `chatgpt.com` and `www.aparat.com` previously held fully-decrypted working entries and this run **overwrote them with decrypt-limited ones, I degraded a working credential to a partial one.** `www.aparat.com` is recorded in this repo as LIVE-VERIFIED (`araprat_search` / `araprat_trending` / `araprat_video_detail`, all `ok:true`, 2026-09-21/22).

## YOUR TASK — measured, not reasoned

1. **Lock-vs-vault drift.** The repo's convention is that `capabilities/<site>/session.lock.json` records a snapshot hash + capture date. For every site, compare the lock's hash against the current vault snapshot and the lock's date against the snapshot mtime. Report per site: lock hash vs current, lock date vs mtime, AGREE or DISAGREE. Drift that disagrees is dated evidence that the vault moved away from what was verified.
2. **Intact vs decrypt-limited census.** Enumerate the WHOLE vault (not just the 8 above) and classify each account snapshot. Report real counts for: fully usable / decrypt-limited (cookies present, material unreadable) / empty or no-auth. A snapshot that cannot be replayed into a browser context is NOT a working session, and this project's doctrine is explicit that a partial state must never be reported as working.
3. **Was anything actually downgraded?** For `chatgpt.com` and `www.aparat.com` specifically: was there a better prior state, and is there evidence of one? If the overwrite replaced a good entry, say so plainly and quantify it. If there was never a good entry, say that plainly too. Either way, state the honest current status of those two sites.
4. **Production consequence now.** For each site this repo records as live-verified (`gemini`, `deepseek`, `kimi`, `tencent-aistudio`, `duckduckgo`, `youtube_search`, `araprat_*`), state whether the CURRENT vault state can still serve it, or is now blocked.
5. **`www.aparat.com`: clear verdict — still live-verifiable, or did I break it?** With evidence.

## RULES
- **READ-ONLY on `data/` and `capabilities/`.** Never chmod, rewrite, move, delete, or re-capture. Do NOT run `ui2api profile add-all`, `capture`, `ingest`, or `import` — those are writes and would destroy the evidence you exist to gather.
- **Do not launch a browser** and do not attempt a live round-trip. You are establishing whether the stored state CAN serve, not proving a live answer. Say so wherever that limit affects a conclusion.
- Do not run the full test suite (CI runs it in the background).
- Every number must come from a command you ran. If you cannot measure something, write "NOT MEASURED" — never estimate.

## REPORT BACK
- **Lead with: did I downgrade anything? Yes/no per site, with evidence.** The single most important thing you can tell me.
- The per-site lock-vs-vault drift table.
- The intact vs decrypt-limited census with real counts.
- The production verdict for each live-verified site.
- `www.aparat.com`: clear verdict.
- Explicitly list what you could NOT measure, and why.
- If any of this contradicts how I described it, say so and show the measurement.
