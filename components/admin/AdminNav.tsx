"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const LINKS = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/inbox", label: "Inbox" },
];

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/admin/login") return null;

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="border-b border-line bg-bg-elevated">
      <div className="mx-auto flex max-w-5xl items-center gap-1 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="mr-3 font-display text-[15px] font-semibold text-ink"
        >
          Ask Hassan <span className="text-ink-muted">/ admin</span>
        </Link>
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors ${
              pathname.startsWith(l.href)
                ? "bg-accent-soft text-accent"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            {l.label}
          </Link>
        ))}
        <span className="flex-1" />
        <button
          type="button"
          onClick={logout}
          className="rounded-full px-3 py-1.5 text-[13px] text-ink-muted hover:text-ink"
        >
          Log out
        </button>
      </div>
    </header>
  );
}
