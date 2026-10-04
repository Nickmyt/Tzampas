FROM docker.io/library/node:24-slim

# Prisma engines need OpenSSL
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app
RUN chown node:node /app
USER node

# ponytail: single stage with dev deps kept so `db:seed` (tsx) runs in the same image; switch to output "standalone" + multi-stage if image size matters
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci

COPY --chown=node:node . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npx prisma generate && npm run build

ENV NODE_ENV=production
EXPOSE 3000
CMD ["sh", "-c", "npx prisma migrate deploy && exec node_modules/.bin/next start -H 0.0.0.0 -p 3000"]
