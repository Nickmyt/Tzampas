import { NextResponse } from "next/server";
import { z } from "zod";
import { apiUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readJson, unauthorized } from "@/lib/api";
import { MAX_QUANTITY } from "@/lib/cart";

const addSchema = z.object({
  listingId: z.cuid(),
  quantity: z.number().int().min(1).max(MAX_QUANTITY).default(1),
});

export async function POST(request: Request) {
  const userId = await apiUserId();
  if (!userId) return unauthorized();

  const body = await readJson(request, addSchema);
  if ("error" in body) return body.error;
  const { listingId, quantity } = body.data;

  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }
  if (!listing.inStock) {
    return NextResponse.json({ error: "Listing is out of stock" }, { status: 409 });
  }

  const existing = await prisma.cartItem.findUnique({
    where: { userId_listingId: { userId, listingId } },
  });

  const item = existing
    ? await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: Math.min(existing.quantity + quantity, MAX_QUANTITY) },
      })
    : await prisma.cartItem.create({ data: { userId, listingId, quantity } });

  return NextResponse.json({ item }, { status: 201 });
}
