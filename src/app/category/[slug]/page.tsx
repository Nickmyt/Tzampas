import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import { toProductCard } from "@/lib/productCard";

export const dynamic = "force-dynamic";

function brandOf(name: string) {
  return name.split(" ")[0];
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;

  const category = await prisma.category.findUnique({
    where: { slug },
    include: { children: true, parent: true },
  });

  if (!category) notFound();

  const categoryIds =
    category.children.length > 0
      ? category.children.map((c) => c.id)
      : [category.id];

  const products = await prisma.product.findMany({
    where: { categoryId: { in: categoryIds } },
    include: { listings: true },
  });

  let cards = products.map((p) => ({ ...toProductCard(p), brand: brandOf(p.name) }));

  const brands = Array.from(new Set(cards.map((c) => c.brand))).sort();

  const selectedBrands = sp.brand
    ? Array.isArray(sp.brand)
      ? sp.brand
      : [sp.brand]
    : [];
  if (selectedBrands.length > 0) {
    cards = cards.filter((c) => selectedBrands.includes(c.brand));
  }

  const minPrice = sp.min ? parseFloat(sp.min as string) : undefined;
  const maxPrice = sp.max ? parseFloat(sp.max as string) : undefined;
  if (minPrice != null) cards = cards.filter((c) => c.cheapestPrice >= minPrice);
  if (maxPrice != null) cards = cards.filter((c) => c.cheapestPrice <= maxPrice);

  const sort = (sp.sort as string) ?? "popular";
  cards = [...cards].sort((a, b) => {
    if (sort === "price_asc") return a.cheapestPrice - b.cheapestPrice;
    if (sort === "price_desc") return b.cheapestPrice - a.cheapestPrice;
    if (sort === "rating") return b.avgRating - a.avgRating;
    return b.reviewCount - a.reviewCount;
  });

  function buildQuery(overrides: Record<string, string | undefined>) {
    const params = new URLSearchParams();
    selectedBrands.forEach((b) => params.append("brand", b));
    if (minPrice != null) params.set("min", String(minPrice));
    if (maxPrice != null) params.set("max", String(maxPrice));
    params.set("sort", sort);
    for (const [k, v] of Object.entries(overrides)) {
      if (v === undefined) params.delete(k);
      else params.set(k, v);
    }
    return `?${params.toString()}`;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <nav className="mb-4 text-sm text-gray-500">
        <Link href="/" className="hover:text-brand">
          Αρχική
        </Link>{" "}
        /{" "}
        {category.parent ? (
          <>
            <Link href={`/category/${category.parent.slug}`} className="hover:text-brand">
              {category.parent.name}
            </Link>{" "}
            /{" "}
          </>
        ) : null}
        <span className="text-gray-700">{category.name}</span>
      </nav>

      <h1 className="mb-4 text-xl font-bold text-gray-800">{category.name}</h1>

      {category.children.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {category.children.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className="rounded-full border border-gray-300 bg-white px-3 py-1 text-sm text-gray-700 hover:border-brand hover:text-brand"
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-6 md:flex-row">
        <aside className="w-full shrink-0 md:w-56">
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <h3 className="mb-2 text-sm font-bold text-gray-700">Μάρκα</h3>
            <ul className="space-y-1 text-sm">
              {brands.map((b) => {
                const active = selectedBrands.includes(b);
                const next = active
                  ? selectedBrands.filter((x) => x !== b)
                  : [...selectedBrands, b];
                const params = new URLSearchParams();
                next.forEach((n) => params.append("brand", n));
                if (minPrice != null) params.set("min", String(minPrice));
                if (maxPrice != null) params.set("max", String(maxPrice));
                params.set("sort", sort);
                return (
                  <li key={b}>
                    <Link
                      href={`?${params.toString()}`}
                      className={`flex items-center gap-2 ${active ? "font-semibold text-brand" : "text-gray-600"}`}
                    >
                      <span
                        className={`h-3.5 w-3.5 rounded border ${active ? "border-brand bg-brand" : "border-gray-300"}`}
                      />
                      {b}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        <div className="flex-1">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-gray-500">{cards.length} προϊόντα</p>
            <div className="flex gap-1 text-sm">
              {[
                ["popular", "Δημοφιλή"],
                ["price_asc", "Φθηνότερα"],
                ["price_desc", "Ακριβότερα"],
                ["rating", "Καλύτερη βαθμολογία"],
              ].map(([value, label]) => (
                <Link
                  key={value}
                  href={buildQuery({ sort: value })}
                  className={`rounded-md px-3 py-1.5 ${sort === value ? "bg-brand text-white" : "bg-white text-gray-600 border border-gray-200"}`}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {cards.length === 0 ? (
            <p className="rounded-lg border border-gray-200 bg-white p-8 text-center text-gray-500">
              Δεν βρέθηκαν προϊόντα με αυτά τα φίλτρα.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {cards.map((c) => (
                <ProductCard key={c.slug} product={c} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
