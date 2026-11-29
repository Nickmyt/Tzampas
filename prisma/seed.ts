import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Only the DummyJSON fields this seed reads.
type DummyProduct = {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  stock: number;
  brand?: string;
  sku: string;
  weight: number;
  dimensions: { width: number; height: number; depth: number };
  warrantyInformation: string;
  shippingInformation: string;
  returnPolicy: string;
  thumbnail: string;
  reviews: { rating: number; comment: string; date: string; reviewerName: string }[];
};

async function dummy<T>(path: string): Promise<T> {
  const res = await fetch(`https://dummyjson.com${path}`);
  if (!res.ok) throw new Error(`DummyJSON ${path} failed: ${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

// Deterministic-ish RNG so seed data looks the same across re-runs in dev.
let seed = 42;
function rand() {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
}
function pick<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}
function pickN<T>(arr: T[], n: number): T[] {
  const copy = [...arr];
  const out: T[] = [];
  for (let i = 0; i < n && copy.length > 0; i++) {
    const idx = Math.floor(rand() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}
function randInt(min: number, max: number) {
  return Math.floor(rand() * (max - min + 1)) + min;
}
function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const SELLERS = [
  "ElectroLand", "ByteStore", "HomeMarket", "TechNest", "GadgetHub",
  "ShopPoint", "MegaGoods", "PriceNest", "QuickBuy", "SmartCart",
  "DealZone", "UrbanTech", "FastShop", "ValueMart", "PrimeGoods",
  "KaladiTech", "AgoraDeals", "NestoShop",
];

// Top-level Greek categories, keyed by slug.
const PARENTS: Record<string, string> = {
  "tilefona-tablets": "Τηλέφωνα & Tablets",
  "ypologistes-laptops": "Υπολογιστές & Laptops",
  "omorfia-ygeia": "Ομορφιά & Υγεία",
  "spiti-kouzina": "Σπίτι & Κουζίνα",
  "andriki-moda": "Ανδρική Μόδα",
  "gynaikeia-moda": "Γυναικεία Μόδα",
  "athlitismos": "Αθλητισμός",
  "oximata": "Οχήματα",
  "diafora": "Διάφορα",
};

// DummyJSON category slug -> [parent slug, Greek name]. Unknown categories land in "diafora".
const CHILDREN: Record<string, [string, string]> = {
  smartphones: ["tilefona-tablets", "Smartphones"],
  tablets: ["tilefona-tablets", "Tablets"],
  "mobile-accessories": ["tilefona-tablets", "Αξεσουάρ Κινητών"],
  laptops: ["ypologistes-laptops", "Laptops"],
  beauty: ["omorfia-ygeia", "Καλλυντικά"],
  fragrances: ["omorfia-ygeia", "Αρώματα"],
  "skin-care": ["omorfia-ygeia", "Περιποίηση Δέρματος"],
  furniture: ["spiti-kouzina", "Έπιπλα"],
  "home-decoration": ["spiti-kouzina", "Διακόσμηση"],
  "kitchen-accessories": ["spiti-kouzina", "Είδη Κουζίνας"],
  groceries: ["spiti-kouzina", "Σούπερ Μάρκετ"],
  "mens-shirts": ["andriki-moda", "Ανδρικά Πουκάμισα"],
  "mens-shoes": ["andriki-moda", "Ανδρικά Παπούτσια"],
  "mens-watches": ["andriki-moda", "Ανδρικά Ρολόγια"],
  tops: ["gynaikeia-moda", "Μπλούζες"],
  "womens-bags": ["gynaikeia-moda", "Γυναικείες Τσάντες"],
  "womens-dresses": ["gynaikeia-moda", "Φορέματα"],
  "womens-jewellery": ["gynaikeia-moda", "Κοσμήματα"],
  "womens-shoes": ["gynaikeia-moda", "Γυναικεία Παπούτσια"],
  "womens-watches": ["gynaikeia-moda", "Γυναικεία Ρολόγια"],
  sunglasses: ["gynaikeia-moda", "Γυαλιά Ηλίου"],
  "sports-accessories": ["athlitismos", "Αθλητικά Είδη"],
  motorcycle: ["oximata", "Μοτοσυκλέτες"],
  vehicle: ["oximata", "Αυτοκίνητα"],
};

async function main() {
  const orders = await prisma.order.count();
  if (orders > 0 && process.env.SEED_FORCE !== "1") {
    throw new Error(
      `Refusing to seed: ${orders} orders would be wiped. Re-run with SEED_FORCE=1 to wipe them.`
    );
  }

  console.log("Seeding database from DummyJSON...");

  // Fetch everything first so a network failure doesn't leave a wiped DB.
  const dummyCategories = await dummy<string[]>("/products/category-list");
  const byCategory = await Promise.all(
    dummyCategories.map(async (slug) => ({
      slug,
      products: (
        await dummy<{ products: DummyProduct[] }>(
          `/products/category/${encodeURIComponent(slug)}`
        )
      ).products,
    }))
  );

  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.review.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.seller.deleteMany();

  const sellers = await Promise.all(
    SELLERS.map((name) => prisma.seller.create({ data: { name } }))
  );

  const parentIds = new Map<string, string>();
  let productCount = 0;

  for (const { slug, products } of byCategory) {
    const [parentSlug, childName] = CHILDREN[slug] ?? ["diafora", slug];

    let parentId = parentIds.get(parentSlug);
    if (!parentId) {
      parentId = (
        await prisma.category.create({ data: { name: PARENTS[parentSlug], slug: parentSlug } })
      ).id;
      parentIds.set(parentSlug, parentId);
    }

    const childCat = await prisma.category.create({
      data: { name: childName, slug, parentId },
    });

    for (const p of products) {
      const reviewCount = p.reviews.length;
      const avgRating = reviewCount
        ? Math.round((p.reviews.reduce((s, r) => s + r.rating, 0) / reviewCount) * 10) / 10
        : 0;

      const product = await prisma.product.create({
        data: {
          name: p.title,
          slug: `${slugify(p.title)}-${p.id}`,
          categoryId: childCat.id,
          description: p.description,
          specs: {
            ...(p.brand && { "Μάρκα": p.brand }),
            SKU: p.sku,
            "Βάρος": `${p.weight} kg`,
            "Διαστάσεις": `${p.dimensions.width} × ${p.dimensions.height} × ${p.dimensions.depth} cm`,
            "Εγγύηση": p.warrantyInformation,
            "Αποστολή": p.shippingInformation,
            "Επιστροφές": p.returnPolicy,
          },
          imageUrl: p.thumbnail,
          avgRating,
          reviewCount,
          reviews: {
            create: p.reviews.map((r) => ({
              authorName: r.reviewerName,
              rating: r.rating,
              body: r.comment,
              createdAt: new Date(r.date),
            })),
          },
        },
      });

      const chosenSellers = pickN(sellers, randInt(2, 6));
      const hasDrop = p.discountPercentage >= 10;

      for (let i = 0; i < chosenSellers.length; i++) {
        const variance = 1 + (i * 0.02 + rand() * 0.05);
        const price = Math.round(p.price * variance * 100) / 100;
        const wasPrice =
          hasDrop && i === 0
            ? Math.round((price / (1 - p.discountPercentage / 100)) * 100) / 100
            : null;

        await prisma.listing.create({
          data: {
            productId: product.id,
            sellerId: chosenSellers[i].id,
            price,
            wasPrice,
            shippingCost: pick([0, 0, 2.9, 3.9, 4.9]),
            etaDays: randInt(1, 5),
            inStock: p.stock > 0 && rand() > 0.08,
          },
        });
      }

      productCount++;
    }
  }

  console.log(`Seeded ${productCount} products across ${parentIds.size} top-level categories.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
