import { getAccessToken } from "@auth0/nextjs-auth0/client";
import { AccessTokenError } from "@auth0/nextjs-auth0/errors";
import createClient from "openapi-fetch";
import type { paths } from "./schema";

// `paths` sale del OpenAPI de la API (npm run api:generate): las rutas,
// parámetros y bodies quedan chequeados por TypeScript.
export const api = createClient<paths>({
  // Mismo origen: Next lo reenvía a la API (ver rewrites en next.config.ts).
  baseUrl: "/api",
});

api.use({
  async onRequest({ request }) {
    try {
      request.headers.set("Authorization", `Bearer ${await getAccessToken()}`);
    } catch (error) {
      if (error instanceof AccessTokenError) goToLogin();
      throw error;
    }
    return request;
  },
  onResponse({ response }) {
    if (response.status === 401) goToLogin();
  },
});

// A /login y no directo a Auth0: si la API rechaza un token recién emitido,
// volver solo a Auth0 dejaría al usuario en un bucle.
function goToLogin() {
  // Recarga completa a propósito: descarta el estado de la sesión anterior.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign("/login?error=session");
}
