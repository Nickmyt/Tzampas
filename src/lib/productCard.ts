import type { ProductCardData } from "@/components/ProductCard";

type ListingLite = {
  price: unknown;
  wasPrice: unknown;
  inStock: boolean;
};

type ProductLite = {
  slug: string;
  name: string;
  imageUrl: string;
  avgRating: number;
  reviewCount: number;
  listings: ListingLite[];
};

export function toProductCard(product: ProductLite): ProductCardData {
  const inStockListings = product.listings.filter((l) => l.inStock);
  const listings = inStockListings.length > 0 ? inStockListings : product.listings;

  const prices = listings.map((l) => Number(l.price));
  const cheapestPrice = Math.min(...prices);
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
