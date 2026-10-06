"use client";

import { useRouter } from "next/navigation";
import { SiteForm } from "@/components/SiteForm";
import { useSites } from "@/lib/sites-context";
import type { CreateSiteInput } from "@/lib/types";

export default function NewSitePage() {
  const { sites, addSite } = useSites();
  const router = useRouter();

  function handleSubmit(input: CreateSiteInput) {
    addSite(input);
    router.push("/sites");
  }

  return (
    <SiteForm
      title="Nuevo Crawler"
      submitLabel="Registrar sitio"
      takenUrls={sites.map(site => site.url)}
      onSubmit={handleSubmit}
    />
  );
}
