"use client";

import { createContext, useContext, useState } from "react";
import { CreateSiteInput, Site, UpdateSiteInput } from "./types";

type SitesContextValue = {
  sites: Site[];
  addSite: (input: CreateSiteInput) => void;
  updateSite: (id: string, input: UpdateSiteInput) => void;
  removeSite: (id: string) => void;
};

const SitesContext = createContext<SitesContextValue | null>(null);

export function SitesProvider({ children }: { children: React.ReactNode }) {
  const [sites, setSites] = useState<Site[]>([]);

  function removeSite(id: string) { 
    setSites(prev => prev.filter(site => site._id !== id));
  }
  
  
  function updateSite(id: string, input: UpdateSiteInput) {
    setSites(prev => prev.map(site =>
      site._id === id ? { ...site, ...input, updatedAt: new Date().toISOString() } : site
    ));
  }

  function addSite(input: CreateSiteInput) {
    const now = new Date().toISOString();
    const newSite: Site = { ...input, _id: crypto.randomUUID(), createdAt: now, updatedAt: now };
    setSites(prev => [...prev, newSite]);
  }
  
  
  return (
    <SitesContext value={{ sites, addSite, updateSite, removeSite }}>
      {children}
    </SitesContext>
  );
}

export function useSites() {
  const ctx = useContext(SitesContext);
  if (!ctx) throw new Error("useSites debe usarse dentro de <SitesProvider>");
  return ctx;
}