"use client";

import { use, useCallback } from "react";
import { LoadError, LoadingMessage } from "@/components/LoadState";
import { PageHeader } from "@/components/PageHeader";
import { api } from "@/lib/api/client";
import { request } from "@/lib/api/request";
import type { CrawledDocument } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

export default function DocumentsPage({ params, searchParams }: PageProps<"/snapshots/[id]">) {
  const { id } = use(params);
  const { site } = use(searchParams);

  const load = useCallback(
    () => request(api.GET("/snapshots/{id}/documents", { params: { path: { id } } })),
    [id],
  );
  const { data: documents, error, reload } = useLoad(load);

  return (
    <div className="min-h-full">
      <PageHeader
        title="Documentos"
        subtitle={documents ? `${documents.length} documentos extraídos` : "Cargando…"}
        backHref={typeof site === "string" ? `/sites/${site}/snapshots` : "/sites"}
        backLabel="Volver"
      />

      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !documents ? (
        <LoadingMessage>Cargando documentos…</LoadingMessage>
      ) : (
        <ul className="flex flex-col gap-4 px-8 py-6">
          {documents.map(document => (
            <DocumentCard key={document._id} document={document} />
          ))}
        </ul>
      )}
    </div>
  );
}

function DocumentCard({ document }: { document: CrawledDocument }) {
  return (
    <li className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <a
        href={document.url}
        target="_blank"
        rel="noreferrer"
        className="font-mono text-xs break-all text-green-700 hover:underline"
      >
        {document.url}
      </a>
      {/* Los campos los define el script del sitio: se muestran todos los que haya. */}
      <dl className="mt-3 flex flex-col gap-2 text-sm">
        {Object.entries(document.data).map(([field, value]) => (
          <div key={field} className="grid grid-cols-[8rem_1fr] gap-3">
            <dt className="truncate font-medium text-gray-500">{field}</dt>
            <dd className="max-h-40 overflow-y-auto break-words whitespace-pre-line text-gray-900">
              {typeof value === "string" ? value : JSON.stringify(value)}
            </dd>
          </div>
        ))}
      </dl>
    </li>
  );
}
