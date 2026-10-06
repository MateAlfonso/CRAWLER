import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // El indicador de desarrollo tapaba el perfil de la sidebar (abajo a la izquierda)
  devIndicators: {
    position: "bottom-right",
  },
};

export default nextConfig;
