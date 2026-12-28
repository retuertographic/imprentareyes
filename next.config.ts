import type { NextConfig } from "next";

/*
 * STATIC_EXPORT=1 genera un sitio estático en ./out (GitHub Pages, lo usa .github/workflows/pages.yml).
 * NEXT_PUBLIC_BASE_PATH fija la subruta si no hay dominio propio (p. ej. "/cliente"); con dominio, vacío.
 * Sin STATIC_EXPORT se compila como servidor Node standalone.
 *
 * Imágenes: src/lib/image-loader.ts elige la variante WebP que genera scripts/build-static-images.mjs
 * (mismos anchos en los dos sitios y aquí).
 */
const staticExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const sizes = { imageSizes: [200, 280, 384], deviceSizes: [540, 640, 828, 1080, 1200, 1600, 1920] };

const staticConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  env: { NEXT_PUBLIC_STATIC_EXPORT: "1", NEXT_PUBLIC_BASE_PATH: basePath },
  images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts", ...sizes },
};

const serverConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"], ...sizes },
};

export default staticExport ? staticConfig : serverConfig;
