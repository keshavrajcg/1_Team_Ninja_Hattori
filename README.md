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
