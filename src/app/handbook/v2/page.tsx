import type { Metadata } from "next";
import { HandbookIndex } from "@/components/HandbookArticle";

export const metadata: Metadata = {
  title: "Product Development Handbook v2 draft · after AI · ashlyn.app",
  description: "A draft of the post-AI Product Development Handbook, on how the specialist roles merge.",
};

export default function HandbookV2Page() {
  return <HandbookIndex edition="v2" />;
}
