# Cadence — AI Interview Preparation & 3D Proctored Mock Studio

[![Live on Netlify](https://img.shields.io/badge/Live%20Demo-Netlify-0F766E?style=flat-square)](https://cadence-interview-prep.netlify.app)
[![Next.js 16](https://img.shields.io/badge/Next.js-16.5-111827?style=flat-square)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.3-111827?style=flat-square)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

**Live Demo:** [cadence-interview-prep.netlify.app](https://cadence-interview-prep.netlify.app)

Cadence is an end-to-end interview preparation, coaching, and proctored mock-interview platform built with **Next.js 16 (App Router + Cache Components)**, **React 19**, **TypeScript**, **Tailwind CSS**, **Three.js**, and **MediaPipe Tasks Vision**.

---

## Key Capabilities

1. **Dashboard (`/`)** — Displays active target calibration, readiness score ring, recommended next task, role-filtered practice categories, and recent activity.
2. **Target Setup (`/setup`)** — Configure target role, seniority, industry, interview format, daily study budget, and exact interview date or sprint preset.
3. **Structured Preparation Plan (`/plan`)** — Phased daily study roadmap with completion states, status filters, linked practice prompts, and custom study tasks.
4. **Role-Specific Practice Studio (`/practice` & `/practice/[id]`)**
   - Dynamically filters categories (`Recruiter Screen`, `Behavioral`, `Technical`, `Case`, `Situational`, `Leadership`) to match the selected role and format.
   - Distraction-free one-question workspace with optional timer, autosaved written drafts, self-rated confidence (`1–5`), and local browser-only audio self-review (`MediaRecorder` / audio upload).
5. **3D Proctored Mock Interview (`/mock`)**
   - **3D Cartoon Interviewer (`Three.js`)**: Stylized WebGL character with blinking, lip-sync, and continuous face/eye tracking (`left`, `right`, `up`, `down`) following the candidate.
   - **Real-Time Gaze & Device Proctoring (`@mediapipe/tasks-vision`)**: Self-hosted `FaceLandmarker` and `ObjectDetector` track gaze off-screen (**3 warnings → 4th fails**), detect unauthorized devices (`cell phone`, `laptop`, `book`, etc.) or multiple people, and enforce strict tab-focus / fullscreen / clipboard proctoring.
   - **Professional Multi-Round Panel**: Role & level selection right inside `/mock` with 4 realistic rounds (Calibration, Core Craft, Behavioral, Bar-Raiser) plus live WPM, filler-word, and STAR signal telemetry.
6. **Transparent Feedback Engine (`/api/feedback` & `/api/mock-interview`)**
   - Runs a deterministic **Local Rubric Engine** & **Offline Adaptive Simulation** out of the box with honest labeling.
   - Optionally upgrades to live **OpenAI** or **Google Gemini** evaluation on the server when `OPENAI_API_KEY` or `GEMINI_API_KEY` is configured.
7. **Question Bank (`/questions`), Saved Queue (`/saved`), Progress (`/progress`) & Settings (`/settings`)**
   - Multi-facet search and filtering, personal bookmark study notes, readiness & confidence trend charts, mock integrity logs, JSON backup export/import, and reduced-motion accessibility controls.

---

## Project Structure

```text
src/
├── app/
│   ├── api/                 # Server route handlers (coaching-status, feedback, mock-interview)
│   ├── mock/                # 3D Proctored Mock Interview route
│   ├── plan/                # Tailored daily preparation plan
│   ├── practice/            # Role-filtered practice hub & [id] studio
│   ├── progress/            # Readiness analytics, trends & mock history
│   ├── questions/           # Searchable & filterable question bank
│   ├── saved/               # Bookmarks & study notes
│   ├── settings/            # Guest persistence scope, JSON export/import & reset
│   └── setup/               # Role, seniority, format & timeline calibration
├── components/              # AppShell, InterviewStage3D, MockInterviewStudio, FeedbackView, AudioSelfReview
├── context/                 # CoachContext (localStorage store via useSyncExternalStore)
├── data/                    # Declarative taxonomy, curated questions/rubrics, and mock interview rounds
├── lib/                     # Rubric engine, plan generator, analytics, storage & MediaPipe proctor
└── types/                   # Shared TypeScript interfaces
public/
└── mediapipe/               # Self-hosted MediaPipe WASM & vision models
```

---

## Local Development

```bash
npm install
npm run dev
```

Open **http://localhost:3000** (use `localhost` or `HTTPS` so browser camera/microphone APIs are enabled).

### Optional Server AI Configuration

Copy `.env.example` to `.env.local` and set one provider key if you want live LLM coaching instead of the built-in Local Rubric Engine:

```bash
cp .env.example .env.local
```

Supported variables (server-only, never exposed to the browser):
- `OPENAI_API_KEY`
- `GEMINI_API_KEY`

---

## Verification & CI

GitHub Actions (`.github/workflows/ci.yml`) runs on pushes and pull requests to `main`:

```bash
npm run typecheck
npm run lint
npm run build
```

---

## Deployment (Netlify)

Configured via [`netlify.toml`](netlify.toml) (`NODE_VERSION = "22"`, `command = "npm run build"`, `publish = ".next"`) using the Netlify Next.js Runtime.

---

## Author

Developed by **Rakshak MK** · Contact: `9481775083`  
Licensed under the [MIT License](LICENSE).
