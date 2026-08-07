# Kitora

Free online developer, SEO, design, image, and AI tools — backed by **MySQL in Docker**.

## Prerequisites

- Node.js 20+
- Docker Desktop

## Quick start

```bash
# 1) Start MySQL
npm run db:up

# 2) Env
cp .env.example .env
# AUTH_SECRET + DATABASE_URL already match docker-compose defaults

# 3) Migrate + seed
npx prisma migrate dev --name init
npm run db:seed

# 4) App
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Full stack in Docker (MySQL + app)

```bash
cp .env.example .env
npm run docker:up
```

## Demo accounts (seeded in MySQL)

| Role  | Email             | Password |
|-------|-------------------|----------|
| User  | demo@kitora.app  | demo123  |
| Admin | admin@kitora.app | admin123 |

**Production:** change or delete these seed accounts before going live. Use a strong unique `AUTH_SECRET` and never commit `.env`.

## Data storage

- Users, encrypted OpenAI keys, AI history, favorites, recent tools, admin content/settings, and audit logs live in **MySQL**.
- No file-store or localStorage for app data.

## Useful commands

| Command | Purpose |
|---------|---------|
| `npm run db:up` | Start MySQL container |
| `npm run db:migrate` | Create/apply migrations (dev) |
| `npm run db:seed` | Seed admin/demo users |
| `npm run db:studio` | Prisma Studio |
| `npm run db:down` | Stop containers |

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run start` — serve production build
