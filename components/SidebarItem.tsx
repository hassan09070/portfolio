"use client";

import Link from "next/link";

export default function SidebarItem({
  href,
  emoji,
  title,
  active,
  onNavigate,
}: {
  href: string;
  emoji: string;
  title: string;
  active: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`relative flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[14px] transition-colors duration-150 ${
        active
          ? "bg-bg-elevated font-medium text-ink"
          : "text-ink-muted hover:bg-bg-elevated/60 hover:text-ink"
      }`}
    >
      {active && (
        <span
          aria-hidden
          className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-accent"
        />
      )}
      <span aria-hidden className="text-base leading-none">
        {emoji}
      </span>
      <span className="truncate">{title}</span>
    </Link>
  );
}
