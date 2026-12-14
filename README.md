# RetireVault

## Demonstration-Only Retirement Custody Platform

**RetireVault (Project #28, Ricoz Innovation)** is a demonstration-only self-directed retirement custody platform for gold, venture syndicates, and digital assets. **No real money, KYC, custody, banking or blockchain activity exists.** Everything external is simulated behind provider interfaces with deterministic mock implementations.

---

## Quick-Start

```bash
# 1. Install dependencies
npm install

# 2. Copy env config
cp .env.example .env
# Edit .env as needed (all vars are required for production)

# 3. Create MongoDB indexes
npm run create-indexes

# 4. Start the server
npm start
# or: npm run dev (with nodemon)

# 5. Health checks
#   GET /health/live  - process liveness
#   GET /health/ready   - DB + provider readiness

# 6. API base: http://localhost:3000/api/v1
```

---

## Phase Overview

This build proceeds **phase by phase** through the PRD. Do not skip exit gates.

- **Phase 0** (foundation): repo, lint, Prettier, env validation, pino logger, request-ID middleware, global error handler, money/decimal utils, MongoDB connection with transaction support, createIndexes script, Docker Compose, health endpoints
- **Phase 1** (identity & controls): auth, RBAC, audit service, MFA, verification tokens
- **Phase 2** (onboarding & accounts): KYC, documents, accounts, beneficiaries, jurisdiction/fee configs
- **Phase 3** (ledger & funding): transactions, ledger entries, funding state machine, reconciliation
- **Phase 4** (assets, prices, quotes, orders): quotes, order execution, state machines
- **Phase 5** (portfolio & operations): portfolio snapshots, fees, notifications, support tickets, admin, scheduled jobs

---

## Phase Status

| Phase | Status | Done |
|-------|--------|------|
| 0 — Foundation | In progress | utils, middleware, config, core scripts |
| 1 — Identity & Controls | Not started | |
| 2 — Onboarding & Accounts | Not started | |
| 3 — Ledger & Funding | Not started | |
| 4 — Assets, Prices, Quotes, Orders | Not started | |
| 5 — Portfolio & Operations | Not started | |

---

## Tech Stack

- **Node**: 20 LTS
- **Runtime**: Node.js with Express
- **ORM**: Mongoose (MongoDB)
- **Validation**: `zod` (allowlists, `.strict()`)
- **Auth**: `jsonwebtoken`, `argon2`/`bcrypt`, `cookie-parser`, CSRF protection
- **Security**: `helmet`, exact-origin CORS, body size limits, `express-rate-limit`
- **Uploads**: `multer` + magic-byte MIME check (`file-type`), random keys, SHA-256 checksum
- **Logging**: `pino` with redaction of passwords, tokens, OTPs, full ID numbers, secrets
- **Errors**: Single `AppError(code, httpStatus, message, details?)`; global handler returns `{ code, message, requestId, details? }`
- **Scheduling**: `node-cron` (idempotent by unique key)
- **Tests**: Jest + Supertest + `mongodb-memory-server` in replica-set mode
- **Lint/Format**: ESLint + Prettier, `husky` pre-commit optional

---

## Repository Layout

```
retirevault/
  server/
    src/
      config/            # env validation (fail fast), constants
      models/            # Mongoose schemas for all collections
      routes/ controllers/ services/
      middleware/        # auth, rbac, validate, rateLimit, audit, csrf, requestId, error
      providers/         # kyc, payment, price, fx, mail, storage (interface + mock/real)
      jobs/              # priceRefresh, fxRefresh, portfolioSnapshot, feeAccrual,
                         # statementGen, ventureClosing, tokenCleanup, emailOutbox
      utils/             # money, decimal, errors, logger, hash, idempotency, canonicalJson
      scripts/           # createIndexes, seed, reconcile
    tests/ (unit, integration, concurrency, security)
  docs/                  # PRD PDFs, DECISIONS.md, API collection, ARCHITECTURE.md
```

---

## Environment Variables

See `.env.example` for all required variables. Key ones:

- `NODE_ENV` — `development` | `test` | `production` (fail-fast on missing)
- `MONGODB_URI` — Must point to a **replica set** for production/transactions
- `JWT_ACCESS_SECRET` — 32+ bytes for JWT signing
- `JWT_REFRESH_SECRET` — 32+ bytes for JWT signing
- `ENCRYPTION_KEY` — 32 bytes for AES-256-GCM at rest encryption
- `CORS_ORIGINS` — Comma-separated exact origins
- `SMTP_HOST/USER/PASS` — For email notifications
- `PRICE_API_URL/KEY` — Optional price provider API
- `SENTRY_DSN` — Optional error tracking

---

## Docker Compose (Local Single-Node Replica Set)

```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:6.0
    command: --replSet rs0 --bind_ip 127.0.0.1
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db

  app:
    build: .
    environment:
      - MONGODB_URI=mongodb://mongodb:27017/retirevault
      - JWT_ACCESS_SECRET=change-me
      - JWT_REFRESH_SECRET=change-me
      - ENCRYPTION_KEY=change-me
      - CORS_ORIGINS=http://localhost:3000
      - NODE_ENV=development
    depends_on:
      - mongodb
    ports:
      - "3000:3000"

volumes:
  mongodb_data:
```

Initialize the replica set:

```bash
docker exec -it mongodb mongosh --eval 'rs.initiate({_id: "rs0", members: [{_id: 0, host: "mongodb:27017"}]})'
```

---

## Health Endpoints

| Endpoint | Description |
|---|---|
| `GET /health/live` | Process liveness — always returns 200 if process is running |
| `GET /health/ready` | Readiness — checks DB connection + provider status. Returns 503 if not ready |

---

## Demo Banner

Every response should carry the demo disclaimer. The server header includes:

```
X-Demo-Banner: Demonstration only — no real funds.
```

This is configured in `src/config/system.js` and rendered via helmet/X-Headers.

---

## API Documentation

- **Postman collection**: `docs/retirevault-api.postman_collection.json` (to be generated)
- **OpenAPI 3.0**: `docs/retirevault-api.json` (to be generated)

---

## License

Internal — Ricoz Innovation Project #28