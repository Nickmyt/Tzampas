"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const payload = {
      name: form.get("name"),
      email: form.get("email"),
      password: form.get("password"),
    };

    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Κάτι πήγε στραβά.");
        return;
      }

      const signInRes = await signIn("credentials", {
        email: payload.email,
        password: payload.password,
        redirect: false,
      });
      if (signInRes?.error) {
        setError("Ο λογαριασμός δημιουργήθηκε, δοκίμασε να συνδεθείς.");
        return;
      }
      router.push("/");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  const input =
    "w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand";

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="mb-4 text-center text-xl font-bold text-gray-800">Εγγραφή</h1>
      <form onSubmit={onSubmit} className="space-y-3 rounded-lg border border-gray-200 bg-white p-6">
        <input name="name" required placeholder="Όνομα" className={input} />
        <input name="email" type="email" required placeholder="Email" className={input} />
        <input
          name="password"
          type="password"
          required
          minLength={8}
          placeholder="Κωδικός (τουλάχιστον 8 χαρακτήρες)"
          className={input}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-accent px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
        >
          {loading ? "..." : "Δημιουργία λογαριασμού"}
        </button>
        <p className="text-center text-sm text-gray-500">
          Έχεις ήδη λογαριασμό;{" "}
          <Link href="/login" className="text-brand hover:underline">
            Σύνδεση
          </Link>
        </p>
      </form>
    </div>
  );
}
