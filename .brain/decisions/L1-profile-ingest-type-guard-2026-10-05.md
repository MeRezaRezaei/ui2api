# L1 — profile-ingest: guard untrusted profile reads by TYPE, not by absence (2026-10-05)

## The decision

Every field read out of an on-disk Chrome `Preferences` / `Local State` file is
narrowed by a **shape helper** before any member access or iteration:

- `untrustedRecord(v)` — a plain object (not null, not an array) or `null`
- `identityString(v)` — a non-empty string leaf or `undefined`
- `Array.isArray(...)` at the two container sites (`account_info`, `os_crypt.encrypted_key`)

## Alternatives considered, and why they lost

1. **`try` / `catch` around the identity reads.** Rejected, and it is the
   default a hurried fix reaches for. `readJsonIfExists` already swallows a JSON
   *parse* failure by returning `null`, so a `catch` here would add a second,
   wider blanket that also hides the `slugifyIdentity(identity).trim()` path —
   the throw the guard is there to prevent. A shape check narrows ONE field and
   leaves every neighbouring throw visible. The repo's established rule
   ("do not weaken a gate / no silent swallows") points the same way.
2. **Leave the `as` cast and trust Chrome's documented schema.** Rejected —
   MEASURED: a real Chrome `Preferences` on this box wrote `account_info` as a
   **scalar string**, not the documented array. The documented schema is not a
   runtime guarantee.
3. **Validate the whole `Preferences` object once up front and refuse the
   profile.** Rejected: `Preferences` holds hundreds of unrelated keys, so a
   whole-object gate would refuse a profile for a field identity does not need.
   Per-field narrowing degrades one unreadable field to "absent", which is the
   honest outcome, instead of aborting the import.

## The consequence that made this urgent

`ingestProfile`'s caller (`importSiteSnapshot`) and the xhost capture path both
run **after** `copyProfileForReading` and **before** the vault write, and the
`profile add-all` loop is a plain `for` over hosts. An unwrapped throw there
aborts the loop with earlier accounts already written — a **partial write**,
the exact class GOAL 49/50 exists to refuse. So a wrong-typed prefs field is
treated as *unreadable identity data*, not a fatal error: the caller falls
through to its `<user>-default` slug fallback.

## What would make this wrong

If Chrome ever guarantees `account_info` is always an array, the guard is dead
code — harmless. If a future caller relies on a throw from this seam to reject a
profile, the guard hides that; the commit body and the test names both say the
opposite is intended (degrade, never abort).