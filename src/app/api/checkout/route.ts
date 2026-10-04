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

  const body = await request.json().catch(() => null);
  const parsed = addressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid shipping address" }, { status: 400 });
  }

  const userId = session.user.id;

  // Read the cart inside the transaction so an item added mid-checkout is
  // neither ordered nor wiped.
  const result = await prisma.$transaction(async (tx) => {
    const cartItems = await tx.cartItem.findMany({
      where: { userId },
      include: { listing: { include: { product: true, seller: true } } },
    });

    if (cartItems.length === 0) return { error: "Cart is empty", status: 400 } as const;
    if (cartItems.some((it) => !it.listing.inStock)) {
      return { error: "Some items are out of stock", status: 409 } as const;
    }

    const total = cartItems.reduce(
      (sum, it) =>
        sum + Number(it.listing.price) * it.quantity + Number(it.listing.shippingCost),
      0
    );

    const order = await tx.order.create({
      data: {
        userId,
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
    await tx.cartItem.deleteMany({
      where: { id: { in: cartItems.map((it) => it.id) } },
    });
    return { order };
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  const { order } = result;

  return NextResponse.json({ orderId: order.id }, { status: 201 });
}
