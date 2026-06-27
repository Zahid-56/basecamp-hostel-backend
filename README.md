# Basecamp Hostel — Backend API

Express + Prisma + PostgreSQL backend for the [Basecamp Hostel frontend](https://github.com/Zahid-56/basecamp-hostel-frontend).

Built with a real database (PostgreSQL on Neon), JWT authentication, and atomic booking transactions — bed availability is checked and decremented inside a database transaction, so two guests can't book the same last bed at the same time.

## Tech stack

- Node.js + Express
- Prisma 7 (PostgreSQL)
- JWT authentication, bcrypt password hashing
- Hosted on Neon (database) + Railway (API)

## Setup## Setup

```
npm install
cp .env.example .env   # fill in your own DATABASE_URL, JWT_SECRET, etc.
npx prisma generate
npx prisma migrate dev --name init
npm run seed
npm run dev
```

## API overview

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/signup` | — | Create a guest account |
| POST | `/api/auth/login` | — | Log in |
| GET | `/api/auth/me` | Bearer | Current user |
| GET | `/api/rooms` | — | List rooms |
| GET | `/api/rooms/:id` | — | Room detail |
| POST | `/api/bookings` | optional | Create a booking |
| GET | `/api/bookings/me` | Bearer | Your bookings |
| GET | `/api/bookings` | Bearer + admin | All bookings |
| PATCH | `/api/bookings/:id/status` | Bearer + admin | Confirm/cancel |
| GET | `/api/guests` | Bearer + admin | Guest list |
| GET | `/api/guests/stats` | Bearer + admin | Overview stats |
