"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/format";

const ITEMS = [
  { href: "/admin", label: "Tableau de bord" },
  { href: "/admin/collections", label: "Collections" },
  { href: "/admin/looks", label: "Looks" },
  { href: "/admin/products", label: "Produits" },
  { href: "/admin/settings", label: "Pages & réglages" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Administration" className="no-scrollbar -mx-5 mt-4 overflow-x-auto px-5 md:mx-0 md:mt-8 md:px-0">
      <ul className="flex gap-1 md:flex-col">
        {ITEMS.map((i) => {
          const active = i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href);
          return (
            <li key={i.href}>
              <Link
                href={i.href}
                aria-current={active ? "page" : undefined}
                className={cn("block whitespace-nowrap px-3 py-2 text-sm", active ? "bg-ink text-cream" : "hover:bg-sand")}
              >
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
