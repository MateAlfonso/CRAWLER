"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "./api/client";
import { CreateSiteInput, Site, UpdateSiteInput } from "./types";

type SitesContextValue = {
  sites: Site[];
  loading: boolean;
  error: string | null;
  reload: () => void;
  addSite: (input: CreateSiteInput) => Promise<void>;
  updateSite: (id: string, input: UpdateSiteInput) => Promise<void>;
  removeSite: (id: string) => Promise<void>;
};

const SitesContext = createContext<SitesContextValue | null>(null);

export function SitesProvider({ children }: { children: React.ReactNode }) {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const loaded = await fetchSites();
      setSites(loaded);
      setError(null);
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- los setState corren después del await
    load();
  }, [load]);

  function reload() {
    setLoading(true);
    load();
  }

  async function addSite(input: CreateSiteInput) {
    const created = await request(api.POST("/sites", { body: input }));
    setSites(prev => [...prev, created]);
  }

  async function updateSite(id: string, input: UpdateSiteInput) {
    const updated = await request(
      api.PATCH("/sites/{id}", { params: { path: { id } }, body: input }),
    );
    setSites(prev => prev.map(site => (site._id === id ? updated : site)));
  }

  async function removeSite(id: string) {
    await request(api.DELETE("/sites/{id}", { params: { path: { id } } }));
    setSites(prev => prev.filter(site => site._id !== id));
  }

  return (
    <SitesContext value={{ sites, loading, error, reload, addSite, updateSite, removeSite }}>
      {children}
    </SitesContext>
  );
}

export function useSites() {
  const ctx = useContext(SitesContext);
  if (!ctx) throw new Error("useSites debe usarse dentro de <SitesProvider>");
  return ctx;
}

async function fetchSites(): Promise<Site[]> {
  return request(api.GET("/sites"), {
    // En el primer ingreso la API crea la cuenta; falla si el email ya está usado.
    409: "Ya existe una cuenta con ese email. Ingresá con el método que usaste la primera vez.",
  });
}

// openapi-fetch no tira error en 4xx/5xx (devuelve data undefined) y sí cuando
// no hay conexión. Acá unificamos: o devuelve los datos, o tira un Error legible.
async function request<T>(
  call: Promise<{ data?: T; response: Response }>,
  messages: Record<number, string> = {},
): Promise<T> {
  let result: { data?: T; response: Response };
  try {
    result = await call;
  } catch {
    throw new Error("No se pudo conectar con la API.");
  }
  if (!result.response.ok || result.data === undefined) {
    const { status } = result.response;
    throw new Error(messages[status] ?? messageForStatus(status));
  }
  return result.data;
}

function messageForStatus(status: number): string {
  switch (status) {
    case 400:
      return "La API rechazó los datos enviados.";
    case 401:
      return "Tu sesión venció.";
    case 404:
      return "El sitio ya no existe.";
    case 409:
      return "La URL ya está siendo utilizada por otro sitio.";
    default:
      return `Error inesperado de la API (${status}).`;
  }
}
