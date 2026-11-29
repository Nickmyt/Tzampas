import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCategoryTree } from "@/lib/categories";
import ProductCard from "@/components/ProductCard";
import { cardListingSelect, toProductCard } from "@/lib/productCard";

export const dynamic = "force-dynamic";

async function getFeaturedProducts() {
  const products = await prisma.product.findMany({
    take: 12,
    orderBy: { avgRating: "desc" },
    include: { listings: cardListingSelect },
  });
  return products.map(toProductCard);
}

async function getDealProducts() {
  const products = await prisma.product.findMany({
    where: { listings: { some: { wasPrice: { not: null } } } },
    take: 8,
    include: { listings: cardListingSelect },
  });
  return products.map(toProductCard);
}

export default async function HomePage() {
  const [categories, featured, deals] = await Promise.all([
    getCategoryTree(),
    getFeaturedProducts(),
    getDealProducts(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <section className="mb-8 rounded-xl bg-gradient-to-r from-brand to-brand-dark px-6 py-10 text-white sm:px-10">
        <h1 className="text-2xl font-extrabold sm:text-3xl">
          Ψώνισε ό,τι θες. Στα τζάμπα. Κυριολεκτικά.
        </h1>
        <p className="mt-2 max-w-xl text-white/90">
          Σύγκρινε τιμές από δεκάδες φανταστικά καταστήματα, βάλε στο καλάθι,
          ολοκλήρωσε παραγγελία — καμία κάρτα, καμία χρέωση, μόνο η αδρεναλίνη
          του ψωνίσματος.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="mb-3 text-lg font-bold text-gray-800">Κατηγορίες</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-8">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="flex flex-col items-center justify-center rounded-lg border border-gray-200 bg-white p-4 text-center text-sm font-medium text-gray-700 transition hover:border-brand hover:text-brand"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {deals.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-3 text-lg font-bold text-gray-800">
            🔥 Προσφορές
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {deals.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-lg font-bold text-gray-800">
          Δημοφιλή προϊόντα
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
