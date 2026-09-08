import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import CartItemControls from "@/components/CartItemControls";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/cart");

  const items = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: { listing: { include: { product: true, seller: true } } },
    orderBy: { id: "asc" },
  });

  const subtotal = items.reduce(
    (sum, it) => sum + Number(it.listing.price) * it.quantity,
    0
  );
  const shipping = items.reduce(
    (sum, it) => sum + Number(it.listing.shippingCost),
    0
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="mb-4 text-xl font-bold text-gray-800">Καλάθι αγορών</h1>

      {items.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-10 text-center">
          <p className="text-gray-500">Το καλάθι σου είναι άδειο.</p>
          <Link href="/" className="mt-3 inline-block text-brand hover:underline">
            Ξεκίνα ψώνια
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {items.map((it) => (
              <div
                key={it.id}
                className="flex items-center gap-4 rounded-lg border border-gray-200 bg-white p-3"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded bg-gray-50">
                  <Image
                    src={it.listing.product.imageUrl}
                    alt={it.listing.product.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/product/${it.listing.product.slug}`}
                    className="line-clamp-2 text-sm font-medium text-gray-800 hover:text-brand"
                  >
                    {it.listing.product.name}
                  </Link>
                  <p className="text-xs text-gray-500">{it.listing.seller.name}</p>
                  <p className="mt-1 font-bold text-gray-900">
                    {formatPrice(it.listing.price)}
                  </p>
                </div>
                <CartItemControls cartItemId={it.id} quantity={it.quantity} />
              </div>
            ))}
          </div>

          <div className="h-fit rounded-lg border border-gray-200 bg-white p-4">
            <h2 className="mb-3 font-bold text-gray-800">Σύνοψη</h2>
            <div className="flex justify-between text-sm text-gray-600">
              <span>Υποσύνολο</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>Μεταφορικά</span>
              <span>{shipping === 0 ? "Δωρεάν" : formatPrice(shipping)}</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-gray-100 pt-2 text-base font-bold text-gray-900">
              <span>Σύνολο</span>
              <span>{formatPrice(subtotal + shipping)}</span>
            </div>
            <Link
              href="/checkout"
              className="mt-4 block rounded-md bg-accent px-4 py-2.5 text-center text-sm font-bold text-white hover:bg-orange-600"
            >
              Ολοκλήρωση παραγγελίας
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
