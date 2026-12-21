import { Auth0Client } from "@auth0/nextjs-auth0/server";
import { NextResponse } from "next/server";

// Solo servidor. Lee AUTH0_DOMAIN, AUTH0_CLIENT_ID, AUTH0_CLIENT_SECRET,
// AUTH0_SECRET y APP_BASE_URL del entorno.
export const auth0 = new Auth0Client({
  signInReturnToPath: "/sites",
  authorizationParameters: {
    // Sin audience, Auth0 da un token que la API no puede validar.
    audience: process.env.AUTH0_AUDIENCE,
    scope: "openid profile email",
  },
  async onCallback(error, ctx) {
    const path = error ? "/login?error=callback" : (ctx.returnTo ?? "/sites");
    if (error) console.error("Auth0 callback:", error);
    return NextResponse.redirect(new URL(path, ctx.appBaseUrl ?? process.env.APP_BASE_URL));
  },
});
