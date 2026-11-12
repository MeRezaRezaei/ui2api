Repo /home/me/Documents/projects/ui2api.

You are a read-only CODE AUDIT subagent (L2 — do exactly this, read code + manifests only; do NOT run the test suite, do NOT launch a browser, do NOT edit, commit, or git add). You may write ONE report at scripts/audit/probe-d-vision-json-code.md (create dir if needed).

GOAL: establish, with file:line evidence, the truth about FOUR OpenAI features on this architecture. Every claim needs a file:line or a manifest line. Read code; do not guess.

A) VISION / image_url content parts.
   - `messagesToPrompt` is at src/prompt/openai.ts:559. Confirm exactly what it does with an `{"type":"image_url","image_url":{"url":"data:image/png;base64,..."}}` part (read lines 559-605).
   - Then determine: do any of the 33 packages under capabilities/ have a REAL file-upload or image-send UI that a driver could drive? Look at src/capabilities/*.ts for file_upload / image_gen / setInputFiles, and at each capabilities/<site>/manifest.json for declared capabilities matching `file_upload|image_gen|image|vision`. Produce a TABLE: site -> capability id -> runner file:line -> is it a real UI drive (setInputFiles on a hidden input / a real upload button) or a login-gated stub? Be honest: mark "no real UI" where there is none.
   - State clearly whether ANY image can reach a model through POST /v1/chat/completions today. Cite the code that drops it.

B) response_format / JSON mode.
   - grep the whole src/ tree for `response_format`, `json_object`, `json_schema`, `guided_json`. Report every hit with file:line, or state plainly there are none.
   - If absent: what is the honest prompt-level approximation available? (Look at src/prompt/soft-tools.ts, which already renders a tool schema into the prompt and parses JSON back out — report whether that machinery is reusable for response_format, with file:line.) Give the exact request shape a consumer could use today to get reliable JSON out, and be explicit that it is an APPROXIMATION, not the OpenAI feature.

C) EMBEDDINGS / AUDIO.
   - Confirm there is no /v1/embeddings, /v1/audio/*, or /v1/completions route. Cite src/prompt/openai.ts's routing (the function handleOpenAIRoutes, and its terminal 404 fallback around line 975) and http.ts's `/v1/` prefix dispatch. Also grep for "embedding" and "tts" and "speech" in src/ to prove no such capability exists anywhere.
   - Also check whether any site has a real TTS/voice UI that could ever back it: grep capabilities/ manifests and src/capabilities for tts|voice|speech|audio.

D) THE SILENT-IGNORE SURFACE, from code only.
   - For each of `stop`, `temperature`, `max_tokens`, `seed`, `top_p`, `n`, `frequency_penalty`, `presence_penalty`, `logprobs`, `user`, `service_tier`, `stream_options`: grep src/prompt/openai.ts and src/prompt/http.ts and src/prompt/driver.ts for the identifier. Report for each: READ (with file:line) or NOT READ ANYWHERE (silently ignored). This is the definitive code-side answer; another agent is measuring it live, so focus on the code truth.
   - Note the only body fields openai.ts actually reads: verify by listing every `body.<name>` occurrence in src/prompt/openai.ts with line numbers.

Return in your final message: four sections A/B/C/D, each a table or bullet list with file:line evidence, and a one-line verdict per section. Never assert a capability without a file:line. "Not present anywhere in src/" is a valid and expected answer.
