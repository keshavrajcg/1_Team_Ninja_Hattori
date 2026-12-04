# TriageQ — Fair Patient Queue Management

TriageQ is a hackathon demonstration that helps a clinic team organize a waiting queue using four urgency levels. It is a decision-support interface, not a replacement for professional medical assessment.

## Project stack

- Next.js App Router and React
- TypeScript
- Tailwind CSS
- PostgreSQL
- Prisma ORM
- Vercel deployment

## Main routes

| Route | Purpose |
| --- | --- |
| `/` | Project landing page |
| `/reception` | Register a patient |
| `/queue` | View the live waiting queue |
| `/doctor` | Doctor workspace and consultation controls |

## Triage levels

| Level | Meaning | Target wait |
| --- | --- | ---: |
| L1 | Critical | Immediate |
| L2 | Urgent | 10 minutes |
| L3 | Semi-urgent | 30 minutes |
| L4 | Mild | 60 minutes |

L1 patients are selected first, with the earliest-arrived L1 patient first. For L2–L4, the priority engine compares elapsed waiting time with the target waiting time. A ratio of 1 or more means the target has been reached or exceeded.

These levels and targets are demonstration rules only. A qualified clinician must confirm urgency and decide patient care. The ratio does not guarantee that lower-priority patients can never wait too long.

## Run locally

### 1. Install dependencies

```bash
npm install
```

### 2. Configure PostgreSQL

Copy `.env.example` to `.env` and set `DATABASE_URL` to your own PostgreSQL connection string.

PowerShell:

```powershell
Copy-Item .env.example .env
```

Do not commit `.env` or share database credentials. The repository includes only a placeholder in `.env.example`.

### 3. Create the database tables

```bash
npx prisma db push
```

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Check a production build

```bash
npm run build
```

The `postinstall` script runs `prisma generate` after dependency installation.

## Deploy to Vercel

1. Push the approved project branch to GitHub and open a pull request into `main`.
2. Import the repository into Vercel.
3. In Vercel project settings, add `DATABASE_URL` under Environment Variables for the environments you will use (Preview and Production).
4. Ensure the PostgreSQL database is reachable from Vercel.
5. Before the first deployment that uses a new schema, run `npx prisma db push` against the intended database from a trusted local terminal with the correct `DATABASE_URL`.
6. Deploy. Vercel installs dependencies and Next.js builds the app.

Never put database credentials in source files, screenshots, commits, or public chat messages. Use Vercel Environment Variables for deployment secrets.

## API endpoints

- `GET /api/health` — check whether the application can reach PostgreSQL.
- `POST /api/patients` — register a patient.
- `GET /api/queue` — retrieve waiting patients and priority details.
- `GET /api/doctor/current` — retrieve the active consultation.
- `POST /api/doctor/next` — call the recommended next patient.
- `POST /api/patients/[id]/done` — complete the active consultation.

## Demo and privacy notes

Use fictional patient names and symptoms only. Do not enter real patient records or sensitive personal information into this hackathon demo. The app does not provide diagnosis or medical advice.
# 1_Team_Ninja_Hattori
Krish
# TriageQ

A browser-based clinic triage queue that decides who is seen next and prevents anyone from waiting too long.

| Item | Details |
| :--- | :--- |
| Live demo | <LINK> |
| Demo video | <LINK> |
| Repository | <LINK> |
| Last commit ID | <COMMIT ID> |
| Test login | Not required |

---

## Challenge Summary

A single-doctor clinic has a waiting room that stays full. Patients walk in with problems ranging from a mild cold to sudden chest pain. TriageQ helps the clinic decide who should be seen next, displays each patient's waiting time, and ensures that mild cases are not starved when more urgent cases arrive.

---

## PRD

### 3.1 Problem summary

In a busy single-doctor clinic, treating patients strictly first-come, first-served delays critical cases. Treating patients strictly by severity starves mild cases whenever new urgent patients walk in. Staff need a clear, transparent queue that balances clinical urgency with waiting time.

### 3.2 Target users

- **Receptionist / Nurse:** Registers walk-in patients and records their symptoms.
- **Doctor:** Calls the next patient to be seen, views the reason they were selected, and marks the visit as done.
- **Patients:** Wait in the waiting room while their queue position and wait time are tracked.

### 3.3 Proposed solution

TriageQ assigns an urgency level (L1 to L4) from a symptom checklist at registration, tracks each patient's wait time in the browser, and uses an urgency-ratio priority engine to pick the next patient.

### 3.4 Core features and user flow

1. Receptionist opens `/reception` and enters the patient's name, age, and symptoms from the checklist.
2. The app auto-assigns an urgency level (L1 Critical, L2 Urgent, L3 Semi-urgent, or L4 Mild).
3. The patient joins the live queue on `/queue`, showing their level badge, live waiting timer, overdue state, and "next up" marker.
4. The doctor opens `/doctor` and clicks **Call next**.
5. The system selects the highest-priority patient and displays the reason (for example, Level 1 immediate priority or highest urgency ratio).
6. After the consultation, the doctor clicks **Mark done** to remove the patient from the active queue.

### 3.5 Scope

**MVP:**
- Symptom-based level assignment on `/reception`
- Live queue display with timers and overdue indicators on `/queue`
- Doctor view with "Call next" (with reason) and "Mark done" on `/doctor`
- Urgency-ratio priority engine in `lib/priority` with unit tests
- Browser `localStorage` persistence via `lib/storage.ts`

**Optional:**
- Landing page (`/`) overview and navigation
- Shared UI components (`LevelBadge`, `WaitTimer`, `Button`, `Card`) with colour and text labels

**Out of scope:**
- Database
- Login
- 3D landing animation
- Patient status page
- Real diagnosis
- Medical records
- Multi-doctor scheduling
- Payments

### 3.6 Tech stack and architecture

- **Framework:** Next.js (App Router), TypeScript
- **Styling:** Tailwind CSS
- **Testing:** Vitest
- **Deployment:** Vercel
- **Storage:** Browser `localStorage` (no backend database)

```text
Reception (/reception) / Queue (/queue) / Doctor (/doctor)
        |
        v
lib/storage.ts (localStorage: getPatients, addPatient, callNext, markDone)
        |
        v
lib/priority (urgency ratio engine)
```

---

## How the priority algorithm works

Each urgency level has a target maximum wait time:

| Level | Label | Target Wait | Colour |
| :--- | :--- | :--- | :--- |
| L1 | Critical | 0 min (seen immediately) | Red |
| L2 | Urgent | 10 min | Orange |
| L3 | Semi-urgent | 30 min | Yellow |
| L4 | Mild | 60 min | Green |

Level colours are always paired with text labels.

**Selection rules (`lib/priority`):**
1. Any **L1 Critical** patient is always seen first (oldest arrival first). L1 uses a fixed ratio of `999` to avoid dividing by zero.
2. Otherwise, the patient with the highest **urgency ratio** is selected:
   `urgency ratio = minutes waited / target wait`
3. Ties are broken by earliest arrival time.
4. A ratio of `1` or more means the patient is **overdue** and is highlighted in red.

**Worked example:**
- Patient A is **L4 Mild** (target wait: 60 min) and has waited **90 min**. Ratio = `90 / 60 = 1.5` (overdue).
- Patient B is **L3 Semi-urgent** (target wait: 30 min) and just arrived (**0 min**). Ratio = `0 / 30 = 0.0`.
- Because `1.5 > 0.0`, Patient A is called before Patient B. This prevents starvation.

---

## MVP scope

The MVP includes only what is needed to register patients, rank them fairly, display the live queue, and let one doctor call and complete visits. Features like a database, user login, medical records, multi-doctor scheduling, and payments were left out so the team could focus on a reliable triage engine, clear UI, and unit-tested priority logic within the hackathon timeframe.

---

## Setup and run instructions

No environment variables are required.

```bash
git clone <LINK>
cd <repo-folder>
npm install
npm run dev
```

Other commands:
- `npm test` — run Vitest unit tests
- `npm run build` — build for production

---

## Demo instructions for judges

1. Open `/reception` and register a patient with a mild cold (assigned **L4 Mild**).
2. Register a second patient with sudden chest pain (assigned **L1 Critical**).
3. Open `/queue` to see both patients, their level badges, live wait timers, and the "next up" marker.
4. Open `/doctor` and click **Call next**. Confirm the chest-pain patient is called first and the reason is shown.
5. Click **Mark done** to complete that visit.
6. Wait until a patient's wait time reaches or exceeds their target wait (or test with an older entry) to see the **overdue** red state on `/queue`.

---

## Limitations

- Data is stored in the browser's `localStorage` only; a production version would use a database.
- Rule-based triage is decision support only and not medical advice.
- Supports one doctor only.
- Polling and timers run client-side.

---

## Team

Team: `<TEAM NAME>` | Contact: `<CONTACT>` | Hackathon: HackManthan 2026 (CodingGita)

| Member | Role | What they built |
| :--- | :--- | :--- |
| Nirmal | Team Leader | `lib/types.ts`, `lib/priority`, `lib/storage.ts`, `components/ui`, `lib/theme.ts` |
| Pavitra | Developer | `/reception` page and `lib/symptoms` |
| Krish | Developer | `/queue` page and `/` landing page |
| Keshav | Developer | `/doctor` page and deployment |

---

## Third-party components and licences

- Next.js (MIT)
- React (MIT)
- Tailwind CSS (MIT)
- Vitest (MIT)

---

## AI usage disclosure

AI tools were used as assistants. The team reviewed and understands all code.


## Live Queue and Landing Page (Krish)

**What I built**
- `/queue`: a live list of every waiting patient. Each card shows the name, level badge,
  a live waiting timer and the urgency ratio.
- Overdue patients (ratio of 1 or more) get a red border and an "Overdue" badge.
  The patient picked to go next gets a "Next up" marker.
- Loading, empty ("No patients waiting") and error ("Could not load queue") states.
- `/`: landing page with a hero, "How it works" (the 4 levels and the urgency ratio),
  a features section and an "Open Dashboard" button linking to `/queue`.

**How it works**
- The page fetches `GET /api/queue` on load and then every 5 seconds with `setInterval`.
  The interval is cleared when the page unmounts.
- Each timer computes elapsed time from the patient's `arrivedAt`, not by counting ticks,
  so it stays correct even if the tab sleeps.
- A patient is overdue when minutes waited divided by the level's target wait is 1 or more.
  This stops mild cases from waiting forever.
- The layout is one column on phones and more columns on larger screens.

**Files:** `app/queue/`, `app/page.tsx`, `components/landing/`
**Libraries added:** none beyond Next.js, React and Tailwind (list any others with their licences).
