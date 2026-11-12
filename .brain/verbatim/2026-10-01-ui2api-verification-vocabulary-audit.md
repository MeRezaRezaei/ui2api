READ-ONLY MEASUREMENT TASK in /home/me/Documents/projects/ui2api. You are L3. You owe ONE narrow answer and must NOT edit, create, or delete any file; must NOT run git add/commit/checkout/stash. Every command must be bounded `timeout -k 5 <secs> <cmd>`; exit 124 is a named failure to report, not a retry. Never print secret material (no tokens/cookies/session JSON values) — field names, class names and counts only.

GOAL: Establish exactly which verification-class names are enumerated in the CODE-SIDE vocabulary gate and its consumer-prose gate. Specifically:

1. Read src/prompt/registry.ts around lines 560-700 (it has a comment "The closed class vocabulary this reader can interpret."). Report: the exact exported const/list name(s), the exact list of class-name string literals it enumerates, and file:line for each literal. Say whether the list is derived from VERIFICATION_CLASSES in src/prompt/verification-class.ts or hand-typed, and quote the deciding line(s).

2. Read src/prompt/consumer-surface.ts (it has comments about a prose gate and "widening the wire vocabulary is a visible edit here and a failing" something). Report: what that gate checks, whether any class-name literals appear in it, file:line, and whether it enumerates classes or only concept words like Chrome/Xvfb/CDP/headless.

3. Grep the whole repo (src/ and test/, exclude node_modules) for the literals "UNATTRIBUTED-NO-ANSWER", "NON-ANSWER-READ", "ANSWER-UNREADABLE", "WALL-CHALLENGE", "COMPOSER-DRIFT", "CONTENDED-TIMEOUT", "UNMEASURED", "SIGN-OUT", "ANSWERS" and produce a per-literal file:line inventory (file + line + 60 chars of context) for every occurrence OUTSIDE capabilities/model-verification.json and outside .brain/. Do NOT read or modify test/model-verification-consistent.test.ts beyond a plain read-only grep of it if needed — you may READ it, never write it.

DELIVER (an answer, not a patch):
- The exact code-side class vocabulary list with file:line per literal, and whether it is derived or hand-typed.
- What consumer-surface.ts gates, and whether it enumerates classes.
- The per-literal file:line inventory.
- The exact commands you ran with their real output.
- What you could NOT determine, named plainly.
