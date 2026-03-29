<div align="center">

# 🪙 Ledger Backend 

**Minimal, offline-first expense tracker API**

![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.19-000000?logo=express&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

</div>

A stateless, serverless-ready REST API for **Ledger** — a personal finance tracker built for offline-first mobile and web clients. Clients generate their own UUIDs, record data offline, and sync with the backend when connectivity is restored.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started (Local Dev)](#getting-started-local-dev)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
  - [Vercel](#vercel)
  - [AWS Lambda](#aws-lambda)
- [API Documentation](#api-documentation)

---

## Features

- ✅ **Google OAuth** — server-side token verification, JWT issuance
- ✅ **Session tracking** — per-device sessions with throttled activity updates
- ✅ **Offline-first sync** — check/pull/push endpoints with server-authoritative timestamps
- ✅ **Soft deletes** — tombstone pattern (`isDeleted: true`) so deletions propagate to offline clients
- ✅ **Zod validation** — strict UUID v4 format, integer cent amounts, ISO 8601 dates
- ✅ **TypeScript strict mode** — fully typed across all models, controllers, and middleware
- ✅ **Multi-platform** — identical Express app runs on Docker, Vercel, and AWS Lambda

---

## Tech Stack

| Layer | Technology |
|---|---|
| Language | TypeScript 5 (strict) |
| Runtime | Node.js 20 |
| Framework | Express 4 |
| Database | MongoDB 7 via Mongoose 8 |
| Validation | Zod 3 |
| Auth | Google Auth Library + JWT |
| Local Dev | Docker Compose |
| Serverless | AWS Lambda (serverless-http) / Vercel |

---

## Project Structure

```
ledger-backend/
├── src/
│   ├── config/
│   │   └── db.ts                   # Singleton Mongoose connection (serverless-safe)
│   ├── models/
│   │   ├── User.ts
│   │   ├── Session.ts
│   │   ├── Category.ts             # uuid, serverUpdatedAt, isDeleted (tombstone)
│   │   └── Transaction.ts          # uuid, serverUpdatedAt, isDeleted (tombstone)
│   ├── middleware/
│   │   ├── auth.ts                 # JWT verify + throttled session activity update
│   │   └── validate.ts             # Zod validation factory (body + query)
│   ├── validators/
│   │   ├── auth.schema.ts
│   │   ├── category.schema.ts
│   │   ├── transaction.schema.ts
│   │   └── sync.schema.ts
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── categories.controller.ts
│   │   ├── transactions.controller.ts
│   │   └── sync.controller.ts
│   ├── routes/
│   │   ├── auth.ts
│   │   ├── categories.ts
│   │   ├── transactions.ts
│   │   └── sync.ts
│   ├── types/
│   │   └── express.d.ts            # Augments Request with req.user
│   ├── utils/
│   │   └── errors.ts               # AppError class + asyncHandler
│   ├── app.ts                      # Express app (no listen())
│   └── server.ts                   # Local dev entry-point
├── handler.ts                      # AWS Lambda entry-point
├── api/
│   └── index.ts                    # Vercel function entry-point
├── docker-compose.yml
├── Dockerfile
├── tsconfig.json                   # src/ only (local + Vercel)
├── tsconfig.lambda.json            # Includes handler.ts (Lambda build)
├── serverless.yml
├── vercel.json
├── .env.example
└── package.json
```

---

## Getting Started (Local Dev)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- A [Google Cloud](https://console.cloud.google.com/) project with OAuth 2.0 credentials

### Steps

**1. Clone and install**
```bash
git clone <repo-url>
cd ledger-backend
npm install
```

**2. Configure environment**
```bash
cp .env.example .env
```
Edit `.env` and fill in `JWT_SECRET` and `GOOGLE_CLIENT_ID` (see [Environment Variables](#environment-variables)).

**3. Start the stack**
```bash
docker compose up
```

This starts:
- **MongoDB 7** on `localhost:27017` with a persistent named volume
- **API** on `localhost:3000` with hot-reload via `ts-node-dev`

**4. Verify**
```bash
curl http://localhost:3000/api/health
# → { "status": "ok" }
```

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server with hot-reload (`ts-node-dev`) |
| `npm run build` | Compile `src/` → `dist/` (for Vercel) |
| `npm run build:lambda` | Compile `src/` + `handler.ts` → `dist/` (for Lambda) |
| `npm run lint` | TypeScript type-check without emitting |

---

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `MONGODB_URI` | ✅ | `mongodb://mongo:27017/ledger` | MongoDB connection string |
| `JWT_SECRET` | ✅ | — | Secret for signing JWTs (use a long random string) |
| `JWT_EXPIRES_IN` | ❌ | `90d` | JWT expiry (e.g. `1d`, `7d`, `90d`) |
| `GOOGLE_CLIENT_ID` | ✅ | — | OAuth 2.0 Client ID from Google Cloud Console |
| `PORT` | ❌ | `3000` | HTTP port (local dev only) |

> **Production:** Set `MONGODB_URI` to your MongoDB Atlas connection string (`mongodb+srv://...`).

---

## Deployment

### Vercel

Vercel automatically compiles TypeScript — no build step needed.

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel deploy
```

Set the following environment variables in the Vercel dashboard (or via `vercel env add`):
- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `GOOGLE_CLIENT_ID`

The `vercel.json` rewrite rule routes all `/api/*` traffic to the single Express function at `api/index.ts`.

### AWS Lambda

```bash
# 1. Compile (includes handler.ts)
npm run build:lambda

# 2. Deploy via Serverless Framework
npx serverless deploy

# Deploy to a specific stage
npx serverless deploy --stage production
```

Configure secrets using SSM Parameter Store or the Serverless Framework's `.env` support. The default region is `ap-south-1` — change in `serverless.yml` as needed.

---

## API Documentation

See [API_DOCS.md](./API_DOCS.md) for the full API reference with all accepted parameters, request/response shapes, and error codes.
