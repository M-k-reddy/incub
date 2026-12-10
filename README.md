# Event Ticket Booking System

Full-stack TDD kata: a REST API (Node + TypeScript + Express + Prisma/SQLite) and a React + Vite + Tailwind SPA.

> Work in progress. Auth and event management are done; search, bookings and the frontend follow.

## Backend: run locally

```bash
cd backend
cp .env.example .env          # set JWT_SECRET, ADMIN_*, CORS_ORIGIN (comma-separated)
npm install                    # also generates the Prisma client
npx prisma migrate dev         # creates prisma/dev.db
npm run db:seed                # creates/promotes the admin from ADMIN_EMAIL + ADMIN_PASSWORD (safe to re-run)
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
| GET | /api/events | user | upcoming events, soonest first |
| POST | /api/events | admin | `{ code, name, venue, category, startsAt, price, seatsAvailable }` → 201 |
| PUT | /api/events/:id | admin | partial update; `seatsAvailable` can't be set here |
| DELETE | /api/events/:id | admin | 204 |

Categories: `CONCERT`, `CONFERENCE`, `SPORTS`, `THEATRE`. Event codes are trimmed, upper-cased and unique. Prices are sent and returned in rupees (max 2 decimals) and stored as integer paise.

Errors always look like `{ "error": { "code": "...", "message": "..." } }`.
