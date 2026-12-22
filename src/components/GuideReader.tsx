"use client";

import { useEffect, useState } from "react";

const pages = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `/assets/lab/design-research/page-${n}.png`);

export function GuideReader() {
  const [page, setPage] = useState(0);
  const last = pages.length - 1;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" || event.key === "PageDown") {
        setPage((current) => Math.min(last, current + 1));
      }
      if (event.key === "ArrowLeft" || event.key === "PageUp") {
        setPage((current) => Math.max(0, current - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last]);

  return (
    <div className="guide-reader">
      <div className="guide-stage">
        <img src={pages[page]} alt={`Design Research guide, page ${page + 1} of ${pages.length}`} />
      </div>
      <div className="guide-controls">
        <button type="button" onClick={() => setPage((current) => Math.max(0, current - 1))} disabled={page === 0}>
          Previous page
        </button>
        <p aria-live="polite">
          Page {page + 1} of {pages.length}
        </p>
        <button type="button" onClick={() => setPage((current) => Math.min(last, current + 1))} disabled={page === last}>
          Next page
        </button>
      </div>
      <p className="guide-download">
        <a href="/assets/traject-design-research-guide.pdf" download="Traject-Design-Research-Guide.pdf">
          Download the PDF ↓
        </a>
      </p>
    </div>
  );
}
