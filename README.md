# GradPath AI

GradPath AI is a responsive university-project prototype that turns a synthetic CV profile into a career-family view, illustrative skill gaps, and a learning roadmap.

Developed by Lencwe Segomotso · 222766745

## Run locally

```bash
npm install
npm run dev
```

The project is built with React, TypeScript, Vite, Tailwind CSS, React Router and Lucide icons. The demonstration uses frontend-only demo sign-in and needs no backend service.

## Demo mode

The app opens to a landing page. Choose **Sign in** to reach the login page, then use one of the demo accounts shown in the **Demo credentials** panel:

| Role | Email | Password |
| --- | --- | --- |
| Student | student@gradpath.ai | Student123! |
| Mentor | mentor@gradpath.ai | Mentor123! |
| Administrator | admin@gradpath.ai | Admin123! |

Each role is redirected to its own dashboard and protected routes redirect signed-out visitors to the login page. New students can register from the login page, and the forgot-password page simulates a reset email. Sign out is available at the bottom of the navigation.

Authentication is frontend-only. Demo accounts and registered students are stored in the browser, and sessions are kept in localStorage (Remember me) or sessionStorage. This is for demonstration only and is not production-secure: passwords are not hashed, nothing is sent to a server, and any user with access to the browser can read this data.

The student presentation path is:

1. Open CV Analysis and choose the software-development sample.
2. Run the clearly labelled sample analysis.
3. Review the seven-family prediction and choose a target career.
4. Open the roadmap and cycle a task from Not started to In progress to Completed.
5. Save and reopen the assessment in Assessment History.
6. Switch to Mentor, open Student Review, and save feedback for Lencwe.
7. Switch back to Student and open Mentor Feedback.
8. Switch to Administrator, filter users, and confirm an activate/suspend action.

Demo state is synthetic and deterministic. Roadmap changes, assessment snapshots, mentor feedback, administrator statuses and activity entries are persisted in localStorage under the demo workspace only. Passwords, tokens, uploaded file contents and real personal information are never stored. Reset demo data is available at the bottom of the navigation.

The PDF/DOCX picker performs convenience checks only. It does not extract document text. The prototype tells the presenter to paste text or restore a sample before analysis. Editing a sample disables the predefined demo result instead of pretending the changed text was analysed.

## Live integration boundary

The browser is prepared to call the existing Spring Boot API through `VITE_API_BASE_URL`. It never calls the internal FastAPI service directly and never silently falls back to demo data after a live failure.

Known request:

```http
POST {VITE_API_BASE_URL}/api/v1/career-family/predict
Authorization: Bearer <access token>
Content-Type: application/json

{ "text": "CV text here" }
```

The response adapter expects the known top-level fields `familyCode`, `familyName`, `confidence`, and `probabilities`. The nested shape of `probabilities` is intentionally kept as `unknown` until it is confirmed from an actual Spring Boot response or OpenAPI document. The live implementation maps 400, 401, 403, 429, 502, 503, timeout and network failures to safe user-facing messages. It is an integration boundary only; live authentication and a live screen are not connected in this prototype.

The following contracts are still needed before enabling live flows:

- Authentication request/response and token refresh contract.
- Exact nested `probabilities` response shape and validation rules.
- Whether live skill-gap and readiness services exist, with their response contracts.
- Document upload/extraction contract, if CV files will be supported.
- Authorisation rules for student, mentor and administrator operations.

Frontend route protection is a presentation aid only. Real authorisation must be enforced by Spring Boot and the backend must validate all input, files, ownership and permissions.

## Feature status

| Feature | Status |
| --- | --- |
| Landing and responsive application shell | Working demo |
| Student dashboard and shared synthetic state | Working demo |
| CV text samples, file checks and honest extraction state | Working demo; extraction not connected |
| Career-family sample prediction and seven scores | Working demo; deterministic sample data |
| Target career skill gaps and transparent scoring | Working demo; illustrative reference |
| Roadmap filtering, task updates and persistence | Working demo; localStorage |
| Immutable assessment history snapshots | Working demo; localStorage |
| Mentor review and shared feedback | Working demo; localStorage |
| Administrator filtering, status actions and activity log | Working demo; localStorage |
| Live career-family prediction | Prepared boundary; not connected in UI |
| Frontend demo login, registration, forgot password and role routing | Working demo; localStorage, not production-secure |
| Live authentication | Not connected |
| Live skill-gap/readiness results | Not connected |
| PDF/DOCX extraction | Not connected |
| Email delivery, database persistence and external messaging | Not connected |

The seven-family skill reference is explicitly prototype-only and is not claimed to be O*NET data. Readiness is calculated as `70% compatibility + 30% roadmap completion` and is not a validated employability assessment.

## Checks

Available project checks are `npm run typecheck`, `npm run lint`, and `npm run build`. The core calculations are kept as small deterministic functions in the frontend so they can be extracted into unit tests when a test runner is added to the project. No backend, external email, or end-to-end ML validation is claimed here.
