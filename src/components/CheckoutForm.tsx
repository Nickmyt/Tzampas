"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CheckoutForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.get("fullName"),
          street: form.get("street"),
          city: form.get("city"),
          postalCode: form.get("postalCode"),
          phone: form.get("phone"),
        }),
      });
      if (!res.ok) {
        setError(
          res.status === 409
            ? "Κάποια προϊόντα στο καλάθι σου εξαντλήθηκαν. Αφαίρεσέ τα και δοκίμασε ξανά."
            : "Κάτι πήγε στραβά."
        );
        return;
      }
      const data = await res.json();
      router.push(`/checkout/confirmation/${data.orderId}`);
    } finally {
      setLoading(false);
    }
  }

  const input =
    "w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand";

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <fieldset className="rounded-lg border border-gray-200 bg-white p-4">
        <legend className="px-1 text-sm font-bold text-gray-700">
          Στοιχεία αποστολής
        </legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input name="fullName" required placeholder="Ονοματεπώνυμο" className={input} />
          <input name="phone" required placeholder="Τηλέφωνο" className={input} />
          <input name="street" required placeholder="Διεύθυνση" className={`${input} sm:col-span-2`} />
          <input name="city" required placeholder="Πόλη" className={input} />
          <input name="postalCode" required placeholder="Τ.Κ." className={input} />
        </div>
      </fieldset>

      <fieldset className="rounded-lg border border-gray-200 bg-white p-4">
        <legend className="px-1 text-sm font-bold text-gray-700">
          Στοιχεία πληρωμής (fake — δεν γίνεται καμία χρέωση)
        </legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input placeholder="Αριθμός κάρτας" className={`${input} sm:col-span-2`} maxLength={19} />
          <input placeholder="MM/YY" className={input} maxLength={5} />
          <input placeholder="CVC" className={input} maxLength={3} />
        </div>
      </fieldset>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-accent px-4 py-3 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
      >
        {loading ? "Επεξεργασία..." : "Επιβεβαίωση παραγγελίας"}
      </button>
    </form>
  );
}
