# ticktock – Timesheet Management App

A SaaS-style timesheet management application built for the Tentwenty Frontend Developer Assessment.

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- npm

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Login Credentials

```
Email:    demo@example.com
Password: password123
```

### Run Tests

```bash
npm test
```

---

## Frameworks & Libraries

| Library | Purpose |
|---|---|
| Next.js 16 (App Router) | Framework |
| TypeScript | Type safety |
| NextAuth v4 | Authentication (JWT sessions, credentials provider) |
| Tailwind CSS v4 | Styling |
| Jest + React Testing Library | Unit & component tests |

---

## Project Structure

```
app/
  (auth)/login/          # Login page
  (protected)/
    dashboard/           # Timesheet list with filters & pagination
    dashboard/week/[id]/ # Weekly task detail view
  api/
    auth/[...nextauth]/  # NextAuth handler
    entries/             # Timesheet entry CRUD
    tasks/               # Task CRUD
components/
  AppHeader.tsx          # Shared header with logout dropdown
  SessionWrapper.tsx     # Client-side SessionProvider wrapper
lib/
  db.ts                  # In-memory data store (495 seeded weeks)
  utils.ts               # Date formatting helpers
  types.ts               # Shared TypeScript interfaces
__tests__/               # Jest + RTL test suites
```

---

## Assumptions & Notes

- **Data persistence**: The app uses an in-memory store. Data resets on server restart. A real database (e.g. Prisma + PostgreSQL) would replace `lib/db.ts`.
- **Authentication**: Dummy credentials are hardcoded for demo purposes. A production setup would hash passwords and use a real user table.
- **495 weeks** of seed data are generated to demonstrate pagination (99 pages × 5 per page), matching the assessment design.
- All client-side data fetching goes through internal Next.js API routes — no direct in-memory access from components.
- Status is derived at render time from hours logged: ≥40h = Completed, 1–39h = Incomplete, 0h = Missing.

---

## Time Spent

| Task | Time |
|---|---|
| Project setup & auth | ~1h |
| Dashboard & pagination | ~1.5h |
| Week detail & task CRUD | ~1.5h |
| UI polish & responsive layout | ~1h |
| TypeScript migration | ~1h |
| Tests | ~30min |
| **Total** | **~6.5h** |