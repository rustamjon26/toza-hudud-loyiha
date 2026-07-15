"use client";

import { signOut } from "next-auth/react";
import { uz } from "@/lib/i18n/uz";
import type { Role } from "@prisma/client";

type TopbarProps = {
  userName: string;
  userRole: Role;
};

export function Topbar({ userName, userRole }: TopbarProps) {
  return (
    <header className="fixed right-0 top-0 z-40 flex h-16 w-[calc(100%-280px)] items-center justify-between border-b border-outline-variant bg-surface px-margin-desktop">
      <div className="flex items-center gap-4">
        <div className="relative flex items-center">
          <span className="material-symbols-outlined absolute left-3 text-on-surface-variant">
            search
          </span>
          <input
            type="search"
            placeholder={uz.topbar.searchPlaceholder}
            className="w-64 rounded-full border-none bg-surface-container-low py-1.5 pl-10 pr-4 text-body-md text-on-surface outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <nav className="ml-4 hidden gap-6 md:flex">
          <span className="cursor-pointer border-b-2 border-primary pb-1 text-label-md font-bold text-primary">
            {uz.topbar.regionCity}
          </span>
          <span className="cursor-pointer text-label-md font-medium text-on-surface-variant transition-colors hover:text-primary">
            {uz.topbar.regionDistrict}
          </span>
        </nav>
      </div>

      <div className="flex items-center gap-stack-lg">
        <button
          type="button"
          className="text-on-surface-variant transition-colors hover:text-primary"
          aria-label={uz.topbar.notifications}
        >
          <span className="material-symbols-outlined">notifications</span>
        </button>
        <button
          type="button"
          className="text-on-surface-variant transition-colors hover:text-primary"
          aria-label={uz.topbar.help}
        >
          <span className="material-symbols-outlined">help</span>
        </button>
        <div className="flex items-center gap-2 border-l border-outline-variant pl-4">
          <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-primary-fixed text-xs font-bold text-on-primary-fixed">
            {userName.slice(0, 1).toUpperCase()}
          </div>
          <div className="hidden sm:block">
            <span className="text-label-md text-on-surface">{userName}</span>
            <p className="text-label-sm text-on-surface-variant">
              {uz.roles[userRole]}
            </p>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="ml-1 text-on-surface-variant transition-colors hover:text-primary"
            title={uz.auth.logout}
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
