import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PAI Agent — Sovereign AI Workspace",
    short_name: "PAI Agent",
    description:
      "Sovereign bilingual (AR/EN) AI workspace for PAI Universe, AxiomID, and Pi Network — fast, free, multimodal image & voice ready, zero login required.",
    start_url: "/",
    display: "standalone",
    background_color: "#0c1018",
    theme_color: "#0c1018",
    orientation: "portrait-primary",
    categories: ["productivity", "utilities", "developer"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
