# TriageQ — Fair Single-Doctor Clinic Queue

**TriageQ** is a hackathon decision-support application built by **Team Ninja Hattori** (`1_Team_Ninja_Hattori`) for **HackManthan 2026**. It helps a single-doctor clinic with a full waiting room decide who should be seen next, display live waiting times for every patient, and ensure mild cases are never left waiting forever.

> **Clinical Disclaimer:** TriageQ is a demonstration decision-support tool, not a replacement for professional medical assessment. Clinical urgency must always be confirmed by qualified medical staff.

---

## 1. Problem Statement

A clinic has **one doctor** and a **waiting room that stays full**. Patients walk in with problems ranging from a **mild cold** to **sudden chest pain**:

- **Pure First-Come, First-Served (FIFO)** delays life-threatening emergencies behind minor checkups.
- **Pure Severity-Only** starves mild and semi-urgent patients indefinitely whenever new urgent cases arrive.

TriageQ solves both by combining **clinical urgency levels** with **live waiting-time escalation**.

---

## 2. How the Priority Engine Works

Every walk-in patient is assigned a triage level (`L1`–`L4`) from their presenting symptoms, each with a target maximum wait time:

| Level | Label | Target Wait | Example Symptoms |
| :---: | :--- | :---: | :--- |
| **L1** | Critical | `0 min` (Immediate) | Chest pain, severe breathlessness, unconscious, heavy bleeding |
| **L2** | Urgent | `10 min` | High fever, acute fracture |
| **L3** | Semi-urgent | `30 min` | Vomiting, persistent cough |
| **L4** | Mild | `60 min` | Mild cold, sore throat, mild headache |

### Selection Rules (`lib/priority`)
1. **Critical First:** Any **L1 Critical** patient is always seen before non-critical patients (ties broken by earliest arrival).
2. **Urgency Ratio for L2–L4:** Non-critical patients are ranked by:
   $$\text{Urgency Ratio} = \frac{\text{Minutes Waited}}{\text{Target Wait}}$$
3. **Overdue Protection (Anti-Starvation):** When `Urgency Ratio >= 1.00`, the patient is marked **Overdue** and automatically rises above newly arrived non-critical patients.
4. **Tie-Breaking:** Equal ratios are broken by earliest arrival timestamp (FIFO).

### Worked Example
- **Patient A** has a **Mild cold (L4, 60 min target)** and has waited **90 min** → Ratio = `90 / 60 = 1.50×` (**Overdue**).
- **Patient B** has a **Persistent cough (L3, 30 min target)** and just arrived (**0 min**) → Ratio = `0 / 30 = 0.00×`.
- Because `1.50 > 0.00`, **Patient A is seen first**—proving mild cases are never starved.

---

## 3. Product Requirements Document (PRD)

### 3.1 Target Users
- **Receptionist / Nurse:** Registers walk-in patients with name, age, and symptoms; verifies the auto-assigned triage level.
- **Doctor:** Sees the active consultation, reviews why the next patient was recommended, calls the next patient, and marks visits complete.
- **Waiting Room Patients:** View transparent queue order, live waiting timers, and overdue status.

### 3.2 Functional Requirements

| ID | Requirement | Description |
| :--- | :--- | :--- |
| **PRD-1** | **Symptom-Based Triage Intake** | Reception enters name, age, and symptoms; the system automatically assigns the most severe matching level (`L1`–`L4`). |
| **PRD-2** | **Live Wait-Time Tracking** | Every waiting patient displays a live ticking `WaitTimer` computed from their `arrivedAt` timestamp (accurate even if a browser tab sleeps). |
| **PRD-3** | **Anti-Starvation Priority Queue** | Queue dynamically sorts `L1` first, then descending `Urgency Ratio`, with visual progress bars and `Overdue` badges at `>= 1.00×`. |
| **PRD-4** | **Explainable "Call Next"** | Doctor station shows the recommended next patient and a plain-English reason (e.g., *Level 1 critical* or *highest urgency ratio*). |
| **PRD-5** | **Single-Consultation Lock** | Only one patient can be in consultation at a time; doctor completes the current visit before calling the next patient. |
| **PRD-6** | **Interactive Demo Simulator** | Hackathon sandbox supports one-click **Load clinic rush** (6 realistic patients) and **+5 min / +15 min** time jumps to demonstrate escalation live. |

### 3.3 Non-Functional Requirements
- **Accessibility & Contrast:** Clinical Daylight palette with color + explicit text labels (`L1 Critical`), `tabular-nums` timers, keyboard focus rings, and `prefers-reduced-motion` support.
- **Deterministic Core:** Priority math is isolated in pure TypeScript functions and verified with Vitest unit tests (`lib/priority/priority.test.ts`).
- **Zero-Setup Demoability:** Works completely offline in `/demo` using `localStorage`, while also supporting full PostgreSQL persistence across `/reception`, `/queue`, and `/doctor`.

---

## 4. MVP Breakdown

### MVP 1 — Core Priority & Anti-Starvation Engine
- **Goal:** Guarantee fair, deterministic patient ordering.
- **Deliverables:**
  - `lib/types.ts` — `Level`, `Patient`, `LEVEL_TARGETS`, `LEVEL_LABELS`
  - `lib/priority/index.ts` & `lib/priority.ts` — `computeWait`, `urgencyRatio`, `getWaitDetails`, `pickNext`
  - `lib/priority/priority.test.ts` — 6 Vitest unit tests covering L1 priority, ratio escalation, overdue detection, and tie-breaking.

### MVP 2 — Offline Command Center Sandbox (`/demo`)
- **Goal:** Enable effortless 2-minute hackathon demos on a single screen with zero database setup.
- **Deliverables:**
  - `app/demo/page.tsx` — 3-column workspace combining Reception Check-In, Live Waiting Room Queue, and Doctor Station.
  - `lib/storage.ts` — Browser `localStorage` persistence (`addPatient`, `callNext`, `markDone`, `fastForwardMinutes`, `clearPatients`).

### MVP 3 — Multi-Station Clinic App (`/reception`, `/queue`, `/doctor`)
- **Goal:** Support separate screens for clinic staff and waiting-room displays backed by PostgreSQL + Prisma.
- **Deliverables:**
  - `app/reception/page.tsx` — Dedicated check-in kiosk (`POST /api/patients`).
  - `app/queue/page.tsx` — Waiting room display board (`GET /api/queue`, auto-refreshes every 5s).
  - `app/doctor/page.tsx` — Doctor workspace (`GET /api/doctor/current`, `POST /api/doctor/next`, `POST /api/patients/[id]/done`).
  - `prisma/schema.prisma` — `Patient` and `QueueLock` models.

### MVP 4 — Interactive Explainer Landing Page (`/`)
- **Goal:** Explain the problem and algorithm to judges in under 10 seconds.
- **Deliverables:**
  - `components/landing/Hero.tsx` — Problem statement + interactive **Live Queue Preview** with a `+45 min wait` toggle.
  - `components/landing/HowItWorks.tsx` — L1–L4 clinical cards + interactive **Clinic clock elapsed** slider (`0–75 min`) demonstrating anti-starvation.
  - `components/landing/Features.tsx` — Quick navigation to all clinic stations.

### Out of Scope (Post-Hackathon)
- User authentication / role login
- Electronic Health Records (EHR) and medical history
- Multi-doctor / multi-room scheduling
- Billing, insurance, and payments
- Automated medical diagnosis

---

## 5. Routes & API Reference

### App Routes
| Route | Mode | Purpose |
| :--- | :--- | :--- |
| `/` | Interactive Explainer | Problem overview, live queue preview, and urgency ratio slider |
| `/demo` | Offline Sandbox (`localStorage`) | All-in-one Command Center with **Load clinic rush** & **+5/+15 min** time jumps |
| `/reception` | Database (Prisma) | Dedicated walk-in patient check-in |
| `/queue` | Database (Prisma) | Dedicated waiting room display board |
| `/doctor` | Database (Prisma) | Dedicated doctor consultation station |

### API Endpoints
- `GET /api/health` — Check PostgreSQL connectivity.
- `POST /api/patients` — Register a new walk-in patient.
- `GET /api/queue` — Retrieve waiting patients sorted with wait minutes, urgency ratio, and next recommendation.
- `GET /api/doctor/current` — Retrieve the patient currently in consultation.
- `POST /api/doctor/next` — Select and lock the highest-priority waiting patient.
- `POST /api/patients/[id]/done` — Mark the active consultation as completed.

---

## 6. Setup & Judge Demo Guide

### Quick Start (No Database Required for `/demo`)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) or jump straight to [http://localhost:3000/demo](http://localhost:3000/demo):
1. Click **Load clinic rush** to populate 6 patients ranging from `L1 Chest pain` to `L4 Mild cold`.
2. Watch each patient's live `WaitTimer` and `Urgency Ratio` progress bar.
3. Click **+15 min** to simulate time passing and see `Overdue` protection escalate waiting patients.
4. Click **Call next patient** to see the Doctor Station explain *why* that patient was chosen, then click **Complete consultation**.

### Optional: Full PostgreSQL Mode (`/reception`, `/queue`, `/doctor`)

1. Copy `.env.example` to `.env` and set `DATABASE_URL` to your PostgreSQL connection string:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Push the Prisma schema and start the server:
   ```bash
   npx prisma db push
   npm run dev
   ```

### Verification Commands

```bash
npm test    # Run Vitest unit tests (lib/priority/priority.test.ts)
npm run build # Run TypeScript check and Next.js production build
```

---

## 7. Tech Stack & Team

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4
- **Database (Multi-Station Mode):** PostgreSQL + Prisma ORM
- **Testing:** Vitest
- **Deployment:** Vercel

### Team — HackManthan 2026 (`1_Team_Ninja_Hattori`)

| Member | Role | Focus Area |
| :--- | :--- | :--- |
| **Nirmal** | Team Leader | `lib/types.ts`, `lib/priority`, `lib/storage.ts`, `components/ui`, `lib/theme.ts` |
| **Pavitra** | Developer | `/reception` page and `lib/symptoms` |
| **Krish** | Developer | `/queue` page and `/` landing page |
| **Keshav** | Developer | `/doctor` page and deployment |

### Privacy & Third-Party Licences
- Use fictional patient names and symptoms only; do not enter real patient records.
- Built with Next.js, React, Tailwind CSS, Prisma, and Vitest (MIT / Apache-2.0 open-source licences).
