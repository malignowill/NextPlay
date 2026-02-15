import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NextPlay",
    short_name: "NextPlay",
    description: "Seu backlog de jogos",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#000000",
    orientation: "portrait",
    icons: [
      { src: "/icons/nextplay-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/nextplay-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/nextplay-192-maskable.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/nextplay-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
    ]
  };
}