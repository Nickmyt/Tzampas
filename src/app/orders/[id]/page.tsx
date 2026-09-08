import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/format";
import { computeOrderStatus, STATUS_LABEL, STATUS_STEPS } from "@/lib/orderStatus";
import AutoRefresh from "@/components/AutoRefresh";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order || order.userId !== session.user.id) notFound();

  const status = computeOrderStatus(order.createdAt);
  const stepIndex = STATUS_STEPS.indexOf(status);
  const address = order.shippingAddress as {
    fullName: string;
    street: string;
    city: string;
    postalCode: string;
    phone: string;
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <AutoRefresh enabled={status !== "DELIVERED"} />

      <h1 className="mb-1 text-xl font-bold text-gray-800">
        Παραγγελία #{order.id.slice(-8)}
      </h1>
      <p className="mb-6 text-sm text-gray-500">{formatDate(order.createdAt)}</p>

      <div className="mb-8 rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex items-center">
          {STATUS_STEPS.map((step, i) => (
            <div key={step} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center text-center">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                    i <= stepIndex ? "bg-brand text-white" : "bg-gray-200 text-gray-400"
                  }`}
                >
                  {i + 1}
                </div>
                <p
                  className={`mt-2 whitespace-nowrap text-xs ${i <= stepIndex ? "font-semibold text-brand" : "text-gray-400"}`}
                >
                  {STATUS_LABEL[step]}
                </p>
              </div>
              {i < STATUS_STEPS.length - 1 && (
                <div
                  className={`mx-2 mb-5 h-0.5 flex-1 ${i < stepIndex ? "bg-brand" : "bg-gray-200"}`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="mb-2 font-bold text-gray-800">Προϊόντα</h2>
        <ul className="space-y-2 text-sm text-gray-600">
          {order.items.map((it) => (
            <li key={it.id} className="flex justify-between">
              <span>
                {it.quantity}× {it.productNameSnapshot}{" "}
                <span className="text-gray-400">({it.sellerNameSnapshot})</span>
              </span>
              <span className="font-medium text-gray-800">
                {formatPrice(Number(it.priceSnapshot) * it.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-gray-100 pt-2 font-bold text-gray-900">
          <span>Σύνολο</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="mb-2 font-bold text-gray-800">Διεύθυνση αποστολής</h2>
        <p className="text-sm text-gray-600">
          {address.fullName}
          <br />
          {address.street}, {address.city} {address.postalCode}
          <br />
          {address.phone}
        </p>
      </div>
    </div>
  );
}
