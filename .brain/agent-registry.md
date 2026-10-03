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
