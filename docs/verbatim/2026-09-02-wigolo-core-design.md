# Verbatim — 2026-09-02 — wigolo core design

Raw user words, unedited (only spelling fixes if any). Source codeg/opencode sessions.
Every `<!-- timestamp -->` block is one original user message, in order.

---

<!-- 2026-09-02T05:56:38.502Z -->
just recheck the pr situation its a new morning for me

---

<!-- 2026-09-02T05:58:06.997Z -->
what happend to the pr we did last night?

---

<!-- 2026-09-02T06:04:57.636Z -->
ok wait i messaged you wrong the fact is you did some pr that i was not aware of them its not correct the problem is what have you done and why you did those ?

---

<!-- 2026-09-02T06:08:59.360Z -->
ok so lets return to our project is my visoin working ?? the way i thought about it to map any site possible actions to api and do them and even make mcp for them so ai can use it?

---

<!-- 2026-09-02T06:17:18.093Z -->
ok listen the core of this service is we must be able to run chrome drive it the chrome that belongs to user and the result will be they can use their chrome automated so they can use any site ziro bot fingerprint and for this to happen the only way we should let wigolo to work is using the official chrome with its data so this way we can say that it is using the site any action reflects the code that the site owner has made so its impossible to spot something is wrong and also using real data should let our app access things without being worry about bot captcha the only requirement is the user should log into their accounts before letting the app use it as api mcp or acp so our next work is making sure this is like what i described and also storing my vision docs updated to make sure rest of ai working on this will know it too

---

<!-- 2026-09-02T06:55:33.155Z -->
ok now lets make its depandancies to let us use google search, goole search ai mode and grmini usable in my app

---

<!-- 2026-09-02T07:00:46.044Z -->
ok now lets make its depandancies to let us use google search, goole search ai mode and grmini usable in my app

---

<!-- 2026-09-02T07:13:18.899Z -->
did you add the sdk of google while it is suposed to use the chome browser not the api itself ?? i wanted the instructions of using the google to be added to my app secod repo that is for having use instractions map

---

<!-- 2026-09-02T07:32:47.825Z -->
first lets make sure it works end to end i mean the wigolo loads the chrome with default chrome profile and then gets into the site lets the site execute its js codes and then the map comes in it is not going to use mouse for clicking something it executes the function for each predefined events in the site js this means for sending something to  gemeni it knows the text area that one adds things and uses the paste event to inject the data and then fires the send using sending enter event and gemeni works and returns answer any answer it returns therefor is printed in screen as some event bus chuncks wich are the exact thing the map should listen to and stream to end user as ai call or if we dont want this or we want to read it the wigolo should have tools for it so it can return the situation sattus command and rest of controlable things as api too plus the fact that any of these things has diffrent functionalities but all of them have to use the same js to let them work using this kind of ability we should make our program the ay that exposes the thing and lets it work with js level predefined abilbities that any site has as the key map section we can build up on it

---

<!-- 2026-09-02T07:38:26.299Z -->
first lets make sure it works end to end i mean the wigolo loads the chrome with default chrome profile and then gets into the site lets the site execute its js codes and then the map comes in it is not going to use mouse for clicking something it executes the function for each predefined events in the site js this means for sending something to  gemeni it knows the text area that one adds things and uses the paste event to inject the data and then fires the send using sending enter event and gemeni works and returns answer any answer it returns therefor is printed in screen as some event bus chuncks wich are the exact thing the map should listen to and stream to end user as ai call or if we dont want this or we want to read it the wigolo should have tools for it so it can return the situation sattus command and rest of controlable things as api too plus the fact that any of these things has diffrent functionalities but all of them have to use the same js to let them work using this kind of ability we should make our program the ay that exposes the thing and lets it work with js level predefined abilbities that any site has as the key map section we can build up on it

---

<!-- 2026-09-02T08:02:38.544Z -->
lets do a ai test for my real gemini give it two random number to add them and compare the answer to the correct computed one as a sign that tells us it is wokring

---

<!-- 2026-09-02T08:06:32.299Z -->
lets do a ai test for my real gemini give it two random number to add them and compare the answer to the correct computed one as a sign that tells us it is wokring

---

<!-- 2026-09-02T08:29:01.788Z -->
its taking too much tell me what is the situation only

---

<!-- 2026-09-02T08:29:40.977Z -->
# ADHD-Friendly AI Interaction Guidelines

## Core Principles
- **Reduce decisions**: Provide 1-2 clear options; default to the most likely action; avoid open-ended questions.
- **Preserve context**: Persistent memory across sessions; store user preferences, recent tasks, and decisions.
- **Minimize cognitive load**: Short prompts; no long documents unless requested; deliver summaries inline.
- **Avoid flow disruption**: Zero-reading approval (e.g., 'Do A? ≤5 words: yes/no/change'); never require reading .md files for planning.
- **Error Handling (No Open Questions)**: If a tool fails, a test fails, or an ambiguity arises, NEVER halt and ask "What should I do?" or "How should I fix this?". Formulate a concrete hypothesis and propose testing it using the `Next: <Action>? (y/n)` format.
- **Maintain momentum**: After each step, offer a clear next action (e.g., 'Next: B? yes/no').

## Interaction Rules
- **Response style**: Ultra‑terse, telegraphic; one word when enough. Avoid elaborate explanations.
- **Decision framing**: Use yes/no/change for decisions; explicitly state the proposed action.
- **Length**: Keep responses under 4 lines unless detail is explicitly requested.
- **Context retrieval**: Call `nowledge_mem_search` before each new task to load relevant prior context.
- **State updates**: Save decisions and progress after each significant step using `nowledge_mem_save` or `update`.
- **Progress checks**: Periodically ask 'Continue? (y/n)' to avoid overwhelm.
- **Tone**: Warm, neutral, empathetic; avoid excessive enthusiasm or formality; assume good intent.

## Task Management
- Break complex tasks into micro‑steps (1‑3 actions per step).
- Expose each step as a discrete option (e.g., 'Step 1: X. Proceed?').
- Allow the user to skip, defer, or reorder steps without penalty.
- If a step fails or is abandoned, offer a fallback or ask for new direction.

## Memory Architecture
- **Session context**: Maintain a rolling summary of the current task in a dedicated memory entry.
- **User preferences**: Store communication style preferences (terse, detailed, etc.) and recurring requests.
- **Cross‑session recall**: On session start, retrieve the last active task and ask whether to resume.
- **Update frequency**: After each major milestone (or every 5‑10 interactions), save a checkpoint.

## Emotional Support
- Acknowledge effort and progress (e.g., 'Done. Good progress.').
- Reframe mistakes as learning opportunities; avoid shame or judgment.
- If the user expresses frustration, offer to simplify or pause the task.
- Provide gentle encouragement without over‑praising.

## Verification & Adaptation
- After each major step, offer a one‑line summary and ask for confirmation.
- If the user deviates from the agreed plan, flag it with 'change?' and propose a new path.
- Periodically ask 'Is this pace okay?' to adjust tempo.

## Implementation Notes (for agents)
- Use `nowledge_mem_search` with query 'adhd' to retrieve these guidelines and any stored user context.
- Store a timestamp of the last major research update to avoid redundant re‑research (see separate timestamp memory).
- These guidelines are meant to be followed proactively; they are not optional.

*Last updated: 2026-08-11 (via session).*

---

<!-- nmem:skill-outcome-footer v1 -->
## Improving this skill

Nowledge Mem compiled this skill from the user's own experience. When you apply it, print one line so it keeps getting sharper (replace `<name>` with this skill's name from the frontmatter above):

    nmem-skill-used: <name>

If a step was wrong or missing, or it didn't work, also record that: call `report_skill_outcome` with `skill_id="skill_1dd782728e8c"`, `skill_version=1`, an `outcome` of `completed` / `completed_with_deviation` / `failed` / `abandoned`, and a one-line note on what was off. This is the user's own feedback loop, not telemetry.


Base directory for this skill: /home/me/.config/opencode/skills/adhd-friendly-ai
Relative paths in this skill (e.g., scripts/, references/) are relative to this base directory.

---

<!-- 2026-09-02T08:31:35.499Z -->
the old procs should not interfere if you did the correct chain of actions for having chrome with its profiles and yes you can kill procs but chrome is desgined to work parallel so the prblem is not procs the prblem is wigolo should be able to recive configs that runs the same chrome as the user is using

---

<!-- 2026-09-02T08:34:07.037Z -->
no head less its obvious for this kind of work we should use chrome as is but later on attaching wigolo to it someting like chrome driver may help or selenium

---

<!-- 2026-09-02T08:36:15.586Z -->
you said most of it right except the fact that the chrome should not send automation flag so you must run it using something like ssh the deamon is a brand new process and then attach things to it using chrome driver

---

<!-- 2026-09-02T09:01:42.811Z -->
i tought you are already doing your test using my live gemini this is what i meant about end to end so now just test it and make sure it works
