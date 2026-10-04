import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/format";
import AddToCartButton from "@/components/AddToCartButton";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: { include: { parent: true } },
      listings: { include: { seller: true } },
      reviews: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!product) notFound();

  const listings = [...product.listings].sort((a, b) => Number(a.price) - Number(b.price));
  const cheapest = listings.find((l) => l.inStock);
  const specs = product.specs as Record<string, string>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <nav className="mb-4 text-sm text-gray-500">
        <Link href="/" className="hover:text-brand">
          Αρχική
        </Link>{" "}
        /{" "}
        {product.category.parent && (
          <>
            <Link href={`/category/${product.category.parent.slug}`} className="hover:text-brand">
              {product.category.parent.name}
            </Link>{" "}
            /{" "}
          </>
        )}
        <Link href={`/category/${product.category.slug}`} className="hover:text-brand">
          {product.category.name}
        </Link>
      </nav>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-lg border border-gray-200 bg-white">
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            sizes="(max-width: 768px) 100vw, 50vw"
            loading="eager"
          />
        </div>

        <div>
          <h1 className="text-xl font-bold text-gray-900">{product.name}</h1>
          {product.reviewCount > 0 && (
            <p className="mt-1 text-sm text-gray-500">
              {"★".repeat(Math.round(product.avgRating))}
              {"☆".repeat(5 - Math.round(product.avgRating))}{" "}
              {product.avgRating.toFixed(1)} ({product.reviewCount} αξιολογήσεις)
            </p>
          )}

          <p className="mt-4 text-sm text-gray-600">{product.description}</p>

          {cheapest && (
            <div className="mt-6 rounded-lg border border-brand bg-blue-50 p-4">
              <p className="text-sm text-gray-600">Καλύτερη τιμή από</p>
              <p className="text-2xl font-extrabold text-brand">
                {formatPrice(cheapest.price)}
              </p>
              <p className="text-xs text-gray-500">{cheapest.seller.name}</p>
              <AddToCartButton
                listingId={cheapest.id}
                label="Προσθήκη στο καλάθι"
                className="mt-3 w-full rounded-md bg-accent px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-600"
              />
              <AddToCartButton
                listingId={cheapest.id}
                label="Αγόρασε τώρα"
                goToCart
                className="mt-2 w-full rounded-md border border-brand px-4 py-2.5 text-sm font-bold text-brand hover:bg-blue-100"
              />
            </div>
          )}

          <div className="mt-6">
            <h2 className="mb-2 text-sm font-bold text-gray-700">Χαρακτηριστικά</h2>
            <table className="w-full text-sm">
              <tbody>
                {Object.entries(specs).map(([k, v]) => (
                  <tr key={k} className="border-b border-gray-100">
                    <td className="py-1.5 pr-4 text-gray-500">{k}</td>
                    <td className="py-1.5 font-medium text-gray-800">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-bold text-gray-800">
          {listings.length} καταστήματα βρέθηκαν
        </h2>
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          {listings.map((listing) => (
            <div
              key={listing.id}
              className={`flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-4 last:border-0 ${listing.id === cheapest?.id ? "bg-blue-50/50" : ""}`}
            >
              <div>
                <p className="font-semibold text-gray-800">
                  {listing.seller.name}
                  {listing.id === cheapest?.id && (
                    <span className="ml-2 rounded bg-brand px-2 py-0.5 text-xs text-white">
                      Φθηνότερο
                    </span>
                  )}
                </p>
                <p className="text-xs text-gray-500">
                  {listing.inStock ? "Διαθέσιμο" : "Μη διαθέσιμο"} · Παράδοση σε{" "}
                  {listing.etaDays} {listing.etaDays === 1 ? "ημέρα" : "ημέρες"} ·{" "}
                  {Number(listing.shippingCost) === 0
                    ? "Δωρεάν μεταφορικά"
                    : `Μεταφορικά ${formatPrice(listing.shippingCost)}`}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  {listing.wasPrice && (
                    <p className="text-xs text-gray-400 line-through">
                      {formatPrice(listing.wasPrice)}
                    </p>
                  )}
                  <p className="text-lg font-bold text-gray-900">
                    {formatPrice(listing.price)}
                  </p>
                </div>
                {listing.inStock ? (
                  <AddToCartButton listingId={listing.id} label="Καλάθι" />
                ) : (
                  <span className="rounded-md bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-400">
                    Εξαντλήθηκε
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-bold text-gray-800">Αξιολογήσεις</h2>
        {product.reviews.length === 0 ? (
          <p className="text-sm text-gray-500">Δεν υπάρχουν ακόμα αξιολογήσεις.</p>
        ) : (
          <div className="space-y-4">
            {product.reviews.map((r) => (
              <div key={r.id} className="rounded-lg border border-gray-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-gray-800">{r.authorName}</p>
                  <p className="text-xs text-gray-400">{formatDate(r.createdAt)}</p>
                </div>
                <p className="text-sm text-accent">
                  {"★".repeat(r.rating)}
                  {"☆".repeat(5 - r.rating)}
                </p>
                <p className="mt-1 text-sm text-gray-600">{r.body}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
