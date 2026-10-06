"use client";

import Link from "next/link";
import { Pencil, Plus, Trash } from "lucide-react";
import { useSites } from "@/lib/sites-context";
import { StatusBadge } from "@/components/StatusBadge";
import { FREQUENCY_OPTIONS, type Site } from "@/lib/types";

export default function SitesPage() {
  const { sites, addSite, removeSite } = useSites();
  const activeCount = sites.filter(site => site.active).length;
  const inactiveCount = sites.length - activeCount;

  // Temporal: hasta que exista el formulario de /sites/new
  function handleClick() {
    const n = sites.length + 1;
    addSite({
      name: `Sitio de prueba ${n}`,
      url: `https://example.com/${n}`,
      accountId: "account-id-placeholder",
      depth: 2,
      frequency: 6,
      extractionScript: "function extract() { return document.title; }",
      active: n % 2 === 1,
    });
  }

  return (
    <div className="min-h-full bg-white">
      <header className="flex items-start justify-between border-b border-gray-200 px-8 py-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sitios registrados</h1>
          <p className="mt-1 text-sm text-gray-500">
            {sites.length} sitios · {activeCount} activos
          </p>
          <div className="mt-3 flex gap-2">
            <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">
              {activeCount} activos
            </span>
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
              {inactiveCount} inactivos
            </span>
          </div>
        </div>

        <Link
          href="/sites/new"
          className="flex items-center gap-1.5 rounded-full bg-green-300 px-4 py-2 text-sm font-semibold text-green-950 hover:bg-green-400"
        >
          <Plus className="size-4" />
          Registrar Nuevo Sitio
        </Link>
      </header>

      {sites.length === 0 ? (
        <p className="py-24 text-center text-sm text-gray-500">
          Todavía no hay sitios registrados.
        </p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {sites.map(site => (
            <SiteRow key={site._id} site={site} onDelete={() => removeSite(site._id)} />
          ))}
        </ul>
      )}

      <div className="py-6 text-center">
        <button
          onClick={handleClick}
          className="text-sm font-medium text-green-700 hover:underline"
        >
          Agregar sitio de prueba
        </button>
      </div>
    </div>
  );
}

function SiteRow({ site, onDelete }: { site: Site; onDelete: () => void }) {
  const frequencyLabel =
    FREQUENCY_OPTIONS.find(option => option.value === site.frequency)?.label ??
    `Cada ${site.frequency} h`;

  return (
    <li className="flex items-center gap-4 px-8 py-4">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-green-50 text-sm font-semibold text-green-700">
        {site.name.charAt(0).toUpperCase()}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">{site.name}</span>
          <StatusBadge active={site.active} />
        </div>
        <p className="mt-0.5 truncate text-xs text-gray-500">
          <span className="font-mono">{site.url.replace(/^https?:\/\//, "")}</span>
          {" · "}
          {frequencyLabel}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Link
          href={`/sites/${site._id}`}
          aria-label={`Editar ${site.name}`}
          className="flex size-8 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
        >
          <Pencil className="size-3.5" />
        </Link>
        <button
          onClick={onDelete}
          aria-label={`Eliminar ${site.name}`}
          className="flex size-8 items-center justify-center rounded-full bg-red-50 text-red-600 hover:bg-red-100"
        >
          <Trash className="size-3.5" />
        </button>
      </div>
    </li>
  );
}
