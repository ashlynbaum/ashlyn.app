import type { Metadata } from "next";
import meta from "../../content/meta.json";

type PageMeta = {
  path: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
};

const pages = meta as PageMeta[];
const byPath = new Map(pages.map((page) => [page.path, page]));
const homepageShare = byPath.get("/");

if (!homepageShare) {
  throw new Error("content/meta.json is missing the homepage share entry");
}

const fallbackShare: PageMeta = homepageShare;

export function shareFor(
  path: string,
  fallback?: { title: string; description: string },
): Metadata {
  const page = byPath.get(path);
  const title = page?.title ?? fallback?.title ?? fallbackShare.title;
  const description = page?.description ?? fallback?.description ?? fallbackShare.description;
  const image = page?.image ?? fallbackShare.image;
  const imageAlt = page?.imageAlt ?? fallbackShare.imageAlt;
  const url = path === "/" ? "https://ashlyn.app/" : `https://ashlyn.app${path}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url,
      siteName: "Ashlyn Baum",
      type: "website",
      images: [{ url: image, width: 1200, height: 630, alt: imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
