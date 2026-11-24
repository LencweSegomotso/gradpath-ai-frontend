# Project memory

## Product intent & audience

- GradPath AI: career development platform for students, with mentor and administrator portals.
- Core student modules: Dashboard, CV Analysis, Career Discovery, Career Assessment, Skills Gap Analysis, Learning Roadmap, My Progress, Analysis History, Notifications, My Profile, Settings.
- AI Career Assistant helps with career guidance, CV improvement, skills gaps, roadmaps, interview prep, programming explanations, and portfolio recommendations — personalized to the signed-in student's data.

## Brand personality & voice

- Professional, polished, "finished platform" feel — not experimental.
- Honest labeling: assistant is knowledge-based unless a real AI provider is connected; never fakes live AI, jobs, salaries, or statistics.
- Clean and concise; avoids excessive gradients, animations, or oversized components.

## Visual design & UX direction

- Brand palette: primary purple `#6D35D8`, midnight navy `#17172D`, background `#F7F5FC`, white cards/surfaces.
- Clean typography, consistent spacing, rounded corners.
- AI assistant is a floating round purple launcher, bottom-right of student portal, visible across all student pages; tooltip "Ask GradPath AI"; hover lift effect; responsive across desktop/tablet/mobile; never shown on mentor/admin portals.
- Chat window: header with GradPath AI badge + name + availability indicator + new/delete conversation + close; user messages right-aligned purple bubbles, assistant left-aligned with avatars and timestamps; typing indicator; auto-scroll; Enter to send, Shift+Enter newline; copy button on answers; clean empty state with suggested questions.
- "Ask the assistant" buttons on module pages open the floating chat with a pre-filled question.
- Removed: full-page AI Career Assistant route and its sidebar nav item; old disclaimer text and "Back to dashboard" link; unnecessary footer text exposing implementation limitations.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript + Tailwind CSS + Lucide React; `@/` alias maps to `src/`.
- Do not install additional UI/icon packages unless absolutely necessary.
- Reuse existing components/services; make targeted changes; preserve working functionality.
- Preserve all student accounts, login credentials, OTP auth flow; do not modify mentor/admin features.
- AI service layer is provider-independent: no live AI provider currently configured; answers come from curated knowledge service personalized with actual student data (qualification, career interests, CV analysis, career matches, skills gaps, roadmap tasks).
- To connect a real AI model later, point an assistant endpoint setting at a server-side endpoint — provider keys/secrets stay server-side, never in frontend. Frontend falls back gracefully on errors.
- Conversations persist per authenticated student account; survive close/reopen/refresh; support new/delete; use existing persistence approach (no new databases).
- Never hardcode another student's profile; never invent CV info, assessment results, career matches, or progress.
- No hardcoded/scripted answers presented as genuine AI; no fake typing indicators indefinitely.

## Open questions & assumptions

- Assumption: existing persistence is sufficient for per-student conversation history (localStorage or existing backend).
- Assumption: availability indicator can honestly reflect "knowledge-based assistant" until a provider endpoint is set.
- Open: which real AI provider will eventually be connected and where the server-side endpoint will live.
- Open: browser-based visual QA of launcher/chat on desktop and mobile still recommended (not automated here).