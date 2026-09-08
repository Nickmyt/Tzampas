import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ConfirmationPage({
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

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl">
        🎉
      </div>
      <h1 className="text-2xl font-extrabold text-gray-900">
        Η παραγγελία σου επιβεβαιώθηκε!
      </h1>
      <p className="mt-2 text-gray-600">
        Αριθμός παραγγελίας <span className="font-mono font-semibold">{order.id}</span>
      </p>
      <p className="mt-1 text-sm text-gray-500">
        (Καμία πραγματική χρέωση δεν έγινε — απόλαυσε το dopamine hit δωρεάν 🙂)
      </p>

      <div className="mt-8 rounded-lg border border-gray-200 bg-white p-4 text-left">
        <ul className="space-y-2 text-sm text-gray-600">
          {order.items.map((it) => (
            <li key={it.id} className="flex justify-between">
              <span>
                {it.quantity}× {it.productNameSnapshot}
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

      <div className="mt-8 flex justify-center gap-3">
        <Link
          href={`/orders/${order.id}`}
          className="rounded-md bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
        >
          Παρακολούθηση παραγγελίας
        </Link>
        <Link
          href="/"
          className="rounded-md border border-gray-300 px-5 py-2.5 text-sm font-bold text-gray-700 hover:bg-gray-50"
        >
          Συνέχισε τα ψώνια
        </Link>
      </div>
    </div>
  );
}
