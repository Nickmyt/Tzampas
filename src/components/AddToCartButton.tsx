"use client";

import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";

export default function AddToCartButton({
  listingId,
  label = "Προσθήκη στο καλάθι",
  goToCart = false,
  className = "",
}: {
  listingId: string;
  label?: string;
  goToCart?: boolean;
  className?: string;
}) {
  const { status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    if (status !== "authenticated") {
      router.push(`/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setLoading(true);
    try {
      await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId, quantity: 1 }),
      });
      if (goToCart) {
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
