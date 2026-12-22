"use client";

import { animated, to, useSpring } from "@react-spring/web";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from "react";
import { site } from "@/lib/site";

type LabItem = (typeof site.lab)[number];

const order = [
  "Product Development Handbook",
  "French vocab, daily",
  "Nowthen",
  "When Can I Quit My Job",
  "Design Research, a six-minute guide",
  "Minimum Viable Ceremonies",
  "Aligned",
  "COLAB Cohorts",
] as const;

const layout: Record<(typeof order)[number], { span: number; frame: number; tone: string }> = {
  "Product Development Handbook": { span: 7, frame: 440, tone: "plain" },
  "French vocab, daily": { span: 5, frame: 440, tone: "lime" },
  Nowthen: { span: 5, frame: 400, tone: "violet" },
  "When Can I Quit My Job": { span: 7, frame: 400, tone: "plain" },
  "Design Research, a six-minute guide": { span: 3, frame: 300, tone: "raised" },
  "Minimum Viable Ceremonies": { span: 3, frame: 300, tone: "blue" },
  Aligned: { span: 3, frame: 300, tone: "paper" },
  "COLAB Cohorts": { span: 3, frame: 300, tone: "plain" },
};

const spring = { mass: 5, tension: 350, friction: 40 };

function canTilt() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function Visual({ item, deckApart, bookOpen }: { item: LabItem; deckApart: boolean; bookOpen: boolean }) {
  if (item.name === "Product Development Handbook") {
    return (
      <span className={bookOpen ? "lab-books is-open" : "lab-books"}>
        <span className="lab-book lab-book-v1">
          <span>Product Development Handbook</span>
          <span className="lab-book-ed">v1 · pre-AI</span>
        </span>
        <span className="lab-book lab-book-v2">
          <span>Product Development Handbook</span>
          <span className="lab-book-ed">v2 · after AI · draft</span>
        </span>
      </span>
    );
  }
  if (item.name === "COLAB Cohorts") {
    return (
      <span className="lab-stat">
        <span className="lab-stat-n">100+</span>
        <span className="lab-stat-l">PMs mentored · 9+ NPS</span>
      </span>
    );
  }
  if (item.name === "Nowthen" && "images" in item && item.images) {
    return (
      <span className="lab-phones">
        {item.images.map((src, index) => (
          <span
            className={index === 1 ? "lab-phone lab-phone-mid" : "lab-phone lab-phone-side"}
            key={src}
            style={{ transform: index === 0 ? "translateY(10px) rotate(-5deg)" : index === 2 ? "translateY(10px) rotate(5deg)" : undefined }}
          >
            <span className="lab-phone-glass">
              <img
                src={src}
                alt={index === 0 ? "Nowthen claim screen" : index === 1 ? "Nowthen Today screen" : "Nowthen mosaic screen"}
              />
            </span>
          </span>
        ))}
      </span>
    );
  }
  if ("images" in item && item.images) {
    return (
      <span className={deckApart ? "lab-cards is-apart" : "lab-cards"}>
        {item.images.map((src, index) => (
          <img
            key={src}
            src={src}
            alt={index === item.images!.length - 1 ? "Minimum Viable Ceremonies cards: Retrospective, Hackathon and The Void" : ""}
          />
        ))}
      </span>
    );
  }
  if (item.name === "When Can I Quit My Job" && "image" in item && item.image) {
    return (
      <span className="lab-browser">
        <span className="lab-browser-bar">
          <span />
          <span />
          <span />
          <span className="lab-browser-url">whencaniquitmyjob.com</span>
        </span>
        <img src={item.image} alt="When Can I Quit My Job: comparing the Cruise scenario, with years to coast, years to quit and retirement net worth" />
      </span>
    );
  }
  if ((item.name === "French vocab, daily" || item.name === "Nowthen") && "image" in item && item.image) {
    const wide = item.name === "French vocab, daily";
    return (
      <span className={wide ? "lab-phone lab-phone-lg" : "lab-phone lab-phone-sm"} style={{ transform: `rotate(${wide ? 3 : -4}deg)` }}>
        <span className="lab-phone-glass">
          <img
            src={item.image}
            alt={
              wide
                ? "A French vocab video on TikTok: a macaron with the caption un macaron, a macaron"
                : "Nowthen Today screen: 5 down, 5 to go, with today’s tile and the next step"
            }
          />
        </span>
      </span>
    );
  }
  if ("image" in item && item.image) {
    const aligned = item.name === "Aligned";
    return (
      <img
        className={aligned ? "lab-cover lab-cover-blend" : "lab-cover"}
        src={item.image}
        alt={aligned ? "Cover of Aligned: Stakeholder Management for Product Leaders" : "Cover of Traject’s Design Research guide"}
        style={{ transform: `rotate(${aligned ? 4 : -4}deg)` }}
      />
    );
  }
  return (
    <span className="lab-frame-fallback" style={{ color: item.color }}>
      {item.kind}
    </span>
  );
}

function LabTile({
  item,
  hot,
  dimmed,
  onHot,
}: {
  item: LabItem;
  hot: boolean;
  dimmed: boolean;
  onHot: (name: string | null) => void;
}) {
  const place = layout[item.name as (typeof order)[number]];
  const tileRef = useRef<HTMLElement>(null);
  const deckTimer = useRef<number | null>(null);
  const [deckApart, setDeckApart] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const isDeck = item.name === "Minimum Viable Ceremonies";
  const isBooks = item.name === "Product Development Handbook";
  const [motion, api] = useSpring(() => ({
    rx: 0,
    ry: 0,
    s: 1,
    shrink: 1,
    config: spring,
  }));
  const caseHref = "caseId" in item && item.caseId ? `/work/${item.caseId}/` : item.href;
  const external = caseHref.startsWith("http");
  const download = "download" in item && item.download;
  const style = { gridColumn: `span ${place.span}` } as CSSProperties;

  const clearDeck = () => {
    if (deckTimer.current) window.clearTimeout(deckTimer.current);
    deckTimer.current = null;
    setDeckApart(false);
  };

  const playDeck = () => {
    if (!isDeck) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (deckTimer.current) window.clearTimeout(deckTimer.current);
    setDeckApart(true);
    deckTimer.current = window.setTimeout(() => {
      setDeckApart(false);
      deckTimer.current = null;
    }, 900);
  };

  useEffect(() => () => {
    if (deckTimer.current) window.clearTimeout(deckTimer.current);
  }, []);

  useEffect(() => {
    if (!canTilt()) {
      api.start({ rx: 0, ry: 0, s: 1, shrink: 1 });
      return;
    }
    api.start({ shrink: dimmed ? 0.94 : 1 });
  }, [api, dimmed]);

  const rest = () => {
    api.start({ rx: 0, ry: 0, s: 1, shrink: 1 });
    clearDeck();
    setBookOpen(false);
    onHot(null);
  };
  const highlight = () => {
    onHot(item.name);
    playDeck();
    if (isBooks && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) setBookOpen(true);
    if (!canTilt()) return;
    api.start({ s: 1.08, shrink: 1 });
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!canTilt() || !tileRef.current) return;
    const box = tileRef.current.getBoundingClientRect();
    const px = (event.clientX - box.left) / box.width - 0.5;
    const py = (event.clientY - box.top) / box.height - 0.5;
    api.start({
      rx: Math.max(-9, Math.min(9, -py * 18)),
      ry: Math.max(-11, Math.min(11, px * 22)),
      s: 1.08,
      shrink: 1,
    });
  };

  const body = (
    <>
      <animated.span
        className={`lab-frame lab-frame-${place.tone}`}
        style={{
          height: place.frame,
          transform: to([motion.shrink], (shrink) => `scale(${shrink})`),
        }}
      >
        <animated.div
          className="lab-tilt"
          style={{
            transform: to([motion.rx, motion.ry, motion.s], (rx, ry, s) =>
              `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`,
            ),
          }}
        >
          <Visual item={item} deckApart={deckApart} bookOpen={bookOpen} />
        </animated.div>
      </animated.span>
      <span className="lab-caption">
        <span className="tag" style={{ color: item.color }}>
          {item.kind}
        </span>
        <span className="lab-name">{item.name}</span>
        <span className="lab-line">{item.line}</span>
        <span className="lab-link">{external ? `${item.link} ↗` : item.link}</span>
      </span>
    </>
  );

  const hoverProps = {
    onPointerMove,
    onPointerEnter: highlight,
    onPointerLeave: rest,
    onFocus: highlight,
    onBlur: rest,
  };

  const tileClass = hot ? "lab-tile is-hot" : "lab-tile";

  if (caseHref === "#") {
    return (
      <div className={tileClass} style={style} ref={tileRef as RefObject<HTMLDivElement>} {...hoverProps}>
        {body}
      </div>
    );
  }
  return (
    <a
      className={`${tileClass} lab-tile-link`}
      style={style}
      ref={tileRef as RefObject<HTMLAnchorElement>}
      href={caseHref}
      {...hoverProps}
      {...(download ? { download: "Traject-Design-Research-Guide.pdf" } : {})}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {body}
    </a>
  );
}

export function LabBento() {
  const [hot, setHot] = useState<string | null>(null);
  const items = order.map((name) => {
    const item = site.lab.find((entry) => entry.name === name);
    if (!item) throw new Error(`Missing lab item: ${name}`);
    return item;
  });

  return (
    <div className={hot ? "lab-bento is-hovering" : "lab-bento"}>
      {items.map((item) => (
        <LabTile
          item={item}
          key={item.name}
          hot={hot === item.name}
          dimmed={Boolean(hot && hot !== item.name)}
          onHot={setHot}
        />
      ))}
    </div>
  );
}
