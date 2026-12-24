import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseArticle } from "@/components/CaseArticle";
import { shareFor } from "@/lib/share";
import { caseIds, site, type CaseStudy } from "@/lib/site";

export function generateStaticParams() {
  return caseIds.map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const study = site.caseStudies[id as keyof typeof site.caseStudies] as CaseStudy | undefined;
  if (!study) return { title: site.ui.metaTitle };
  return shareFor(`/work/${id}/`, {
    title: `${study.title} · ${site.ui.metaTitle}`,
    description: study.dek,
  });
}

export default async function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const study = site.caseStudies[id as keyof typeof site.caseStudies] as CaseStudy | undefined;
  if (!study) notFound();
  return <CaseArticle id={id} study={study} />;
}
