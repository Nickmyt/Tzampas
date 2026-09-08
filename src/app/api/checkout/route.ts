import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const addressSchema = z.object({
  fullName: z.string().min(1),
  street: z.string().min(1),
  city: z.string().min(1),
  postalCode: z.string().min(1),
  phone: z.string().min(1),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = addressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid shipping address" }, { status: 400 });
  }

  const cartItems = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: { listing: { include: { product: true, seller: true } } },
  });

  if (cartItems.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  const total = cartItems.reduce(
    (sum, it) =>
      sum + Number(it.listing.price) * it.quantity + Number(it.listing.shippingCost),
    0
  );

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        userId: session.user.id,
        total,
        shippingAddress: parsed.data,
        items: {
          create: cartItems.map((it) => ({
            listingId: it.listingId,
            productNameSnapshot: it.listing.product.name,
            sellerNameSnapshot: it.listing.seller.name,
            priceSnapshot: it.listing.price,
            quantity: it.quantity,
          })),
        },
      },
    });
    await tx.cartItem.deleteMany({ where: { userId: session.user.id } });
    return created;
  });

  return NextResponse.json({ orderId: order.id }, { status: 201 });
}
