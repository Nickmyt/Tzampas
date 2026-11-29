"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AddToCartButton({
  listingId,
  label,
  goToCart = false,
  className = "",
}: {
  listingId: string;
  label: string;
  goToCart?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId, quantity: 1 }),
      });
      // The API is the source of truth for "signed in"; no client session needed.
      if (res.status === 401) {
        router.push(`/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`);
      } else if (goToCart) {
        router.push("/cart");
      } else {
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={className || "rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"}
    >
      {loading ? "..." : label}
    </button>
  );
}
