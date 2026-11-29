"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CartItemControls({
  cartItemId,
  quantity,
}: {
  cartItemId: string;
  quantity: number;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function mutate(init: RequestInit) {
    setLoading(true);
    try {
      await fetch(`/api/cart/${cartItemId}`, init);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  const remove = () => mutate({ method: "DELETE" });
  const setQty = (next: number) =>
    next < 1
      ? remove()
      : mutate({
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity: next }),
        });

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center rounded-md border border-gray-300">
        <button
          disabled={loading}
          onClick={() => setQty(quantity - 1)}
          className="px-2.5 py-1 text-gray-600 hover:bg-gray-100"
        >
          −
        </button>
        <span className="w-8 text-center text-sm">{quantity}</span>
        <button
          disabled={loading}
          onClick={() => setQty(quantity + 1)}
          className="px-2.5 py-1 text-gray-600 hover:bg-gray-100"
        >
          +
        </button>
      </div>
      <button
        disabled={loading}
        onClick={remove}
        className="text-xs text-gray-400 hover:text-red-500"
      >
        Αφαίρεση
      </button>
    </div>
  );
}
