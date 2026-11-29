import type { NextConfig } from "next";

// Situs statis (folder out/) untuk GitHub Pages. NEXT_PUBLIC_BASE_PATH = nama repo, mis. "/undangan-digital",
// diisi otomatis oleh .github/workflows/deploy.yml. Kosong saat dev lokal.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  // cacheComponents / partialPrefetching dimatikan: keduanya butuh server dan tidak didukung output "export".
  images: {
    // Foto bisa berasal dari URL eksternal apa pun atau unggahan lokal (blob:/data:)
    // lewat Dreamboard, jadi optimasi gambar dimatikan agar tidak ada error domain.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
