import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseArticle } from "@/components/CaseArticle";
import { caseIds, site, type CaseStudy } from "@/lib/site";

export function generateStaticParams() {
  return caseIds.map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const study = site.caseStudies[id as keyof typeof site.caseStudies] as CaseStudy | undefined;
  if (!study) return { title: site.ui.metaTitle };
  const title = `${study.title} · ${site.ui.metaTitle}`;
  return {
    title,
    description: study.dek,
    alternates: { canonical: `/work/${id}/` },
    openGraph: {
      title,
      description: study.dek,
      url: `https://ashlyn.app/work/${id}/`,
      type: "article",
      images: study.heroImg
        ? [{ url: study.heroImg, width: 1200, height: 750, alt: study.heroAlt ?? study.title }]
        : study.heroPhones?.[0]
          ? [{ url: study.heroPhones[0].img, width: 756, height: 1638, alt: study.heroPhones[0].alt }]
          : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: study.dek,
      images: study.heroImg ? [study.heroImg] : study.heroPhones?.[0] ? [study.heroPhones[0].img] : undefined,
    },
  };
}

export default async function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const study = site.caseStudies[id as keyof typeof site.caseStudies] as CaseStudy | undefined;
  if (!study) notFound();
  return <CaseArticle id={id} study={study} />;
}
