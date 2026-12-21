import { NextResponse, type NextRequest } from "next/server";
import { auth0 } from "./lib/auth0";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // Maneja /auth/login, /auth/callback, /auth/logout, etc. y renueva la cookie.
  const response = await auth0.middleware(request);

  if (pathname.startsWith("/auth/") || pathname === "/login") return response;

  // Solo decide qué pantalla mostrar; los datos los protege la API.
  const session = await auth0.getSession(request);
  // APP_BASE_URL y no request.url: detrás de un reverse proxy, request.url tiene
  // la dirección interna del contenedor.
  if (!session) return NextResponse.redirect(new URL("/login", process.env.APP_BASE_URL));

  return response;
}

export const config = {
  matcher: ["/((?!api/|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)"],
};
