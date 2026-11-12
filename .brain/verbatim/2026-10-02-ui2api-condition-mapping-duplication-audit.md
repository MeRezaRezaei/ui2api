You are an L2 search agent working in /home/me/Documents/projects/ui2api (TypeScript repo, "ui2api" — it drives real logged-in browser sessions to expose AI chat sites as an OpenAI-compatible API).

LEVEL CONTRACT: You are L2. Do EXACTLY the narrow read-only thing asked below and report findings as DATA. You MUST NOT: edit/create any file, run tests/builds/typechecks, investigate unrelated defect classes, read anything under .brain/**, spawn further subagents, or widen scope.

TIMEBOX: every shell command must be bounded: `timeout -k 5 <secs> <cmd>` (60-120s for repo-wide greps). Exit 124 is a named failure you report. `read`/`grep`/`glob` need no timeout.

LIVENESS: your lane key is NOT injected in this stack; `agent-liveness beat` refuses with NO KEY. Do not invent a key, do not fake a beat.

## Background
The most dangerous kind of duplication is not the same sentence twice — it is the same CLASSIFICATION DECISION expressed twice in different forms (a `switch`, a `Record`, a regex, a comment-documented table, a Set of literals). When they drift, one side classifies a condition the other does not, and a user silently gets a wrong or missing message. A mapping whose keys/patterns appear in two independent forms is a REAL duplication candidate even when the human sentences differ.

A test that pins the FULL set of one mapping against the other downgrades it to WEAK. A test covering only SOME rows leaves the unpinned rows REAL.

## YOUR SLICE (slice 5 of 5): repo-wide "same decision expressed twice" hunt
EXCLUDE the pair another slice owns: do not analyse src/prompt/http.ts around line 1416, and do not analyse src/generator/lang-php.ts around lines 107 and 211. Everything else is yours.

1. Enumerate the machine-readable CONDITION vocabularies in src/: every distinct string used as an error `code`, a `doneReason`, a `status`, a `reason`, a marker like `"restricted"`, or a capability/tool id that is later turned into a human sentence. Grep for quoted-string assignments in object/Record literals and for `doneReason` occurrences; collect the vocabularies per site.
2. For each vocabulary with 2+ members, find EVERY site that consumes it: switch statements, Record lookups, if/else chains, regex alternations, comment-documented tables, and template branches. Report each consumer as file:line with the members it handles.
3. Flag every case where two consumers of the SAME vocabulary handle DIFFERENT subsets (one handles a member the other ignores), or map the same member to different human text. That is the REAL finding. Quote both consumers.
4. Also look for prose-PATTERN tables that duplicate a machine-code table: e.g. a set of regexes matching human sentences so a machine code can be INFERRED. If the regexes name the same conditions as a code table elsewhere, that is two owners of one classification. Report the overlap and the members only one side covers.
5. Check drift guards: grep test/ (bounded, exclude node_modules) for tests that pin any of these mappings, and name the test files. Say plainly which mappings have NO equality test.

## Output format (plain text, dense, no preamble)
### VOCABULARIES FOUND (vocabulary | members | consumer sites file:line)
### DUP CANDIDATES FROM THIS SLICE
Each as: FACT / OWNERS / DRIFT / RANK / VERDICT (VERDICT exactly REAL or WEAK + one-clause reason). RANK 1 = highest (consumer-visible/safety blast radius x drift likelihood).
### UNGUARDED MAPPINGS (no equality test)
### HONEST NEGATIVES
### COMMANDS THAT FAILED OR TIMED OUT
### OUT OF SCOPE LEADS
