# Event Ticket Booking System

Full-stack TDD kata: a REST API (Node + TypeScript + Express + Prisma/SQLite) and a React + Vite + Tailwind SPA.

> Work in progress. Auth (register, login, JWT middleware) is done; events, bookings and the frontend follow.

## Backend: run locally

```bash
cd backend
cp .env.example .env          # set JWT_SECRET
npm install                    # also generates the Prisma client
npx prisma migrate dev         # creates prisma/dev.db
npm run dev                    # http://localhost:4000/api/health
```

## Tests

```bash
cd backend
npm test                       # runs migrations on prisma/test.db, then Jest + Supertest
npm run test:coverage
```

## API so far

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | /api/health | none | `{ status: "ok" }` |
| POST | /api/auth/register | none | `{ name, email, password }` → 201 `{ user }` |
| POST | /api/auth/login | none | `{ email, password }` → 200 `{ token, user }` |

Errors always look like `{ "error": { "code": "...", "message": "..." } }`.
