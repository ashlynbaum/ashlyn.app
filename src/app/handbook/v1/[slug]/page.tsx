import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HandbookChapterPage } from "@/components/HandbookArticle";
import { handbookV1 } from "@/lib/handbook";
import { shareFor } from "@/lib/share";

export function generateStaticParams() {
  return handbookV1.chapters.map((chapter) => ({ slug: chapter.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const chapter = handbookV1.chapters.find((item) => item.slug === slug);
  if (!chapter) return { title: "Product Development Handbook · ashlyn.app" };
  return shareFor(`/handbook/v1/${chapter.slug}/`, {
    title: `${chapter.title} · Handbook v1 pre-AI · ashlyn.app`,
    description: `${chapter.title}, from the pre-AI edition of the Product Development Handbook.`,
  });
}

export default async function HandbookV1ChapterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!handbookV1.chapters.some((chapter) => chapter.slug === slug)) notFound();
  return <HandbookChapterPage edition="v1" slug={slug} />;
}
