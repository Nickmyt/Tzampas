import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MAX_QUANTITY = 20; // same cap as PATCH /api/cart/[id]

const addSchema = z.object({
  listingId: z.string(),
  quantity: z.number().int().min(1).max(MAX_QUANTITY).default(1),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = addSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const { listingId, quantity } = parsed.data;

  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }
  if (!listing.inStock) {
    return NextResponse.json({ error: "Listing is out of stock" }, { status: 409 });
  }

  const existing = await prisma.cartItem.findUnique({
    where: { userId_listingId: { userId: session.user.id, listingId } },
  });

  const item = existing
    ? await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: Math.min(existing.quantity + quantity, MAX_QUANTITY) },
      })
    : await prisma.cartItem.create({
        data: { userId: session.user.id, listingId, quantity },
      });

  return NextResponse.json({ item }, { status: 201 });
}
