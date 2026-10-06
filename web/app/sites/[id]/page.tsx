"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteForm } from "@/components/SiteForm";
import { useSites } from "@/lib/sites-context";
import type { CreateSiteInput, Site } from "@/lib/types";

export default function EditSitePage({ params }: PageProps<"/sites/[id]">) {
  const { id } = use(params);

  const { sites, updateSite } = useSites();
  const router = useRouter();

  const site: Site | undefined = sites.find(site => site._id === id);

  if (!site) {
    return (
      <div className="flex min-h-full flex-col items-center justify-center gap-3 p-8 text-center">
        <h1 className="text-xl font-bold">Sitio no encontrado</h1>
        <p className="max-w-sm text-sm text-gray-500">
          No existe un sitio con ese id. Si refrescaste la página, se perdieron los datos
          porque todavía se guardan solo en memoria.
        </p>
        <Link href="/sites" className="text-sm font-medium text-green-700 hover:underline">
          Volver al Dashboard
        </Link>
      </div>
    );
  }


  const takenUrls: string[] = sites.filter(s => s._id !== id).map(s => s.url);

  function handleSubmit(input: CreateSiteInput) {
    updateSite(id, input);
    router.push("/sites");
  }

  return (
    <SiteForm
      title={`Editar — ${site.name}`}
      submitLabel="Guardar cambios"
      initialValues={site}
      takenUrls={takenUrls}
      onSubmit={handleSubmit}
    />
  );
}
