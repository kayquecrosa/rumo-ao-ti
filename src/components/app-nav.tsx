"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const links = [
  { href: "/dashboard", label: "Painel" },
  { href: "/trilhas", label: "Trilhas" },
  { href: "/glossario", label: "Glossário" },
];

/**
 * Main navigation for the private pages. The installed iPhone app has no
 * address bar or browser back button, so every page needs a way around.
 */
export function AppNav() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`) || (href === "/trilhas" && pathname.startsWith("/aulas/"));

  return (
    <header className="border-b border-border bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <nav aria-label="Principal" className="mx-auto flex h-14 max-w-2xl items-center justify-between gap-4 px-4">
        <Link href="/dashboard" className="font-bold tracking-tight">
          Rumo ao TI
        </Link>
        <ul className="flex gap-1">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "inline-flex h-10 items-center rounded-md px-3 text-sm font-semibold outline-focus-ring focus-visible:outline-2",
                  isActive(link.href) ? "bg-accent-subtle text-on-accent-subtle" : "text-muted hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
