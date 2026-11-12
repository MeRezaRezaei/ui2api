READ-ONLY investigation in repo /home/me/Documents/projects/ui2api. Do NOT edit, do NOT commit, do NOT restart services, do NOT write to data/.

CONTEXT: `GET /v1/models` on 127.0.0.1:9797 advertises 22 models. Measured live list (id | status | provenance | loginRequired):
gemini|verified|builtin|true
chatgpt|builtin|builtin|true
claude|builtin|builtin|true
copilot|builtin|builtin|false
perplexity|builtin|builtin|false
huggingchat|builtin|builtin|false
kimi|verified|builtin|true
deepseek|verified|builtin|true
tencent-aistudio|verified|builtin|true
hunyuan|builtin|builtin|true
blackbox|unverified-candidate|packaged|true
codex|unverified-candidate|packaged|true
copilot-m365|unverified-candidate|packaged|true
duckduckgo|verified|packaged|false
grok|unverified-candidate|packaged|true
inner-ai|unverified-candidate|packaged|true
manus|unverified-candidate|packaged|true
notion|unverified-candidate|packaged|true
poe|unverified-candidate|packaged|true
t3chat|unverified-candidate|packaged|true
v0|unverified-candidate|packaged|true
venice|unverified-candidate|packaged|true

So 6 are status=verified, 6 are status=builtin (no verification claim), 10 are unverified-candidate.

YOUR QUESTIONS:
1. WHERE is this list built? Trace `defaultChatProfiles` in src/prompt/registry.ts and the /v1/models handler in src/prompt/http.ts. Exactly which filter admits a profile into the advertised list? Quote the code with file:line.
2. Where do the `status` and `verified` fields come from — is `status:"verified"` a HARD-CODED literal, a data field in capabilities/<id>/manifest.json or profile.json, or derived from a live probe? This is the crux: if a model can claim "verified" from a static file, the field is a CLAIM, not a measurement. Quote the source of truth for each of gemini/kimi/deepseek/tencent-aistudio/duckduckgo.
3. Does ANY code path ever DOWNGRADE a model that fails at request time (e.g. mark it unverified after an ok:false), or is the advertised list static until a human edits a file? Is there any self-healing?
4. What exactly does `/capabilities/<site>` (probed:true/false) do differently — is there a live probe seam that COULD be used to derive a live status? Quote it.
5. Report the shape of an OpenAI-compatible `GET /v1/models` response: is there any standard or non-standard field a consumer could read to tell verified from unverified (the list already carries `status` and `verified`)? Would an external agent actually see these fields, or does a typical OpenAI client strip them?

Deliver: file:line citations and quoted code for each answer, and a clear verdict on whether the advertised list is a PROMISE or a CATALOGUE, and whether `status` is measured or asserted.
