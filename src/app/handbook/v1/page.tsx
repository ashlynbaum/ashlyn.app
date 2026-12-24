import type { Metadata } from "next";
import { HandbookIndex } from "@/components/HandbookArticle";

export const metadata: Metadata = {
  title: "Product Development Handbook v1 · pre-AI · ashlyn.app",
  description: "The pre-AI edition of the Product Development Handbook, for teams of specialists.",
};

export default function HandbookV1Page() {
  return <HandbookIndex edition="v1" />;
}
