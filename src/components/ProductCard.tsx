import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/format";

export type ProductCardData = {
  slug: string;
  name: string;
  imageUrl: string;
  avgRating: number;
  reviewCount: number;
  cheapestPrice: number;
  wasPrice: number | null;
  sellerCount: number;
};

export default function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <Link
      href={`/product/${product.slug}`}
      className="flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white transition hover:shadow-lg"
    >
      <div className="relative aspect-square bg-gray-50">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 20vw"
          className="object-cover"
        />
        {product.wasPrice && (
          <span className="absolute left-2 top-2 rounded bg-accent px-2 py-0.5 text-xs font-bold text-white">
            Μείωση τιμής
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="line-clamp-2 min-h-10 text-sm text-gray-800">{product.name}</p>
        {product.reviewCount > 0 && (
          <p className="text-xs text-gray-500">
            {"★".repeat(Math.round(product.avgRating))}
            {"☆".repeat(5 - Math.round(product.avgRating))}{" "}
            <span>({product.reviewCount})</span>
          </p>
        )}
        <div className="mt-auto pt-2">
          {product.wasPrice && (
            <span className="mr-2 text-xs text-gray-400 line-through">
              {formatPrice(product.wasPrice)}
            </span>
          )}
          <span className="text-lg font-bold text-brand">
            από {formatPrice(product.cheapestPrice)}
          </span>
          <p className="text-xs text-gray-500">
            σε {product.sellerCount} {product.sellerCount === 1 ? "κατάστημα" : "καταστήματα"}
          </p>
        </div>
      </div>
    </Link>
  );
}
