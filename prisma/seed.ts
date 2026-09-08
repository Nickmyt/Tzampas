import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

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

const REVIEW_POOL: Record<"good" | "mid" | "bad", string[]> = {
  good: [
    "Άψογη ποιότητα, ήρθε γρήγορα και όπως στην περιγραφή.",
    "Το αγόρασα και δεν το μετάνιωσα, το προτείνω ανεπιφύλακτα.",
    "Πολύ καλή σχέση ποιότητας-τιμής, θα το ξαναγόραζα.",
    "Λειτουργεί τέλεια, καμία παράπονο μέχρι στιγμής.",
    "Ξεπέρασε τις προσδοκίες μου, εξαιρετική επιλογή.",
  ],
  mid: [
    "Καλό προϊόν αλλά η συσκευασία ήταν λίγο ταλαιπωρημένη.",
    "Κάνει τη δουλειά του, τίποτα εντυπωσιακό.",
    "Εντάξει για την τιμή του, περίμενα λίγο καλύτερη ποιότητα.",
    "Η παράδοση καθυστέρησε μία μέρα αλλά το προϊόν είναι ok.",
  ],
  bad: [
    "Δεν ανταποκρίνεται πλήρως στην περιγραφή, μέτρια εμπειρία.",
    "Περίμενα κάτι καλύτερο για αυτή την τιμή.",
  ],
};

type SpecTemplate = () => Record<string, string>;

type ProductTemplate = {
  brand: string;
  modelPool: string[];
  specs: SpecTemplate;
  priceRange: [number, number];
};

type CategoryDef = {
  name: string;
  slug: string;
  children: {
    name: string;
    slug: string;
    templates: ProductTemplate[];
    countPerBrand: number;
  }[];
};

const CATEGORIES: CategoryDef[] = [
  {
    name: "Τηλέφωνα & Tablets",
    slug: "tilefona-tablets",
    children: [
      {
        name: "Smartphones",
        slug: "smartphones",
        countPerBrand: 4,
        templates: [
          {
            brand: "Samsung",
            modelPool: ["Galaxy A55 5G", "Galaxy S24", "Galaxy S24 Ultra", "Galaxy A35", "Galaxy Z Flip6"],
            priceRange: [259, 1399],
            specs: () => ({
              "Οθόνη": pick(["6.1\"", "6.4\"", "6.6\"", "6.7\""]),
              "Μνήμη": pick(["128GB", "256GB", "512GB"]),
              "RAM": pick(["6GB", "8GB", "12GB"]),
              "Κάμερα": pick(["50MP", "108MP", "200MP"]),
            }),
          },
          {
            brand: "Apple",
            modelPool: ["iPhone 15", "iPhone 15 Pro", "iPhone 15 Pro Max", "iPhone 14", "iPhone SE"],
            priceRange: [479, 1699],
            specs: () => ({
              "Οθόνη": pick(["6.1\"", "6.7\""]),
              "Μνήμη": pick(["128GB", "256GB", "512GB"]),
              "Chip": pick(["A16 Bionic", "A17 Pro"]),
              "Κάμερα": pick(["12MP", "48MP"]),
            }),
          },
          {
            brand: "Xiaomi",
            modelPool: ["Redmi Note 13", "Redmi Note 13 Pro", "Poco X6", "Xiaomi 14"],
            priceRange: [169, 899],
            specs: () => ({
              "Οθόνη": pick(["6.5\"", "6.67\""]),
              "Μνήμη": pick(["128GB", "256GB"]),
              "RAM": pick(["6GB", "8GB", "12GB"]),
              "Μπαταρία": pick(["5000mAh", "5100mAh"]),
            }),
          },
        ],
      },
      {
        name: "Tablets",
        slug: "tablets",
        countPerBrand: 3,
        templates: [
          {
            brand: "Apple",
            modelPool: ["iPad 10th Gen", "iPad Air", "iPad Pro 11\""],
            priceRange: [429, 1299],
            specs: () => ({
              "Οθόνη": pick(["10.9\"", "11\"", "12.9\""]),
              "Μνήμη": pick(["64GB", "256GB", "512GB"]),
              "Συνδεσιμότητα": pick(["Wi-Fi", "Wi-Fi + Cellular"]),
            }),
          },
          {
            brand: "Samsung",
            modelPool: ["Galaxy Tab A9", "Galaxy Tab S9", "Galaxy Tab S9 FE"],
            priceRange: [189, 899],
            specs: () => ({
              "Οθόνη": pick(["8.7\"", "10.9\"", "11\""]),
              "Μνήμη": pick(["64GB", "128GB", "256GB"]),
              "RAM": pick(["4GB", "8GB"]),
            }),
          },
        ],
      },
    ],
  },
  {
    name: "Υπολογιστές & Laptops",
    slug: "ypologistes-laptops",
    children: [
      {
        name: "Laptops",
        slug: "laptops",
        countPerBrand: 4,
        templates: [
          {
            brand: "Lenovo",
            modelPool: ["IdeaPad Slim 3", "ThinkPad E14", "Legion 5", "Yoga 7"],
            priceRange: [449, 1699],
            specs: () => ({
              "Οθόνη": pick(["14\"", "15.6\"", "16\""]),
              "Επεξεργαστής": pick(["Intel Core i5", "Intel Core i7", "AMD Ryzen 5", "AMD Ryzen 7"]),
              "RAM": pick(["8GB", "16GB", "32GB"]),
              "Δίσκος": pick(["256GB SSD", "512GB SSD", "1TB SSD"]),
            }),
          },
          {
            brand: "ASUS",
            modelPool: ["Vivobook 15", "ROG Strix G16", "Zenbook 14", "TUF Gaming A15"],
            priceRange: [499, 1899],
            specs: () => ({
              "Οθόνη": pick(["14\"", "15.6\"", "16\""]),
              "Επεξεργαστής": pick(["Intel Core i5", "Intel Core i7", "AMD Ryzen 7"]),
              "RAM": pick(["8GB", "16GB", "32GB"]),
              "GPU": pick(["Intel Iris Xe", "RTX 4050", "RTX 4060"]),
            }),
          },
          {
            brand: "Apple",
            modelPool: ["MacBook Air M2", "MacBook Air M3", "MacBook Pro 14\""],
            priceRange: [1149, 2599],
            specs: () => ({
              "Οθόνη": pick(["13.6\"", "14.2\""]),
              "Chip": pick(["Apple M2", "Apple M3", "Apple M3 Pro"]),
              "RAM": pick(["8GB", "16GB", "18GB"]),
              "Δίσκος": pick(["256GB SSD", "512GB SSD", "1TB SSD"]),
            }),
          },
        ],
      },
      {
        name: "Οθόνες",
        slug: "othones",
        countPerBrand: 3,
        templates: [
          {
            brand: "LG",
            modelPool: ["24MP400", "27GP850", "34WP65C UltraWide"],
            priceRange: [119, 449],
            specs: () => ({
              "Μέγεθος": pick(["24\"", "27\"", "34\""]),
              "Ανάλυση": pick(["Full HD", "2K QHD", "UltraWide QHD"]),
              "Refresh Rate": pick(["75Hz", "144Hz", "165Hz"]),
            }),
          },
        ],
      },
    ],
  },
  {
    name: "Τηλεοράσεις & Ήχος",
    slug: "tileoraseis-ihos",
    children: [
      {
        name: "Τηλεοράσεις",
        slug: "tileoraseis",
        countPerBrand: 4,
        templates: [
          {
            brand: "Samsung",
            modelPool: ["Crystal UHD CU7000", "QLED Q60C", "Neo QLED QN85C"],
            priceRange: [349, 1899],
            specs: () => ({
              "Μέγεθος": pick(["43\"", "50\"", "55\"", "65\""]),
              "Ανάλυση": pick(["4K UHD", "8K"]),
              "Smart TV": "Tizen OS",
            }),
          },
          {
            brand: "LG",
            modelPool: ["UR78 4K", "QNED80", "OLED C3"],
            priceRange: [399, 2199],
            specs: () => ({
              "Μέγεθος": pick(["43\"", "50\"", "55\"", "65\"", "77\""]),
              "Ανάλυση": pick(["4K UHD", "4K OLED"]),
              "Smart TV": "webOS",
            }),
          },
        ],
      },
      {
        name: "Ηχεία & Soundbars",
        slug: "ihia-soundbars",
        countPerBrand: 3,
        templates: [
          {
            brand: "JBL",
            modelPool: ["Flip 6", "Charge 5", "Bar 300"],
            priceRange: [89, 399],
            specs: () => ({
              "Τύπος": pick(["Φορητό Ηχείο", "Soundbar"]),
              "Ισχύς": pick(["20W", "40W", "300W"]),
              "Bluetooth": "Ναι",
            }),
          },
        ],
      },
    ],
  },
  {
    name: "Οικιακές Συσκευές",
    slug: "oikiakes-syskeves",
    children: [
      {
        name: "Πλυντήρια",
        slug: "plyntiria",
        countPerBrand: 3,
        templates: [
          {
            brand: "Bosch",
            modelPool: ["WAN282X1", "Serie 6 WGG254Z0GR"],
            priceRange: [329, 699],
            specs: () => ({
              "Χωρητικότητα": pick(["7kg", "8kg", "9kg"]),
              "Ενεργειακή κλάση": pick(["A", "B", "C"]),
              "Στροφές": pick(["1000", "1200", "1400"]),
            }),
          },
          {
            brand: "Samsung",
            modelPool: ["WW80T4020EE", "WW90T4540AE"],
            priceRange: [299, 649],
            specs: () => ({
              "Χωρητικότητα": pick(["8kg", "9kg"]),
              "Ενεργειακή κλάση": pick(["A", "B"]),
              "Στροφές": pick(["1200", "1400"]),
            }),
          },
        ],
      },
      {
        name: "Ψυγεία",
        slug: "psygeia",
        countPerBrand: 3,
        templates: [
          {
            brand: "Pitsos",
            modelPool: ["PKNT51NLFA", "PKNT56NLFA"],
            priceRange: [389, 799],
            specs: () => ({
              "Τύπος": "No Frost",
              "Ενεργειακή κλάση": pick(["A+", "A++", "E"]),
              "Ύψος": pick(["185cm", "200cm"]),
            }),
          },
        ],
      },
    ],
  },
  {
    name: "Gaming",
    slug: "gaming",
    children: [
      {
        name: "Κονσόλες",
        slug: "konsoles",
        countPerBrand: 2,
        templates: [
          {
            brand: "Sony",
            modelPool: ["PlayStation 5", "PlayStation 5 Slim Digital"],
            priceRange: [399, 549],
            specs: () => ({
              "Αποθηκευτικός χώρος": pick(["825GB", "1TB"]),
              "Ανάλυση": "4K",
            }),
          },
          {
            brand: "Microsoft",
            modelPool: ["Xbox Series S", "Xbox Series X"],
            priceRange: [299, 549],
            specs: () => ({
              "Αποθηκευτικός χώρος": pick(["512GB", "1TB"]),
              "Ανάλυση": "4K",
            }),
          },
        ],
      },
      {
        name: "Gaming Laptops",
        slug: "gaming-laptops",
        countPerBrand: 3,
        templates: [
          {
            brand: "ASUS",
            modelPool: ["ROG Strix G16", "TUF Gaming F15"],
            priceRange: [999, 2299],
            specs: () => ({
              "Επεξεργαστής": pick(["Intel Core i7", "Intel Core i9"]),
              "GPU": pick(["RTX 4060", "RTX 4070"]),
              "RAM": pick(["16GB", "32GB"]),
            }),
          },
        ],
      },
    ],
  },
  {
    name: "Μόδα",
    slug: "moda",
    children: [
      {
        name: "Ανδρικά Sneakers",
        slug: "andrika-sneakers",
        countPerBrand: 4,
        templates: [
          {
            brand: "Nike",
            modelPool: ["Air Max 270", "Revolution 6", "Air Force 1"],
            priceRange: [59, 179],
            specs: () => ({
              "Χρώμα": pick(["Μαύρο", "Λευκό", "Μπλε", "Γκρι"]),
              "Υλικό": pick(["Ύφασμα/Δέρμα", "Mesh"]),
            }),
          },
          {
            brand: "Adidas",
            modelPool: ["Runfalcon 3", "Grand Court", "Ultraboost"],
            priceRange: [45, 189],
            specs: () => ({
              "Χρώμα": pick(["Μαύρο", "Λευκό", "Ναυτικό μπλε"]),
              "Υλικό": pick(["Ύφασμα", "Δέρμα"]),
            }),
          },
        ],
      },
    ],
  },
  {
    name: "Σπίτι & Κήπος",
    slug: "spiti-kipos",
    children: [
      {
        name: "Έπιπλα Καθιστικού",
        slug: "epipla-kathistikou",
        countPerBrand: 3,
        templates: [
          {
            brand: "HomeStyle",
            modelPool: ["Καναπές 3θέσιος Γκρι", "Τραπεζάκι Σαλονιού Ξύλινο", "Βιβλιοθήκη Λευκή"],
            priceRange: [59, 499],
            specs: () => ({
              "Υλικό": pick(["Ξύλο", "Ύφασμα", "MDF"]),
              "Χρώμα": pick(["Γκρι", "Λευκό", "Καφέ"]),
            }),
          },
        ],
      },
    ],
  },
  {
    name: "Αθλητισμός",
    slug: "athlitismos",
    children: [
      {
        name: "Ποδήλατα",
        slug: "podilata",
        countPerBrand: 3,
        templates: [
          {
            brand: "Orient Bikes",
            modelPool: ["Mountain 26\"", "City Comfort 28\"", "Trail Pro 27.5\""],
            priceRange: [179, 549],
            specs: () => ({
              "Μέγεθος τροχού": pick(["26\"", "27.5\"", "28\""]),
              "Ταχύτητες": pick(["18", "21", "24"]),
            }),
          },
        ],
      },
    ],
  },
];

async function main() {
  console.log("Seeding database...");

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

  let productCount = 0;

  for (const cat of CATEGORIES) {
    const parent = await prisma.category.create({
      data: { name: cat.name, slug: cat.slug },
    });

    for (const child of cat.children) {
      const childCat = await prisma.category.create({
        data: { name: child.name, slug: child.slug, parentId: parent.id },
      });

      for (const tmpl of child.templates) {
        const models = pickN(
          tmpl.modelPool,
          Math.min(child.countPerBrand, tmpl.modelPool.length)
        );

        for (const model of models) {
          const name = `${tmpl.brand} ${model}`;
          const slug = `${slugify(name)}-${productCount}`;
          const [minP, maxP] = tmpl.priceRange;
          const basePrice = randInt(minP, maxP);

          const reviewCount = randInt(3, 8);
          let ratingSum = 0;
          const reviewsData = Array.from({ length: reviewCount }).map(() => {
            const tier = pick(["good", "good", "good", "mid", "bad"] as const);
            const rating = tier === "good" ? randInt(4, 5) : tier === "mid" ? 3 : randInt(1, 2);
            ratingSum += rating;
            return {
              authorName: pick([
                "Γιώργος Π.", "Μαρία Κ.", "Νίκος Δ.", "Ελένη Σ.", "Κώστας Λ.",
                "Άννα Μ.", "Δημήτρης Β.", "Σοφία Ρ.", "Παναγιώτης Ν.", "Χριστίνα Τ.",
              ]),
              rating,
              body: pick(REVIEW_POOL[tier]),
              createdAt: new Date(Date.now() - randInt(1, 300) * 86400000),
            };
          });
          const avgRating = Math.round((ratingSum / reviewCount) * 10) / 10;

          const product = await prisma.product.create({
            data: {
              name,
              slug,
              categoryId: childCat.id,
              description: `${name} — αυθεντικό προϊόν, διαθέσιμο από πολλαπλά καταστήματα με σύγκριση τιμών.`,
              specs: tmpl.specs(),
              imageUrl: `https://picsum.photos/seed/${slug}/600/600`,
              avgRating,
              reviewCount,
              reviews: { create: reviewsData },
            },
          });

          const numSellers = randInt(2, 6);
          const chosenSellers = pickN(sellers, numSellers).sort(
            () => rand() - 0.5
          );
          const hasDrop = rand() < 0.2;

          for (let i = 0; i < chosenSellers.length; i++) {
            const variance = 1 + (i * 0.02 + rand() * 0.05);
            const price = Math.round(basePrice * variance * 100) / 100;
            const wasPrice =
              hasDrop && i === 0
                ? Math.round(price * (1.1 + rand() * 0.15) * 100) / 100
                : null;

            await prisma.listing.create({
              data: {
                productId: product.id,
                sellerId: chosenSellers[i].id,
                price,
                wasPrice,
                shippingCost: pick([0, 0, 2.9, 3.9, 4.9]),
                etaDays: randInt(1, 5),
                inStock: rand() > 0.08,
              },
            });
          }

          productCount++;
        }
      }
    }
  }

  console.log(`Seeded ${productCount} products across ${CATEGORIES.length} top-level categories.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
