import type { Metadata } from "next";
import Link from "next/link";
import { GuideReader } from "@/components/GuideReader";

export const metadata: Metadata = {
  title: "Design Research, a six-minute guide · ashlyn.app",
  description: "Traject’s conference guide to interviews, workshops and usability testing.",
};

export default function DesignResearchPage() {
  return (
    <div className="case-shell handbook-shell">
      <a className="skip-to-main" href="#main-content">
        Skip to main content
      </a>
      <header className="case-bar">
        <Link className="back" href="/#lab">
          <span className="back-desktop">← Back to the lab</span>
          <span className="back-mobile">← Lab</span>
        </Link>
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
