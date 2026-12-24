import type { Metadata } from "next";
import Link from "next/link";
import { HandbookShell } from "@/components/HandbookArticle";
import { shareFor } from "@/lib/share";

export const metadata: Metadata = shareFor("/handbook/", {
  title: "Product Development Handbook · ashlyn.app",
  description: "The pre-AI Product Development Handbook. A new edition, for teams working after AI, is coming soon.",
});

export default function HandbookHomePage() {
  return (
    <HandbookShell>
      <article className="handbook-article">
        <p className="case-kicker">Product Development Handbook</p>
        <h1>Two editions</h1>
        <img
          className="handbook-soon"
          src="/assets/handbook/handbook-v2-coming-soon.png"
          width={3200}
          height={1280}
          alt="Coming soon. A new edition is on its way. Product Development Handbook II: how product teams work after AI, when every role starts to merge into one builder."
        />
        <div className="handbook-editions">
          <Link href="/handbook/v1/">
            <strong>v1 · pre-AI</strong>
            <span>The current handbook. Eight chapters, from Welcome through Measure.</span>
          </Link>
          <div className="handbook-edition-soon">
            <strong>v2 · after AI · coming soon</strong>
            <span>Product Development Handbook II: how product teams work after AI, when every role starts to merge into one builder.</span>
          </div>
        </div>
      </article>
    </HandbookShell>
  );
}
