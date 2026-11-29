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

`Dockerfile` + `compose.yaml` run the app (port 3000) and Postgres 17. The app container applies migrations on start. `.env` must set `NEXTAUTH_SECRET` and `POSTGRES_PASSWORD` (only applied when the `pgdata` volume is first created; an existing volume keeps its old password, `tzampas`).

```bash
podman build -t tzampas-app .
podman compose up -d --no-build
podman compose run --rm app npm run db:seed   # container DB is separate from .pgdata
```

## Checks

There is no test suite. `scripts/check.ts` asserts the cart-total and order-status logic.

```bash
bun run lint
bun run build             # also type-checks
bunx tsx scripts/check.ts
```

## Deploy

`vercel-build` runs `prisma generate`, `prisma migrate deploy` and `next build`, so the database must be reachable at build time. Set these in the Vercel project (for both build and runtime):

- `DATABASE_URL` — pooled connection string (e.g. Neon/Supabase pooler) used by the app
- `DIRECT_URL` — direct, non-pooled connection used by migrations (same as `DATABASE_URL` if you have no pooler)
- `NEXTAUTH_SECRET`

- `NEXTAUTH_URL` — public URL (e.g. `https://tzampas.vercel.app`). next-auth can work without it, but order emails build their tracking link from it. Without it the link falls back to the request origin.

The production database starts empty. Seed it once from your machine with `DATABASE_URL`/`DIRECT_URL` pointing at it: `bun run db:seed`.

## Email

After checkout the app emails the buyer an order receipt over SMTP (`src/lib/email.ts`, any provider: Gmail app password, Resend/Brevo SMTP, ...). Set these in `.env`, or in the Vercel project for runtime:

- `SMTP_HOST`, `SMTP_PORT` (default 587; 465 uses TLS), `SMTP_USER`, `SMTP_PASS`
- `MAIL_FROM` — e.g. `"Tzampas.gr <orders@example.com>"`

If `SMTP_HOST` is unset, the email is logged to the server console instead of sent. A failed send is logged and never affects the order.

## Security

- Login: max 10 attempts per IP and 5 per email per 15 min. Signup: 5 per IP per hour. Counters live in the `RateLimit` table (`src/lib/rateLimit.ts`). The client IP comes from `x-forwarded-for`, which only a trusted proxy (Vercel, a reverse proxy) makes reliable.
- Mutating API routes go through `readJson` (`src/lib/api.ts`). It rejects a cross-site `Origin` (403) and non-JSON bodies (400), then validates with zod.
- Passwords are hashed with bcrypt (cost 12), 8–72 bytes. Unknown emails are compared against a dummy hash, so response timing doesn't reveal which emails have accounts.
- `next.config.ts` sends `nosniff`, `Referrer-Policy`, frame-blocking (`X-Frame-Options` + CSP `frame-ancestors`), `Permissions-Policy`, and HSTS in production. A full script CSP is not set yet.
