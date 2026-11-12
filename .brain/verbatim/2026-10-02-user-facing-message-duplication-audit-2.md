Read-only SEARCH in /home/me/Documents/projects/ui2api. Report only; edit nothing.

Find facts asserted in 2+ places that could drift. Your slice: USER-FACING MESSAGE duplication in src/.

Owner functions (read each, note the exact sentence it emits):
- src/prompt/consumer-surface.ts:632 consumerAccountRefusal
- src/prompt/consumer-surface.ts:681 consumerPoolRefusal
- src/prompt/http.ts:772 poolRefusal
- src/prompt/verification-class.ts:214 noAnswerRefusalIn
- src/registry/package.ts:110 packageCommandRefusal
- src/runtime/session-store.ts:729 unusableAccountMessage
- src/runtime/file-attach.ts:115 attachRefusal

Method: grep each sentence's distinctive literal substring repo-wide (--include=*.ts --include=*.md, exclude node_modules/dist/.brain). A hit outside the owner is a second owner. Then reverse it: find inline user-facing sentences (template literals a consumer sees) that duplicate a factory's output.

Report per candidate: FACT (quoted), OWNERS (file:line, 2+), DRIFT (one concrete edit to one owner that leaves the other wrong — name the wrong output), RANK, VERDICT REAL/WEAK.
Skip candidates a test covers by IMPORTING the owner (coupled). A test hard-coding the literal IS a candidate.
If a class is clean, say so. No padding. Every command `timeout -k 5 30 <cmd>`. Do not read .brain/**.
