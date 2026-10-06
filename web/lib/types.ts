// Modelado 1:1 con el schema de api/src/sites (Mongoose).

export interface Site {
  _id: string;
  name: string;
  url: string;
  depth: number;
  frequency: number;
  extractionScript: string;
  pageResolverScript?: string;
  active: boolean;
  accountId: string; // ref a Account en el backend; sin UI de Accounts por ahora
  createdAt: string;
  updatedAt: string;
}

// Ver api/src/sites/dto/create-site.dto.ts: todos estos campos son requeridos
// salvo pageResolverScript.
export type CreateSiteInput = Omit<Site, "_id" | "createdAt" | "updatedAt">;
export type UpdateSiteInput = Partial<CreateSiteInput>;

// Opciones legibles para el <select> de frecuencia (mockup: "Cada 6 horas"),
// mapeadas al `frequency: number` que espera el backend (en horas).
export const FREQUENCY_OPTIONS = [
  { value: 1, label: "Cada hora" },
  { value: 6, label: "Cada 6 horas" },
  { value: 12, label: "Cada 12 horas" },
  { value: 24, label: "Diaria" },
  { value: 168, label: "Semanal" },
] as const;
