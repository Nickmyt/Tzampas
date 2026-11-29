"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Re-renders the server page every 15s while enabled.
export default function AutoRefresh({ enabled = true }: { enabled?: boolean }) {
  const router = useRouter();

  useEffect(() => {
    if (!enabled) return;
    const id = setInterval(() => router.refresh(), 15000);
    return () => clearInterval(id);
  }, [enabled, router]);

  return null;
}
