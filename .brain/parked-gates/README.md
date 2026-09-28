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
