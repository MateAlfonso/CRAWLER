"use client";

import { use, useCallback, useState } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import { LoadError, LoadingMessage } from "@/components/LoadState";
import { PageHeader } from "@/components/PageHeader";
import { api } from "@/lib/api/client";
import { request } from "@/lib/api/request";
import { useSites } from "@/lib/sites-context";
import type { Snapshot } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

const STATUS = {
  running: { label: "En curso", className: "bg-yellow-50 text-yellow-700" },
  done: { label: "Completa", className: "bg-green-50 text-green-700" },
  failed: { label: "Falló", className: "bg-red-50 text-red-700" },
};

export default function SnapshotsPage({ params }: PageProps<"/sites/[id]/snapshots">) {
  const { id } = use(params);
  const site = useSites().sites.find(site => site._id === id);

  const load = useCallback(
    () => request(api.GET("/sites/{id}/snapshots", { params: { path: { id } } })),
    [id],
  );
  const { data: snapshots, error, reload } = useLoad(load, 3000);

  const running = snapshots?.some(snapshot => snapshot.status === "running") ?? false;
  const [notice, setNotice] = useState<string | null>(null);

  async function handleRun() {
    try {
      await request(api.POST("/sites/{id}/run", { params: { path: { id } } }));
      setNotice("Corrida pedida: el crawler la toma en unos segundos.");
    } catch (error) {
      setNotice((error as Error).message);
    }
  }

  return (
    <div className="min-h-full bg-white">
      <PageHeader
        title={`Snapshots — ${site?.name ?? "sitio"}`}
        subtitle={site?.url ?? "Resultado de cada corrida del crawler."}
        backHref="/sites"
        backLabel="Volver al Dashboard"
      >
        <button
          type="button"
          onClick={handleRun}
          disabled={!site?.active || running}
          title={site?.active ? undefined : "El sitio está inactivo"}
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-green-300 px-4 py-2 text-sm font-semibold text-green-950 hover:bg-green-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Play className="size-4" />
          {running ? "Crawleando…" : "Crawlear ahora"}
        </button>
      </PageHeader>

      {notice && (
        <p role="status" className="bg-gray-50 px-8 py-3 text-sm text-gray-700">
          {notice}
        </p>
      )}

      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !snapshots ? (
        <LoadingMessage>Cargando snapshots…</LoadingMessage>
      ) : snapshots.length === 0 ? (
        <p className="py-24 text-center text-sm text-gray-500">
          Todavía no hay snapshots. El crawler visita los sitios activos nuevos en unos segundos.
        </p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {snapshots.map(snapshot => (
            <SnapshotRow key={snapshot._id} snapshot={snapshot} />
          ))}
        </ul>
      )}
    </div>
  );
}

function SnapshotRow({ snapshot }: { snapshot: Snapshot }) {
  const status = STATUS[snapshot.status];
  const { pageErrors } = snapshot;

  return (
    <li className="flex items-start gap-4 px-8 py-4">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">
            {new Date(snapshot.startedAt).toLocaleString("es-AR")}
          </span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.className}`}>
            {status.label}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-gray-500">
          {snapshot.pagesVisited} páginas · {snapshot.documentCount} documentos
        </p>
        {snapshot.limitReached && (
          <p className="mt-1 text-xs text-yellow-700">
            Se llegó al tope por corrida (200 páginas o 10 minutos): el sitio tiene más páginas.
          </p>
        )}
        {snapshot.error && (
          <p className="mt-1 text-xs break-words text-red-600">{snapshot.error}</p>
        )}
        {pageErrors.length > 0 && (
          <details className="mt-1 text-xs text-gray-500">
            <summary className="cursor-pointer">{pageErrors.length} páginas con error</summary>
            <ul className="mt-1 space-y-1">
              {pageErrors.map(({ url, message }) => (
                <li key={url} className="break-words">
                  <span className="font-mono">{url}</span>: {message}
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>

      {snapshot.status === "done" && (
        <Link
          href={`/snapshots/${snapshot._id}?site=${snapshot.siteId}`}
          className="shrink-0 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200"
        >
          Ver documentos
        </Link>
      )}
    </li>
  );
}
