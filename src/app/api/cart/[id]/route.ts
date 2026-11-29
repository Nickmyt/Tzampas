import { NextResponse } from "next/server";
import { z } from "zod";
import { apiUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readJson, unauthorized } from "@/lib/api";
import { MAX_QUANTITY } from "@/lib/cart";

const updateSchema = z.object({ quantity: z.number().int().min(1).max(MAX_QUANTITY) });

type Ctx = { params: Promise<{ id: string }> };

const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });

// `userId` in every where clause: another user's item matches nothing and 404s.
export async function PATCH(request: Request, { params }: Ctx) {
  const userId = await apiUserId();
  if (!userId) return unauthorized();

  const body = await readJson(request, updateSchema);
  if ("error" in body) return body.error;

  const { id } = await params;
  const { count } = await prisma.cartItem.updateMany({
    where: { id, userId },
    data: { quantity: body.data.quantity },
  });
  return count ? NextResponse.json({ ok: true }) : notFound();
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const userId = await apiUserId();
  if (!userId) return unauthorized();

  const { id } = await params;
  const { count } = await prisma.cartItem.deleteMany({ where: { id, userId } });
  return count ? NextResponse.json({ ok: true }) : notFound();
}
