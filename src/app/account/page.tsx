import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import LogoutButton from "@/components/LogoutButton";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/account");

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) redirect("/login");

  const orderCount = await prisma.order.count({ where: { userId: user.id } });

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="mb-4 text-xl font-bold text-gray-800">Ο λογαριασμός μου</h1>
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <p className="text-lg font-semibold text-gray-900">{user.name}</p>
        <p className="text-sm text-gray-500">{user.email}</p>
        <p className="mt-2 text-xs text-gray-400">Μέλος από {formatDate(user.createdAt)}</p>

        <div className="mt-4 flex items-center justify-between rounded-md bg-gray-50 px-4 py-3 text-sm">
          <span className="text-gray-600">Σύνολο παραγγελιών</span>
          <span className="font-bold text-gray-900">{orderCount}</span>
        </div>

        <Link
          href="/orders"
          className="mt-4 block rounded-md bg-brand px-4 py-2.5 text-center text-sm font-bold text-white hover:bg-brand-dark"
        >
          Οι παραγγελίες μου
        </Link>
        <div className="mt-3 text-center">
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}
