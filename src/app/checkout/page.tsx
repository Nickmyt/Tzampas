import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import CheckoutForm from "@/components/CheckoutForm";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/checkout");

  const items = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: { listing: { include: { product: true, seller: true } } },
  });

  if (items.length === 0) redirect("/cart");

  const subtotal = items.reduce(
    (sum, it) => sum + Number(it.listing.price) * it.quantity,
    0
  );
  const shipping = items.reduce(
    (sum, it) => sum + Number(it.listing.shippingCost),
    0
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="mb-4 text-xl font-bold text-gray-800">Ολοκλήρωση παραγγελίας</h1>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <CheckoutForm />
        </div>
        <div className="h-fit rounded-lg border border-gray-200 bg-white p-4">
          <h2 className="mb-3 font-bold text-gray-800">Η παραγγελία σου</h2>
          <ul className="mb-3 space-y-2 text-sm text-gray-600">
            {items.map((it) => (
              <li key={it.id} className="flex justify-between gap-2">
                <span className="line-clamp-1">
                  {it.quantity}× {it.listing.product.name}
                </span>
                <span className="shrink-0 font-medium text-gray-800">
                  {formatPrice(Number(it.listing.price) * it.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t border-gray-100 pt-2 text-base font-bold text-gray-900">
            <span>Σύνολο</span>
            <span>{formatPrice(subtotal + shipping)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
