import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const addressSchema = z.object({
  fullName: z.string().trim().min(1).max(100),
  street: z.string().trim().min(1).max(100),
  city: z.string().trim().min(1).max(100),
  postalCode: z.string().trim().min(1).max(10),
  phone: z.string().trim().min(1).max(20),
});

export type Address = z.infer<typeof addressSchema>;

// Ownership is part of the query: another user's order is simply not found.
export function getOwnedOrder(id: string, userId: string) {
  return prisma.order.findFirst({ where: { id, userId }, include: { items: true } });
}

export type OrderStatus = "CONFIRMED" | "SHIPPED" | "DELIVERED";

const SHIPPED_AFTER_MS = 2 * 60 * 1000;
const DELIVERED_AFTER_MS = 5 * 60 * 1000;

export function computeOrderStatus(createdAt: Date | string, now = Date.now()): OrderStatus {
  const elapsed = now - new Date(createdAt).getTime();
  if (elapsed >= DELIVERED_AFTER_MS) return "DELIVERED";
  if (elapsed >= SHIPPED_AFTER_MS) return "SHIPPED";
  return "CONFIRMED";
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  CONFIRMED: "Επιβεβαιώθηκε",
  SHIPPED: "Απεστάλη",
  DELIVERED: "Παραδόθηκε",
};

export const STATUS_STEPS: OrderStatus[] = ["CONFIRMED", "SHIPPED", "DELIVERED"];
