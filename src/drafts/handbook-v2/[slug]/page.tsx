import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HandbookChapterPage } from "@/components/HandbookArticle";
import { handbookV2 } from "@/lib/handbook-v2";

export function generateStaticParams() {
  return handbookV2.chapters.map((chapter) => ({ slug: chapter.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const chapter = handbookV2.chapters.find((item) => item.slug === slug);
  if (!chapter) return { title: "Product Development Handbook · ashlyn.app" };
  return {
    title: `${chapter.title} · Handbook v2 draft · ashlyn.app`,
    description: `${chapter.title}, from the post-AI draft of the Product Development Handbook.`,
  };
}

export default async function HandbookV2ChapterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!handbookV2.chapters.some((chapter) => chapter.slug === slug)) notFound();
  return <HandbookChapterPage edition="v2" slug={slug} handbook={handbookV2} />;
}
