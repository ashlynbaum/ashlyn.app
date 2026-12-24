import type { Metadata } from "next";
import { BackLink } from "@/components/BackLink";
import { GuideReader } from "@/components/GuideReader";
import { shareFor } from "@/lib/share";

export const metadata: Metadata = shareFor("/lab/design-research/", {
  title: "Design Research, a six-minute guide · ashlyn.app",
  description: "Traject’s conference guide to interviews, workshops and usability testing.",
});

export default function DesignResearchPage() {
  return (
    <div className="case-shell handbook-shell">
      <a className="skip-to-main" href="#main-content">
        Skip to main content
      </a>
      <header className="case-bar">
        <BackLink className="back" href="/#lab">
          <span className="back-desktop">← Back to the lab</span>
          <span className="back-mobile">← Lab</span>
        </BackLink>
      </header>
      <main id="main-content">
        <article className="handbook-article guide-article">
          <p className="case-kicker">Lab · Design Research</p>
          <h1>A six-minute guide</h1>
          <p className="handbook-dek">
            Traject’s conference guide to interviews, workshops and usability testing. These are the pages from the PDF.
          </p>
          <GuideReader />
        </article>
      </main>
    </div>
  );
}
