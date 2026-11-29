import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type Db = Prisma.TransactionClient;

export const MAX_QUANTITY = 20; // per cart line

export function getCartItems(userId: string, db: Db = prisma) {
  return db.cartItem.findMany({
    where: { userId },
    include: { listing: { include: { product: true, seller: true } } },
    orderBy: { id: "asc" },
  });
}

type PricedLine = { quantity: number; listing: { price: unknown; shippingCost: unknown } };

// Shipping is charged once per cart line, not per unit.
export function cartTotals(items: PricedLine[]) {
  let subtotal = 0;
  let shipping = 0;
  for (const it of items) {
    subtotal += Number(it.listing.price) * it.quantity;
    shipping += Number(it.listing.shippingCost);
  }
  return { subtotal, shipping, total: subtotal + shipping };
}
