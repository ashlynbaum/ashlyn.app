import type { Metadata } from "next";
import { site } from "@/lib/site";

export const shareCard = {
  url: "/assets/share-card.jpg",
  width: 1200,
  height: 627,
  alt: site.ui.deskFrontAlt,
};

export const homeShare: Metadata = {
  title: site.ui.metaTitle,
  description: site.ui.metaDescription,
  openGraph: {
    title: site.ui.metaTitle,
    description: site.ui.metaDescription,
    url: "https://ashlyn.app/",
    siteName: site.ui.metaTitle,
    type: "website",
    images: [shareCard],
  },
  twitter: {
    card: "summary_large_image",
    title: site.ui.metaTitle,
    description: site.ui.metaDescription,
    images: [shareCard.url],
  },
};
