const priceFormat = new Intl.NumberFormat("el-GR", { style: "currency", currency: "EUR" });

const dateFormat = new Intl.DateTimeFormat("el-GR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  // Servers (Vercel, containers) run in UTC; show Greek time everywhere.
  timeZone: "Europe/Athens",
});

// Accepts number, string or Prisma Decimal (Number() handles all three).
export function formatPrice(value: unknown) {
  return priceFormat.format(Number(value));
}

export function formatDate(date: Date | string) {
  return dateFormat.format(new Date(date));
}

export function stars(rating: number) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}
