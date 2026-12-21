import type { components } from "./api/schema";

// Alias de los tipos generados desde el OpenAPI de la API. Si cambia un DTO,
// correr `npm run api:generate` y TypeScript marca lo que haya que ajustar.
export type Site = components["schemas"]["SiteResponseDto"];
export type CreateSiteInput = components["schemas"]["CreateSiteDto"];
export type UpdateSiteInput = components["schemas"]["UpdateSiteDto"];
export type Snapshot = components["schemas"]["SnapshotResponseDto"];
export type CrawledDocument = components["schemas"]["CrawledDocumentResponseDto"];
export type Account = components["schemas"]["AccountResponseDto"];

// Opciones legibles para el <select> de frecuencia (mockup: "Cada 6 horas"),
// mapeadas al `frequency: number` que espera el backend (en horas).
export const FREQUENCY_OPTIONS = [
  { value: 1, label: "Cada hora" },
  { value: 6, label: "Cada 6 horas" },
  { value: 12, label: "Cada 12 horas" },
  { value: 24, label: "Diaria" },
  { value: 168, label: "Semanal" },
] as const;
