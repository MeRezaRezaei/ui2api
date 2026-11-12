Repo: /home/me/Documents/projects/ui2api. SPEED IS THE PRIORITY. The operator is out of time. NESTING: spawn subagents freely (depth <= 5). Do NOT commit, do NOT run `git add`, do not run `deploy.sh`, do not write to `data/`.

## FILE OWNERSHIP
You own `src/prompt/openai.ts` ONLY.

## BUILD THIS — usage accounting and finish_reason, the two defects that make this surface hostile to real clients
The full-feature audit measured both. Fix them, do not map them.

### 1. `usage` is absent → real clients CRASH or MIS-BILL
`response.usage` is `None`, not `0`. openai-python accounting, LangChain cost middleware and every budget tracker treat that as broken. `stream_options:{include_usage:true}` is silently ignored.
- Emit a real `usage` object on BOTH the streaming and non-streaming paths.
- The honest accounting is over OUR text, not the site's backend tokenization — **say so in a comment and do not pretend it is the site's number.** A rough estimate that is labelled is usable; a missing field is a crash.
- If `stream_options.include_usage` is true, emit a final usage-bearing chunk before `data: [DONE]` (this is the OpenAI convention). If not requested, still include usage on the non-streaming path.

### 2. `finish_reason` is `"stop"` on a soft tool call, and `content` keeps the preamble
A client keying on `finish_reason` reads a tool call as a COMPLETED ANSWER and never inspects `tool_calls`. That is the difference between working tool calling and silently ignored tool calling.
- On a tool call: `finish_reason` MUST be `"tool_calls"`, and `content` MUST be `null` — never the scraped preamble. A consumer that renders `content` must not display our instruction scaffolding as if the model said it.

### 3. Also fix, if the code supports it cheaply
- `GET /v1/models/<id>` — many client libraries call it. If it 404s today, add it.
- Check whether `stop`, `temperature`, `max_tokens`, `seed`, `top_p` are read or SILENTLY IGNORED. **A silently ignored parameter is worse than a rejected one**: a consumer tunes it and believes it worked. For each, either honour it where honest, or document it as ignored in the comment. Never silently drop one.

## RULES
- Never fabricate a token count as the site's own. Label the estimate.
- `npx tsc --noEmit` must be clean. Do not run the full suite.
- Keep the existing tests passing: `test/v1-surface-agreement.test.ts`, `test/native-tool-call-wire.test.ts`, `test/model-capability-truth.test.ts`.

## VERIFY
- `npx tsc --noEmit` clean, and those three test files green (report counts).
- Say exactly which parameters you made honest and which you left documented-as-ignored.

## REPORT BACK — SHORT
- What you changed, in 5 bullets max.
- Real test counts.
- Anything you found that contradicts this brief.
