import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Genera un server con solo lo necesario para correr (lo usa el Dockerfile).
  output: "standalone",
  // El navegador habla solo con la web y Next reenvía /api a la API. Así no hace
  // falta CORS, ni publicar la API. Se resuelve al compilar.
  async rewrites() {
    const apiUrl = process.env.API_INTERNAL_URL ?? "http://localhost:3000";
    return [{ source: "/api/:path*", destination: `${apiUrl}/:path*` }];
  },
  // El indicador de desarrollo tapaba el perfil de la sidebar (abajo a la izquierda)
  devIndicators: {
    position: "bottom-right",
  },
};

export default nextConfig;
