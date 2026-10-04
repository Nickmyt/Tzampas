# Tzampas.gr

Fake Greek price-comparison shop (Skroutz-style). Browse categories, compare seller listings, add to cart, check out. No real payments — orders are simulated.

Stack: Next.js 16 (App Router), React 19, TypeScript, Prisma 6 + PostgreSQL, Auth.js (next-auth v5, credentials), zod, Tailwind CSS v4.

## Getting started

Postgres runs locally via `embedded-postgres` (data in `.pgdata/`), no separate install needed.

1. Install dependencies:

   ```bash
   bun install
   ```

2. Copy `.env.example` to `.env` and set `NEXTAUTH_SECRET` (e.g. `openssl rand -base64 32`).

3. Start the database (keep it running in its own terminal):

   ```bash
   bun run db:up
   ```

4. Apply migrations and seed:

   ```bash
   bun run db:migrate
   bun run db:seed
   ```

   The seed pulls products, reviews and images from the [DummyJSON](https://dummyjson.com) API, so it needs network access. Re-running it wipes all shop data (products, listings, orders, carts) but keeps users. If orders exist it refuses to run; use `SEED_FORCE=1 bun run db:seed` to wipe them anyway.

5. Start the dev server and open [http://localhost:3000](http://localhost:3000):

   ```bash
   bun run dev
   ```

There is no demo account — sign up at `/signup`.

## Containers (Podman)

`Dockerfile` + `compose.yaml` run the app (port 3000) and Postgres 17. The app container applies migrations on start. `.env` must set `NEXTAUTH_SECRET`.

```bash
podman build -t tzampas-app .
podman compose up -d --no-build
podman compose run --rm app npm run db:seed   # container DB is separate from .pgdata
```

## Checks

There is no test suite.

```bash
bun run lint
bun run build   # also type-checks
```

## Deploy

`vercel-build` runs `prisma generate`, `prisma migrate deploy` and `next build`, so the database must be reachable at build time. Set these in the Vercel project (for both build and runtime):

- `DATABASE_URL` — pooled connection string (e.g. Neon/Supabase pooler) used by the app
- `DIRECT_URL` — direct, non-pooled connection used by migrations (same as `DATABASE_URL` if you have no pooler)
- `NEXTAUTH_SECRET`

`NEXTAUTH_URL` is not needed: next-auth reads the host from the request on Vercel (and via `AUTH_TRUST_HOST` in the container).

The production database starts empty. Seed it once from your machine with `DATABASE_URL`/`DIRECT_URL` pointing at it: `bun run db:seed`.
