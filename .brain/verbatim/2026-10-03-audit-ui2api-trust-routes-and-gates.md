You are a bounded L2 research child. Read-only. You MUST NOT write or edit any file. Work dir: /home/me/Documents/projects/ui2api. Every command you run MUST be prefixed with `timeout -k 5 N` sized to the command (use 30 for greps/reads, 60 for doc reads). No open-ended waits.

CONTEXT: I am writing a skill at skills/ui2api-operate/SKILL.md teaching an AI agent to RUN ui2api. I need the trust posture, the readiness-checker rule, and the challenge-bypass tier stated accurately.

TASK — report each precisely with a `path/file.ts` cite and verbatim quotes where the exact string matters:

1. `src/prompt/http.ts`: the BEARER-TOKEN GATE. Find where `UI2API_PROMPTD_TOKEN` is read and quote the exact rejection response (status code + body/header form). Then find the PROFILE ALLOWLIST: how startup takes a set of profiles, what happens on an unknown site id (exact status code + exact error string), and the `idFrom` / `profilesById` mechanism. Also confirm: what is the DEFAULT BIND address and the exact literal.

2. `src/prompt/http.ts`: list EVERY route path literal registered in the file (grep for `pathname ===` / `case "` / route matching), with the method and whether each is GET or POST. I need this exact set so I only cite real routes. Also note which routes require the bearer gate and which do not.

3. `src/runtime/requirements.ts`: the readiness checker. Report: the exported entry function + signature, the verdict vocabulary (the EXACT strings: what values `verdict`/`status` can take — I believe there are ready/working/on-hold/not-ready, confirm exact spelling), and the code that proves the two load-bearing rules: (a) every check runs for real / a check that cannot run reports not-ready or on-hold with a NAMED reason rather than guessing, and (b) the checker NEVER launches a browser. Quote the comments/code for both.

4. `docs/WIGOLO_BYPASS.md`: the NON-NEGOTIABLES. Quote verbatim: (a) the loopback-only rule and the env knob that relaxes it, (b) the rule that the bearer token never leaves loopback without the SECOND opt-in and the name of that second knob, (c) the rule that a cross-origin daemon answer is REFUSED. Also report what the wigolo tier IS in one sentence and what the failure symptom is that should make an agent reach for it (the honest symptom strings).

5. `src/runtime/wigolo.ts`: confirm which `WIGOLO_*` / `UI2API_WIGOLO_*` env knobs exist as literals (grep + line numbers). Do NOT report any knob I might get wrong — list only literals you actually saw in the file.

6. Trust posture knobs: confirm these literals exist in `src/**` or `scripts/**` and give one file:line each — `UI2API_ATTACH_PORT`, `UI2API_USER_DATA_DIR`, `UI2API_SINGLE_PROCESS`, `UI2API_CHROME_NO_SANDBOX`, `UI2API_WIGOLO_ALLOW_REMOTE`, `UI2API_WIGOLO_ALLOW_REMOTE_TOKEN`, `UI2API_HUB_BIND`. Report any that DO NOT exist.

7. `src/runtime/session-store.ts`: the WRITE TRUTH GATE. Quote the exact refusal verdict string for a snapshot with zero cookies AND zero localStorage, and the exact slug-collision refusal string. Also report the exported function names (`snapshotHasAuth`, `slugCollision`, etc. — confirm which actually exist).

8. `.gitlab-ci.yml`: the deploy job. Report `deploy.when`, `allow_failure`, the environment name, and confirm whether it is manual. Quote the job block.

RETURN FORMAT: compact bulleted report, facts + citations + quoted strings only. No preamble, no advice. If something is unknowable, say `UNKNOWN` explicitly. Under 140 lines.
