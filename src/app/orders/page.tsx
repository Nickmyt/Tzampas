import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/format";
import { computeOrderStatus, STATUS_LABEL } from "@/lib/orderStatus";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/orders");

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="mb-4 text-xl font-bold text-gray-800">Οι παραγγελίες μου</h1>

      {orders.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-10 text-center">
          <p className="text-gray-500">Δεν έχεις κάνει ακόμα καμία παραγγελία.</p>
          <Link href="/" className="mt-3 inline-block text-brand hover:underline">
            Ξεκίνα ψώνια
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => {
            const status = computeOrderStatus(o.createdAt);
            return (
              <Link
                key={o.id}
                href={`/orders/${o.id}`}
                className="block rounded-lg border border-gray-200 bg-white p-4 hover:border-brand"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs text-gray-400">#{o.id.slice(-8)}</p>
                    <p className="text-sm text-gray-500">{formatDate(o.createdAt)}</p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-brand">
                    {STATUS_LABEL[status]}
                  </span>
                  <span className="font-bold text-gray-900">{formatPrice(o.total)}</span>
                </div>
                <p className="mt-2 line-clamp-1 text-sm text-gray-600">
                  {o.items.map((it) => it.productNameSnapshot).join(", ")}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
