import type { Metadata } from "next";
import Link from "next/link";
import { HandbookShell } from "@/components/HandbookArticle";

export const metadata: Metadata = {
  title: "Product Development Handbook · ashlyn.app",
  description: "The pre-AI Product Development Handbook, and a draft of the post-AI edition.",
};

export default function HandbookHomePage() {
  return (
    <HandbookShell>
      <article className="handbook-article">
        <p className="case-kicker">Product Development Handbook</p>
        <h1>Two editions</h1>
        <p className="handbook-edition" role="note">
          The current handbook is the pre-AI edition, written for teams of specialists. A post-AI draft, on how those
          roles merge, is on the site as well.
        </p>
        <div className="handbook-editions">
          <Link href="/handbook/v1/">
            <strong>v1 · pre-AI</strong>
            <span>The current handbook. Eight chapters, from Welcome through Measure.</span>
          </Link>
          <Link href="/handbook/v2/">
            <strong>v2 · after AI · draft</strong>
            <span>The same chapters, rewritten for teams where the roles merge and people work with AI.</span>
          </Link>
        </div>
      </article>
    </HandbookShell>
  );
}
