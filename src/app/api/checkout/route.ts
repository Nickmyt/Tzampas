import { NextResponse, after } from "next/server";
import { apiUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readJson, unauthorized } from "@/lib/api";
import { cartTotals, getCartItems } from "@/lib/cart";
import { addressSchema } from "@/lib/orders";
import { sendOrderConfirmation } from "@/lib/email";

export async function POST(request: Request) {
  const userId = await apiUserId();
  if (!userId) return unauthorized();

  const body = await readJson(request, addressSchema);
  if ("error" in body) return body.error;

  // Read the cart inside the transaction so an item added mid-checkout is
  // neither ordered nor wiped.
  const result = await prisma.$transaction(async (tx) => {
    const cartItems = await getCartItems(userId, tx);

    if (cartItems.length === 0) return { error: "Cart is empty", status: 400 } as const;
    if (cartItems.some((it) => !it.listing.inStock)) {
      return { error: "Some items are out of stock", status: 409 } as const;
    }

    const order = await tx.order.create({
      data: {
        userId,
        total: cartTotals(cartItems).total,
        shippingAddress: body.data,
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

  // Runs after the response is sent; a mail failure must never affect the order.
  // Link base comes from config, not the request's Host header.
  const origin = process.env.NEXTAUTH_URL ?? new URL(request.url).origin;
  after(() =>
    sendOrderConfirmation(order.id, origin).catch((err) =>
      console.error(`[email] order confirmation for ${order.id} failed:`, err)
    )
  );

  return NextResponse.json({ orderId: order.id }, { status: 201 });
}
