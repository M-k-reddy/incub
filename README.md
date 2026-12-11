# Event Ticket Booking System

Full-stack TDD kata: a REST API (Node + TypeScript + Express + Prisma/SQLite) and a React + Vite + Tailwind SPA.

> Backend and frontend complete: auth, events, search, booking, cancellation, and an admin console.

## Backend: run locally

```bash
cd backend
cp .env.example .env          # set JWT_SECRET, ADMIN_*, CORS_ORIGIN (comma-separated)
npm install                    # also generates the Prisma client
npx prisma migrate dev         # creates prisma/dev.db
npm run db:seed                # creates/promotes the admin from ADMIN_EMAIL + ADMIN_PASSWORD (safe to re-run)
npm run dev                    # http://localhost:4000/api/health
```

## Frontend: run locally

Start the backend first (above), then in a second terminal:

```bash
cd frontend
cp .env.example .env          # VITE_API_URL=http://localhost:4000/api
npm install
npm run dev                    # http://localhost:5173
```

Sign in as the seeded admin (`ADMIN_EMAIL` / `ADMIN_PASSWORD`) to see the Admin console, or register a normal account.

Frontend stack: React 19, React Router 7, Tailwind CSS v4, Vite 7. Tests use Vitest + React Testing Library with fake endpoints injected through `ApiProvider`, so pages are tested without a server.

## Screenshots

| Events | Booking |
|---|---|
| ![Events](docs/screenshots/events.png) | ![Booking](docs/screenshots/booking.png) |
| **My bookings** | **Admin console** |
| ![My bookings](docs/screenshots/my-bookings.png) | ![Admin](docs/screenshots/admin.png) |
| **New event** | **Sign in** |
| ![New event](docs/screenshots/admin-new-event.png) | ![Login](docs/screenshots/login.png) |

Mobile: ![Mobile](docs/screenshots/mobile.png)

## Tests

```bash
cd backend
npm test                       # runs migrations on prisma/test.db, then Jest + Supertest
npm run test:coverage

cd ../frontend
npm test                       # Vitest + Testing Library
npm run test:coverage
```

### Frontend test report

```
 Test Files  12 passed (12)
      Tests  63 passed (63)
 All files: 96.26% statements · 90.81% branches · 82.69% functions · 96.26% lines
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
| GET | /api/events/search | user | `name`, `venue` (partial, case-insensitive), `category`, `from`/`to` (ISO), `minPrice`/`maxPrice` (rupees); upcoming only |
| DELETE | /api/events/:id | admin | 204; 409 `EVENT_HAS_BOOKINGS` if any booking is confirmed |
| POST | /api/events/:id/add-seats | admin | `{ seats }` (integer ≥ 1) → 200 `{ event }` |
| POST | /api/events/:id/book | user | `{ tickets }` (integer ≥ 1) → 201 `{ booking }`; 409 `NOT_ENOUGH_SEATS` / `SOLD_OUT` / `EVENT_STARTED` |
| GET | /api/bookings/me | user | my bookings, newest first, with an event summary |
| POST | /api/bookings/:id/cancel | owner | 200 `{ booking }`, seats returned; 403 / 404 / 409 `ALREADY_CANCELLED` / `EVENT_STARTED` |

Categories: `CONCERT`, `CONFERENCE`, `SPORTS`, `THEATRE`. Event codes are trimmed, upper-cased and unique. Prices are sent and returned in rupees (max 2 decimals) and stored as integer paise. `startsAt` must be in the future on create and update. Sales and cancellations close the moment an event starts.

SQLite allows one writer, so `DATABASE_URL` ends in `?connection_limit=1`: Prisma queues transactions instead of timing out. Overselling is prevented by a conditional seat decrement, proven by a parallel-booking test.

Errors always look like `{ "error": { "code": "...", "message": "..." } }`.
