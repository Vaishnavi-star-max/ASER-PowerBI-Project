# ShikshaTrack – Foundational Learning Monitoring System

A minimal, mobile-first web app for government school teachers to record reading + arithmetic assessments, see class performance, and get simple recommendations.

## Tech
- Frontend: React + Tailwind (Vite)
- Backend: Node.js + Express + MongoDB (Mongoose)
- Offline-first: assessments can be saved offline and synced later

## Run (local)

### 1) Start MongoDB

If you have Docker:

```bash
docker compose up -d
```

Or run your own MongoDB and set `MONGO_URI` in `server/.env`.

### 2) Start the app

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:4000 (`/api/health`)

## Demo logins
- Admin: `admin@shikshatrack.gov` / `Admin@123`

## Screens
- Login: role-based login (Teacher/Admin)
- Dashboard: totals + percentages + weak students + bar + trends line
- Assessment: class → student → dropdowns → submit (offline queue supported)
- Insights: grouped learning gaps + recommendation panel

## Offline behavior
- If offline, submitted assessments are stored locally (IndexedDB).
- When internet returns, the app auto-syncs pending assessments.

## Frontend structure
- `client/src/pages/*` – screens
- `client/src/components/*` – shared UI components
- `client/src/api/*` – API clients
- `client/src/offline/*` – offline queue + sync

## Backend API (summary)
Base URL: `/api`

- `POST /auth/login` – login
- `GET /auth/me` – current user
- `GET /students` – list students (optional `?class=`)
- `GET /students/classes` – list classes
- `POST /assessments` – create assessment (supports `offlineId` de-dup)
- `GET /analytics/dashboard` – dashboard stats (optional `?class=`)
- `GET /analytics/trends` – last 14 days (optional `?class=`)
- `GET /analytics/gaps` – grouped Weak/Average/Strong (optional `?class=`)
- `GET /analytics/recommendations/student/:id` – recommended activities

## Environment
- Server defaults are in `server/src/config.ts`.
- Copy `server/.env.example` to `server/.env` if you want to customize.
- Copy `client/.env.example` to `client/.env` if your API URL differs.
