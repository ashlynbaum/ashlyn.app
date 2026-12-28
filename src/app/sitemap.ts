import type { MetadataRoute } from "next";
import { handbookV1 } from "@/lib/handbook";
import { caseIds } from "@/lib/site";

const base = "https://ashlyn.app";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: "monthly", priority: 1 },
    ...caseIds.map((id) => ({
      url: `${base}/work/${id}/`,
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
    { url: `${base}/handbook/`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/handbook/v1/`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    ...handbookV1.chapters.map((chapter) => ({
      url: `${base}/handbook/v1/${chapter.slug}/`,
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.4,
    })),
    { url: `${base}/lab/design-research/`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
  ];
}
