import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCategoryTree } from "@/lib/categories";
import SearchBar from "@/components/SearchBar";
import LogoutButton from "@/components/LogoutButton";

export default async function Header() {
  const [session, categories] = await Promise.all([auth(), getCategoryTree()]);

  let cartCount = 0;
  if (session?.user?.id) {
    const items = await prisma.cartItem.aggregate({
      where: { userId: session.user.id },
      _sum: { quantity: true },
    });
    cartCount = items._sum.quantity ?? 0;
  }

  return (
    <header className="sticky top-0 z-40 bg-brand shadow-md">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <Link href="/" className="shrink-0 text-2xl font-extrabold text-white">
          Tzampas<span className="text-accent">.gr</span>
        </Link>

        <SearchBar />

        <nav className="hidden shrink-0 items-center gap-4 text-sm font-medium text-white md:flex">
          {session?.user ? (
            <>
              <Link href="/orders" className="hover:text-accent">
                Παραγγελίες
              </Link>
              <Link href="/account" className="hover:text-accent">
                {session.user.name}
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-accent">
                Σύνδεση
              </Link>
              <Link href="/signup" className="hover:text-accent">
                Εγγραφή
              </Link>
            </>
          )}
          <Link
            href="/cart"
            className="relative flex items-center gap-1 rounded-md bg-brand-dark px-3 py-1.5 hover:bg-accent"
          >
            🛒 Καλάθι
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
        </nav>
      </div>

      <div className="hidden border-t border-white/10 bg-brand-dark md:block">
        <div className="mx-auto flex max-w-7xl flex-wrap gap-x-6 gap-y-2 px-4 py-2 text-sm text-white/90">
          {categories.map((cat) => (
            <div key={cat.id} className="group relative">
              <Link href={`/category/${cat.slug}`} className="hover:text-accent">
                {cat.name}
              </Link>
              {cat.children.length > 0 && (
                <div className="absolute left-0 top-full z-50 hidden min-w-48 rounded-b-md bg-white py-2 text-gray-800 shadow-lg group-hover:block">
                  {cat.children.map((child) => (
                    <Link
                      key={child.id}
                      href={`/category/${child.slug}`}
                      className="block px-4 py-1.5 hover:bg-gray-100 hover:text-brand"
                    >
                      {child.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}
