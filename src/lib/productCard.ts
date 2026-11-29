import type { ProductCardData } from "@/components/ProductCard";

// Pass to `listings` in a product query so cards only load the fields they read.
export const cardListingSelect = { select: { price: true, wasPrice: true, inStock: true } } as const;

type ProductLite = {
  slug: string;
  name: string;
  imageUrl: string;
  avgRating: number;
  reviewCount: number;
  listings: { price: unknown; wasPrice: unknown; inStock: boolean }[];
};

export function toProductCard(product: ProductLite): ProductCardData {
  const inStockListings = product.listings.filter((l) => l.inStock);
  const listings = inStockListings.length > 0 ? inStockListings : product.listings;

  const cheapestPrice = Math.min(...listings.map((l) => Number(l.price)));
  const dropListing = listings.find((l) => l.wasPrice != null);

  return {
    slug: product.slug,
    name: product.name,
    imageUrl: product.imageUrl,
    avgRating: product.avgRating,
    reviewCount: product.reviewCount,
    cheapestPrice,
    wasPrice: dropListing ? Number(dropListing.wasPrice) : null,
    sellerCount: product.listings.length,
  };
}
