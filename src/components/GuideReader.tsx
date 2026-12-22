"use client";

import { useEffect, useRef, useState } from "react";

const pages = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `/assets/lab/design-research-guide/page-${n}.jpg`);

type Spread = [number | null, number | null];

const spreads: Spread[] = [
  [null, 0],
  [1, 2],
  [3, 4],
  [5, 6],
  [7, null],
];

function Sheet({ index, decorative = false }: { index: number | null; decorative?: boolean }) {
  if (index == null) return <span className="guide-blank" aria-hidden="true" />;
  return <img src={pages[index]} alt={decorative ? "" : `Design Research guide, page ${index + 1} of ${pages.length}`} />;
}

function statusLabel(wide: boolean, index: number) {
  if (!wide) return `Page ${index + 1} of ${pages.length}`;
  const [left, right] = spreads[index];
  if (left == null && right === 0) return "Cover";
  if (right == null && left === pages.length - 1) return "Back cover";
  return `Pages ${(left ?? 0) + 1}–${(right ?? 0) + 1} of ${pages.length}`;
}

export function GuideReader() {
  const [wide, setWide] = useState(true);
  const [index, setIndex] = useState(0);
  const [turn, setTurn] = useState<null | "next" | "prev">(null);
  const [turning, setTurning] = useState(false);
  const lock = useRef(false);
  const reduce = useRef(false);
  const turnRef = useRef<null | "next" | "prev">(null);
  const last = wide ? spreads.length - 1 : pages.length - 1;

  useEffect(() => {
    const media = window.matchMedia("(min-width: 760px)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setWide(media.matches);
      reduce.current = motion.matches;
    };
    sync();
    media.addEventListener("change", sync);
    motion.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    setIndex(0);
    setTurn(null);
    setTurning(false);
    turnRef.current = null;
    lock.current = false;
  }, [wide]);

  const finishTurn = () => {
    const direction = turnRef.current;
    if (!direction) return;
    turnRef.current = null;
    setIndex((current) => (direction === "next" ? Math.min(last, current + 1) : Math.max(0, current - 1)));
    setTurn(null);
    setTurning(false);
    lock.current = false;
  };

  const go = (direction: "next" | "prev") => {
    if (lock.current) return;
    if (direction === "next" && index >= last) return;
    if (direction === "prev" && index <= 0) return;
    if (reduce.current) {
      setIndex((current) => (direction === "next" ? Math.min(last, current + 1) : Math.max(0, current - 1)));
      return;
    }
    lock.current = true;
    turnRef.current = direction;
    setTurning(false);
    setTurn(direction);
  };

  useEffect(() => {
    if (!turn) return;
    const frame = window.requestAnimationFrame(() => setTurning(true));
    const fallback = window.setTimeout(finishTurn, 900);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(fallback);
    };
  }, [turn, last]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" || event.key === "PageDown") go("next");
      if (event.key === "ArrowLeft" || event.key === "PageUp") go("prev");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const spread = wide ? spreads[index] : null;
  const nextSpread = wide ? spreads[Math.min(last, index + 1)] : null;
  const prevSpread = wide ? spreads[Math.max(0, index - 1)] : null;
  const leftIndex = wide ? (turn === "prev" ? prevSpread?.[0] ?? null : spread?.[0] ?? null) : null;
  const rightIndex = wide
    ? turn === "next"
      ? nextSpread?.[1] ?? null
      : spread?.[1] ?? null
    : turn === "next"
      ? Math.min(last, index + 1)
      : turn === "prev"
        ? index
        : index;
  const singleUnder = !wide && turn === "prev" ? Math.max(0, index - 1) : rightIndex;

  return (
    <div className="guide-reader">
      <div className={wide ? "guide-stage" : "guide-stage is-single"}>
        <div className={wide ? "guide-book" : "guide-book is-single"}>
          {wide ? (
            <>
              <div className="guide-half">
                <Sheet index={leftIndex} />
              </div>
              <div className="guide-half">
                <Sheet index={rightIndex} />
              </div>
            </>
          ) : (
            <div className="guide-half">
              <Sheet index={singleUnder} />
            </div>
          )}
          {turn ? (
            <div
              className={`guide-leaf guide-leaf-${turn}${turning ? " is-turning" : ""}`}
              onTransitionEnd={(event) => {
                if (event.target === event.currentTarget && event.propertyName === "transform") finishTurn();
              }}
            >
              <span className="guide-leaf-face guide-leaf-front">
                <Sheet decorative index={wide ? (turn === "next" ? spread?.[1] ?? null : spread?.[0] ?? null) : index} />
              </span>
              <span className="guide-leaf-face guide-leaf-back">
                <Sheet
                  decorative
                  index={
                    wide
                      ? turn === "next"
                        ? nextSpread?.[0] ?? null
                        : prevSpread?.[1] ?? null
                      : null
                  }
                />
              </span>
            </div>
          ) : null}
          <button
            type="button"
            className="guide-hit guide-hit-prev"
            onClick={() => go("prev")}
            disabled={index === 0}
            aria-label="Previous page"
          />
          <button
            type="button"
            className="guide-hit guide-hit-next"
            onClick={() => go("next")}
            disabled={index === last}
            aria-label="Next page"
          />
        </div>
      </div>
      <div className="guide-controls">
        <button type="button" onClick={() => go("prev")} disabled={index === 0 || turn != null}>
          Previous page
        </button>
        <p aria-live="polite">{statusLabel(wide, index)}</p>
        <button type="button" onClick={() => go("next")} disabled={index === last || turn != null}>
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
