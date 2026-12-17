import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rumo ao TI",
    short_name: "Rumo ao TI",
    description:
      "Plataforma de estudos diários de Design Engineering, UX, AI e Security.",
    lang: "pt-BR",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#fffbf5",
    theme_color: "#c2410c",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
