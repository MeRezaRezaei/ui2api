Repo: /home/me/Documents/projects/ui2api. You own NO files in this repo — this is a MEASUREMENT and VERDICT task. Do NOT edit, create, or delete any file. Do NOT commit. Do NOT run `git add`.

## WHY YOU EXIST — I may have caused a regression and nobody has checked

I told the operator to run `ui2api profile add-all --known` to rotate world-readable session credentials. **The `ui2api` binary was not on PATH, so it failed; I then ran `npm link` and ran the command myself.** It reported:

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

**The worry is specific and serious.** `decrypt-limited (portal v20)` means the cookies matched but could not be decrypted — a WEAKER snapshot than a good one. If `chatgpt.com` and `www.aparat.com` previously had fully-decrypted, working vault entries and this run **overwrote them with decrypt-limited ones, I have degraded a working production credential to a partial one.** Two of the eight are affected. `www.aparat.com` is a site this repository records as LIVE-VERIFIED (`araprat_search` / `araprat_trending` / `araprat_video_detail` all `ok:true`). I need to know whether that verification still holds.

## YOUR TASK — answer these, measured, not reasoned

1. **Is there a backup or prior state to compare against?** Look for vault backups, the `session.lock.json` files under `capabilities/<site>/`, any timestamped copies, and git history of the vault metadata. The repo's own convention is that `capabilities/<site>/session.lock.json` records a snapshot hash + capture date. **Compare the current vault state against those locks**: if the hash of the current snapshot differs from the lock, the vault has drifted from what was verified, and the drift is dated. Report per site: lock hash vs current, lock date vs snapshot mtime, and whether they AGREE.
2. **Which sites are currently cryptographically intact vs decrypt-limited?** Enumerate the whole vault (not just the 8) and classify each account snapshot. Report the real counts. A snapshot with cookies but no decryptable material is a DIFFERENT class from a fully usable one, and for a production sign-off the difference between "logged in" and "cookies present but unreadable" is the whole point.
3. **Was anything actually downgraded?** For each of the two `decrypt-limited` sites specifically: was there a better prior state, and is there any evidence of one? If the overwrite replaced a good entry, say so plainly and quantify it. If there was never a good entry, say that plainly too — and say what the honest current status of those two sites is.
4. **What is the production consequence RIGHT NOW?** For each of the sites this repository records as live-verified (`gemini`, `deepseek`, `kimi`, `tencent-aistudio`, `duckduckgo`, `youtube_search`, `araprat_*`), state whether the current vault state can still serve it, or whether it is now blocked. Be strict: a decrypt-limited snapshot that cannot be replayed into a browser context is NOT a working session, and this project's doctrine is explicit that an unverifiable or partial state must never be reported as working.
5. **Is `www.aparat.com` still live-verifiable, or did I break it?** Give a clear verdict with the evidence.

## RULES
- **READ-ONLY on `data/` and `capabilities/`.** Never chmod, rewrite, move, delete, or re-capture anything. Do not run `ui2api profile add-all`, `capture`, `ingest`, or `import` — those are writes and would destroy the evidence you are here to gather.
- **Do not launch a browser** and do not attempt a live round-trip. You are establishing whether the stored state can serve, not proving a live answer. Say so if that limit affects a conclusion.
- Do not run the full test suite (CI runs it in the background).
- Every number you report must come from a command you ran. If you cannot measure something, write "NOT MEASURED" — do not estimate.

## REPORT BACK
- **Lead with: did I downgrade anything? Yes or no, per site, with evidence.** That is the single most important thing you can tell me.
- The per-site lock-vs-vault drift table, with agreement/disagreement.
- The intact vs decrypt-limited census with real counts.
- The production verdict for each live-verified site.
- `www.aparat.com`: clear verdict.
- Explicitly list anything you could NOT measure, and why.
- If any of this contradicts what I described above, say so and show the measurement.
