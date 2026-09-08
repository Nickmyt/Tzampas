export type OrderStatus = "CONFIRMED" | "SHIPPED" | "DELIVERED";

const SHIPPED_AFTER_MS = 2 * 60 * 1000;
const DELIVERED_AFTER_MS = 5 * 60 * 1000;

export function computeOrderStatus(createdAt: Date | string): OrderStatus {
  const created = typeof createdAt === "string" ? new Date(createdAt) : createdAt;
  const elapsed = Date.now() - created.getTime();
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
