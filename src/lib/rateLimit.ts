import { prisma } from "@/lib/prisma";

// Fixed-window counter in one atomic upsert. Returns false once `key` exceeds `max` hits in the window.
// ponytail: expired rows are only reset on their next hit, never deleted; add a cleanup job if the table grows.
export async function rateLimit(key: string, max: number, windowSec: number) {
  const [row] = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt")
    VALUES (${key}, 1, now() + make_interval(secs => ${windowSec}))
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" < now() THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" < now()
        THEN now() + make_interval(secs => ${windowSec}) ELSE "RateLimit"."resetAt" END
    RETURNING "count"`;
  return row.count <= max;
}
