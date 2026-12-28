import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "ATLAS Bank",
    short_name: "ATLAS",
    description: "Your Atlas account, wherever you go.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait-primary",
    background_color: "#f3f7fc",
    theme_color: "#0A1F44",
    categories: ["finance", "business"],
    icons: [
      { src: "/atlas-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/atlas-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }
    ]
  };
}
