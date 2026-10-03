# Agent registry (crash-resume ledger)

| agent | level | rung | parent | artifact | start |
|---|---|---|---|---|---|
| L1-latency-launch | L1 | latency | root-orchestrator | measure+verdict for browser.ts/session-store.ts | 2026-10-03T05:55:38+02:00 |
| L2-A-measure | L2 | measure | L1-latency-launch | /tmp scratch latency numbers | 2026-10-03T05:57:11+02:00 |
| L2-B-reuse-audit | L2 | analysis | L1-latency-launch | /tmp scratch reuse+freshness audit | 2026-10-03T05:57:11+02:00 |
| L2 | readpath-callers | rung=read-only audit slice C | parent=L0-orchestrator | artifact=none (read-only) | parent task=awaitAnswer read-path safety+latency audit | started=2026-10-03T06:08:05+02:00 |
| L2 | readpath-test-gates | rung=read-only audit slice B | parent=L0-orchestrator | artifact=none (read-only) | parent task=awaitAnswer read-path safety+latency audit | started=2026-10-03T06:08:15+02:00 |
| L2 | domprim-internals | rung=read-only audit slice A | parent=L0-orchestrator | artifact=none (read-only) | parent task=awaitAnswer read-path safety+latency audit | started=2026-10-03T06:08:22+02:00 |
| L1-wigolo-redaction | L1 | redaction | root-orchestrator | src/prompt/error-redaction.ts + test/error-redaction.test.ts (WIGOLO_* family row) | 2026-10-03T06:12:00+02:00 |
2026-10-03T15:29:47Z | agent=ui2api-entrypoint-l1 | level=L1 | rung=PLAN/EXECUTE | parent=L0-orchestrator | artifact=skills/ui2api/SKILL.md | started=2026-10-03T15:29:47Z | first_action=registration
- [2026-10-03T15:30:33Z] agent=ui2api-chat-skill-writer level=L1 rung=PLAN+EXECUTE parent=L0-orchestrator artifact=skills/ui2api-chat/SKILL.md started=2026-10-03T15:30:33Z first_action=registry-append
ui2api-capabilities-skill | agent=child-capabilities-skill | LEVEL=L1 | rung=EXECUTE | parent=L0-orchestrator | artifact=skills/ui2api-capabilities/SKILL.md | started=2026-10-03T17:31:08+02:00 | first-action=2026-10-03T17:31:08+02:00
ui2api-operate-skill | agent=child-operate-skill | LEVEL=L1 | rung=PLAN/EXECUTE | parent=L0-orchestrator | artifact=skills/ui2api-operate/SKILL.md | started=2026-10-03T17:31:56+02:00 | first-action=2026-10-03T17:31:56+02:00
ui2api-skills-truth-gate | agent=child-skills-truth-gate | LEVEL=L1 | rung=PLAN/EXECUTE | parent=L0-orchestrator | artifact=test/skills-truth.test.ts | started=2026-10-03T17:32:32+02:00 | first-action=2026-10-03T17:32:32+02:00
- [2026-10-03T15:44:59Z] agent=ui2api-chat-skill-writer level=L1 rung=EXECUTE/DONE artifact=skills/ui2api-chat/SKILL.md status=COMPLETE lines=131 verified=frontmatter+sites+routes+knobs+jsonfields+check:verbatim(P1..P4)+no-counts
- [2026-10-03T15:54:16Z] agent=skills-truth-independent-verifier level=L2 rung=VERIFY parent=L0-orchestrator artifact=test/skills-truth.test.ts + skills/*/SKILL.md (OBJECT OF VERIFICATION, not built by me) started=2026-10-03T15:54:16Z first_action=registry-append
- [2026-10-03T16:12:45Z] agent=install-skills-link-help-fixer level=L2 rung=EXECUTE parent=L0-orchestrator artifact=scripts/install-skills.sh started=2026-10-03T16:12:45Z first_action=registry-append
ui2api-hostpath-1791043979 | agent=L2-fix-skills-uml-host-path | LEVEL=L2 | rung=EXECUTE | parent=L0 | artifact=skills/ui2api/SKILL.md | start=2026-10-03T18:12:59+02:00 | first_action=2026-10-03T18:12:59+02:00
L2 agent ui2api-operate-xvfb-claim-fix | LEVEL L2 | rung EXECUTE | parent L0 | artifact skills/ui2api-operate/SKILL.md | start 2026-10-03T18:13:21+02:00 | first-action 2026-10-03T18:13:21+02:00
- [2026-10-03T16:13:49Z] agent=skills-truth-four-gap-fixer level=L2 rung=EXECUTE parent=L0-orchestrator artifact=test/skills-truth.test.ts started=2026-10-03T16:13:49Z first_action=registry-append
- 2026-10-03T16:14:09Z | agent=ui2api-skills-cite-fix | LEVEL=L2 | rung=EXECUTE | parent=L0 | artifact=skills/ui2api-chat/SKILL.md + skills/ui2api-capabilities/SKILL.md | scope=fix 2 off-by-one citations + report stale http.ts comment (no src edits) | start=16:14:09Z | first_action=registry append
2026-10-03T18:16:26+02:00 | agent=xvfb-row-l2 | LEVEL=L2 | rung=EXECUTE | parent=L0 | artifact=AGENTS.md (UI2API_XVFB_DISPLAY row) | start=2026-10-03T18:16:17+02:00 | first_action=2026-10-03T18:16:17+02:00 (registry append)
- 2026-10-03T16:16:51+00:00 | agent=http-wire-comments-l2 | LEVEL=L2 | rung=EXECUTE | parent=L0 | artifact=src/prompt/http.ts (2 stale account-shape comments) | start=2026-10-03T18:16:46+02:00 | first_action=2026-10-03T18:16:46+02:00 (registry append)
- 2026-10-03T18:17:38+02:00 | agent=skills-truth-gaps-l2-redispatch | LEVEL=L2 | rung=EXECUTE | parent=L0 | artifact=test/skills-truth.test.ts (GAPS 1-5: comment-only knob, manifest-less site id, count regex phrasings, CRLF reason, path-as-route false positive) | start=2026-10-03T18:17:38+02:00 | first_action=2026-10-03T18:17:38+02:00 (registry append) | NOTE=RE-DISPATCH of agent=skills-truth-four-gap-fixer which terminated after ~195s having changed nothing (git diff empty, gate still 13/13) — its work is NOT trusted; the 4 gap reproductions are a hypothesis only, to be re-verified cheaply.
