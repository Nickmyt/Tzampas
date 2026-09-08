"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SearchBar() {
  const router = useRouter();
  const [q, setQ] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-1 max-w-xl">
      <input
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Αναζήτησε προϊόντα..."
        className="w-full rounded-l-md border-0 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-accent"
      />
      <button
        type="submit"
        className="rounded-r-md bg-accent px-4 text-sm font-semibold text-white hover:bg-orange-600"
      >
        Αναζήτηση
      </button>
    </form>
  );
}
