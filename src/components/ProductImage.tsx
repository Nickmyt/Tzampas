"use client";

import Image from "next/image";
import { useState } from "react";

type Props = {
  src: string;
  alt: string;
  sizes?: string;
  loading?: "lazy" | "eager";
};

// Fills its `relative` parent. Shows a skeleton until the image loads, a fallback if it fails.
export default function ProductImage({ src, alt, sizes, loading = "lazy" }: Props) {
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (errorMessage) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="absolute inset-0 flex items-center justify-center bg-gray-100 p-2 text-center text-xs text-gray-400"
      >
        {errorMessage}
      </div>
    );
  }

  return (
    <>
      {isLoading && <div aria-hidden className="absolute inset-0 animate-pulse bg-gray-200" />}
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        loading={loading}
        className={`object-cover transition-opacity ${isLoading ? "opacity-0" : "opacity-100"}`}
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setIsLoading(false);
          setErrorMessage("Η εικόνα δεν είναι διαθέσιμη");
        }}
      />
    </>
  );
}
