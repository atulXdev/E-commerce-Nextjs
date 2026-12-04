import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-zinc-600 sm:flex-row sm:px-6 lg:px-8">
        <p>&copy; 2026 NovaCart. Built by Atul Singh.</p>
        <div className="flex flex-wrap items-center gap-6">
          <Link href="/products" className="hover:text-zinc-900">
            Products
          </Link>
          <Link href="/categories" className="hover:text-zinc-900">
            Categories
          </Link>
          <Link href="/about" className="hover:text-zinc-900">
            About
          </Link>
          <Link href="/contact" className="hover:text-zinc-900">
            Contact
          </Link>
          <Link href="/terms" className="hover:text-zinc-900">
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}
