"use client";

import { useEffect, useRef, useState } from "react";

export const guidePageSize = { width: 759, height: 1075 };

const pages = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `/assets/lab/design-research-guide/page-${n}.jpg`);
const alts = [
  "Cover",
  "Understand your user",
  "Interviews",
  "Workshops",
  "Usability trials",
  "Usability trials (continued)",
  "Data into insight",
  "Back cover",
];

export function GuideModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [page, setPage] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setPage(0);
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "ArrowRight") setPage((current) => Math.min(pages.length - 1, current + 1));
      if (event.key === "ArrowLeft") setPage((current) => Math.max(0, current - 1));
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="guide-modal" role="presentation" onClick={onClose}>
      <div
        ref={panelRef}
        className="guide-modal-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Design Research, a six-minute guide"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="guide-modal-top">
          <div>
            <span className="guide-modal-kicker">Traject · Resource</span>
            <p className="guide-modal-title">Design Research, a six-minute guide</p>
          </div>
          <div className="guide-modal-actions">
            <span className="guide-modal-count">
              {page + 1} / {pages.length}
            </span>
            <a className="guide-modal-dl" href="/assets/traject-design-research-guide.pdf" download="Traject-Design-Research-Guide.pdf">
              Download PDF ↓
            </a>
            <button ref={closeRef} className="guide-modal-x" type="button" aria-label="Close" onClick={onClose}>
              ×
            </button>
          </div>
        </div>
        <div className="guide-modal-stage">
          <button className="guide-modal-nav" type="button" aria-label="Previous page" disabled={page === 0} onClick={() => setPage((current) => Math.max(0, current - 1))}>
            ←
          </button>
          <img className="guide-modal-page" src={pages[page]} alt={alts[page]} {...guidePageSize} decoding="async" />
          <button
            className="guide-modal-nav"
            type="button"
            aria-label="Next page"
            disabled={page === pages.length - 1}
            onClick={() => setPage((current) => Math.min(pages.length - 1, current + 1))}
          >
            →
          </button>
        </div>
        <div className="guide-modal-thumbs">
          {pages.map((src, index) => (
            <button
              key={src}
              className="guide-modal-thumb"
              type="button"
              aria-label={`Page ${index + 1}: ${alts[index]}`}
              aria-current={index === page ? "true" : undefined}
              onClick={() => setPage(index)}
            >
              <img src={src} alt="" {...guidePageSize} loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
