import { NextResponse } from "next/server";
import type { z } from "zod";

// Parses a JSON body for a mutating route. Rejects cross-site requests (Origin
// must match Host) and non-JSON bodies, so a plain HTML form can't post here.
export async function readJson<T extends z.ZodType>(
  request: Request,
  schema: T
): Promise<{ data: z.infer<T> } | { error: NextResponse }> {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && new URL(origin).host !== host) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return { error: NextResponse.json({ error: "Expected JSON" }, { status: 400 }) };
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return { error: NextResponse.json({ error: "Invalid input" }, { status: 400 }) };
  }
  return { data: parsed.data };
}

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export function clientIp(request: Request) {
  // ponytail: x-forwarded-for is spoofable unless a trusted proxy (Vercel, a reverse proxy) sets it.
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}
