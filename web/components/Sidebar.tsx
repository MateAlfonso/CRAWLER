"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bird, House, KeyRound, LogOut, Plus } from "lucide-react";

const NAV_ITEMS = [
  { href: "/sites", label: "Inicio", icon: House },
  { href: "/sites/new", label: "Nuevo Crawler", icon: Plus },
  { href: "/account", label: "API Key", icon: KeyRound },
];

type SidebarProps = {
  name: string;
  email: string;
  logoutHref: string;
};

export function Sidebar({ name, email, logoutHref }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-gray-400/60 bg-white">
      <div className="flex items-center gap-3 border-b border-gray-200 px-6 py-6">
        <Bird className="size-6 text-green-600" />
        <span className="text-sm font-bold tracking-[0.2em]">CRAWLER</span>
      </div>

      <nav className="flex flex-col gap-1 p-3">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                isActive
                  ? "bg-gray-100 font-semibold text-gray-900"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex items-center gap-3 border-t border-gray-200 px-4 py-4">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold">
          {name.slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{name}</p>
          <p className="truncate text-xs text-gray-500">{email}</p>
        </div>
        <a
          href={logoutHref}
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
          className="text-gray-500 hover:text-gray-900"
        >
          <LogOut className="size-4" />
        </a>
      </div>
    </aside>
  );
}
