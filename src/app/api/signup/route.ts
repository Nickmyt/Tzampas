import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { BCRYPT_COST } from "@/lib/auth";
import { clientIp, readJson } from "@/lib/api";
import { rateLimit } from "@/lib/rateLimit";

const signupSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  // bcrypt ignores everything past 72 bytes.
  password: z
    .string()
    .min(8)
    .refine((p) => Buffer.byteLength(p) <= 72, "Password too long"),
});

export async function POST(request: Request) {
  if (!(await rateLimit(`signup:ip:${clientIp(request)}`, 5, 60 * 60))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const body = await readJson(request, signupSchema);
  if ("error" in body) return body.error;
  const { name, email, password } = body.data;

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  const user = await prisma.user
    .create({
      data: { name, email, passwordHash },
      select: { id: true, email: true, name: true },
    })
    // Unique index on email: duplicate signups (including concurrent ones) land here.
    .catch((e) => {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return null;
      throw e;
    });
  if (!user) {
    return NextResponse.json(
      { error: "An account with this email already exists" },
      { status: 409 }
    );
  }

  return NextResponse.json({ user }, { status: 201 });
}
