import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import { cardListingSelect, toProductCard } from "@/lib/productCard";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim().slice(0, 100) ?? "";

  const products = query
    ? await prisma.product.findMany({
        where: { name: { contains: query, mode: "insensitive" } },
        include: { listings: cardListingSelect },
      })
    : [];

  const cards = products.map(toProductCard);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="mb-4 text-xl font-bold text-gray-800">
        Αποτελέσματα για &ldquo;{query}&rdquo;
      </h1>
      {cards.length === 0 ? (
        <p className="rounded-lg border border-gray-200 bg-white p-8 text-center text-gray-500">
          Δεν βρέθηκαν προϊόντα.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {cards.map((c) => (
            <ProductCard key={c.slug} product={c} />
          ))}
        </div>
      )}
    </div>
  );
}
