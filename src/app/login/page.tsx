"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requested = searchParams.get("callbackUrl") ?? "/";
  // Only same-site paths; "//host" and "/\host" would leave the site.
  const callbackUrl = /^\/(?![/\\])/.test(requested) ? requested : "/";
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);

    const res = await signIn("credentials", {
      email: form.get("email"),
      password: form.get("password"),
      redirect: false,
    });

    setLoading(false);
    if (res?.error) {
      setError("Λάθος email ή κωδικός.");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  const input =
    "w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand";

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-lg border border-gray-200 bg-white p-6">
      <input name="email" type="email" required placeholder="Email" className={input} />
      <input name="password" type="password" required placeholder="Κωδικός" className={input} />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-accent px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
      >
        {loading ? "..." : "Σύνδεση"}
      </button>
      <p className="text-center text-sm text-gray-500">
        Δεν έχεις λογαριασμό;{" "}
        <Link href="/signup" className="text-brand hover:underline">
          Εγγραφή
        </Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="mb-4 text-center text-xl font-bold text-gray-800">Σύνδεση</h1>
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
