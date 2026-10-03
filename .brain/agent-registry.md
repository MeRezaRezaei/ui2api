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
