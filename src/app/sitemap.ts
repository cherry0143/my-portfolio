import type { MetadataRoute } from "next";
import { resume } from "@/content/resume";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? resume.siteUrl;

  return [
    {
      url: baseUrl,
      lastModified: new Date("2026-12-06"),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
