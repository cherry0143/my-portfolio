import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Emandi Chharan — AI/ML Engineer",
    short_name: "Chharan",
    description:
      "Interactive 3D portfolio of Emandi Chharan, an AI/ML engineer focused on applied machine learning and Generative AI.",
    start_url: `${basePath}/`,
    display: "standalone",
    background_color: "#050505",
    theme_color: "#050505",
    icons: [
      {
        src: `${basePath}/icon.svg`,
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: `${basePath}/apple-icon.png`,
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
