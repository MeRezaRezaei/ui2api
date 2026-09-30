# Parked gates — written, not yet trustworthy

A gate nobody can trust blocks CI on noise and then gets deleted. So these are parked
rather than shipped red. They are real work, not trash, and they are listed here so a
later session picks them up instead of re-deriving them.

| file | state | why parked | what unblocks it |
| --- | --- | --- | --- |
| `doc-rot-truth.test.ts` | 6 pass / 4 fail | its own anti-vacuity (MUTATION) proofs misbehave — the checkers are not proven falsifiable, and a prior version produced false reds by matching prose where the property is structure | rewrite every checker to match invocations/structure, and land a mutation red for EACH checker before wiring |
| `prod-rollback-rebuild.test.ts` | 8 pass / 3 fail | the CODE it guards is correct and shipped (the restore rebuilds); the failures are the test's own mutation bookkeeping — mutations ARE caught, just by differently-named gates, and one mutation is a no-op that cannot prove anything | correct the expected-gate mapping per mutation, and replace the no-op mutation with a real one |

`prod-live-chat-surface.test.ts` was parked once and is now wired: 6/6, after the
GitLab outage that killed the agent writing it.

`abstraction-leak-truth.test.ts` was parked at "8 pass / 6 fail" and is now WIRED
as `test/probe-leak.test.ts`, 15/15. The parked score was not noise and the
leaks were real, so the work was done rather than the gate deleted: the vault-row
disclosure, the registry prose sink, and the /v1 error body all had to be closed
first. The one failure that was NOT a leak was a wrong oracle in the test itself
(`/v1/models` was compared against the addressable chat surface, which asserts the
opposite of the GOAL-159 withholding design) — see the report for which failure
was which, because "red gate" and "wrong gate" needed to be told apart before
either could be fixed.

## Second triage (ROUND N+105) — moved here from `test/` after measurement

| file | score | why parked |
| --- | --- | --- |
| `doc-rot-truth.test.ts` | 10 pass / 1 fail | ONE failure remains, and one is too many to wire. A doc-rot gate with a known false positive teaches its reader to skip it |
| `session-injection-fidelity.test.ts` | 7 pass / 2 fail | the CDP `addInitScript` question is the highest-value UNANSWERED question in this cycle; the partial result is worth keeping but is not a gate yet |

Wired at the same time (measured green, so they are real): `backpressure-auth-truth` 6/0,
`capability-output-truth` 10/0, `capability-untested-critical-path` 12/0,
`prod-bootstrap-single-source` 7/0, `prod-e2e-deploy-proof` 16/0,
`prod-live-chat-surface-probe` 2/0, `prod-rollback-rebuild` 25/0.
