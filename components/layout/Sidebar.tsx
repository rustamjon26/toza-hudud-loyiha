"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { uz } from "@/lib/i18n/uz";

const NAV_ITEMS = [
  { href: "/dashboard", label: uz.nav.analytics, icon: "analytics" },
  { href: "/map", label: uz.nav.map, icon: "map" },
  { href: "/reports", label: uz.nav.reports, icon: "forum" },
  { href: "/vehicles", label: uz.nav.vehicles, icon: "local_shipping" },
  { href: "/mahallas", label: uz.nav.mahallas, icon: "location_city" },
  { href: "/archive", label: uz.nav.archive, icon: "inventory_2" },
] as const;

type SidebarProps = {
  collapsed?: boolean;
};

export function Sidebar({ collapsed = false }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={`fixed left-0 top-0 z-50 flex h-screen flex-col bg-surface-container-lowest p-gutter shadow-sm ${
        collapsed ? "w-[72px]" : "w-sidebar-width"
      }`}
    >
      <div className="mb-stack-lg">
        <h1 className="text-headline-md font-bold text-primary">{uz.app.name}</h1>
        {!collapsed ? (
          <p className="text-label-sm text-on-surface-variant">{uz.app.tagline}</p>
        ) : null}
      </div>

      <nav className="flex flex-grow flex-col gap-stack-sm overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-stack-md rounded-lg px-4 py-3 transition-colors duration-200 ${
                active
                  ? "bg-primary-container text-on-primary-container"
                  : "text-on-surface-variant hover:bg-surface-container-high"
              }`}
              title={item.label}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              {!collapsed ? (
                <span className="text-label-md">{item.label}</span>
              ) : null}
            </Link>
          );
        })}

        <Link
          href="/settings"
          className={`mt-auto flex items-center gap-stack-md rounded-lg px-4 py-3 transition-colors duration-200 ${
            pathname.startsWith("/settings")
              ? "bg-primary-container text-on-primary-container"
              : "text-on-surface-variant hover:bg-surface-container-high"
          }`}
          title={uz.nav.settings}
        >
          <span className="material-symbols-outlined">settings</span>
          {!collapsed ? (
            <span className="text-label-md">{uz.nav.settings}</span>
          ) : null}
        </Link>
      </nav>

      {!collapsed ? (
        <Link
          href="/reports-builder"
          className="mt-stack-lg flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-label-md text-white shadow-sm transition-all hover:opacity-90 active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          {uz.nav.reportsBuilder}
        </Link>
      ) : null}
    </aside>
  );
}
