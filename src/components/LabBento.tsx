"use client";

import { animated, to, useSpring } from "@react-spring/web";
import { useCallback, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type RefObject } from "react";
import { GuideModal, guidePageSize } from "@/components/GuideModal";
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

const spring = { mass: 5, tension: 350, friction: 40 };

function canTilt() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function HandbookVolume() {
  return (
    <span
      className="lab-volume lab-volume-v1"
      style={{ "--w": "170px", "--h": "236px", "--d": "22px", "--c": "#F1EADA", "--c2": "#D8CFB7" } as CSSProperties}
    >
      <span className="lab-volume-back" />
      <span className="lab-volume-spine">
        <span>Product Development Handbook</span>
      </span>
      <span className="lab-volume-pages" />
      <span className="lab-volume-top" />
      <span className="lab-volume-front">
        <span className="lab-volume-rule" />
        <span className="lab-volume-kicker">NEW VERSION COMING SOON</span>
        <span className="lab-volume-title">
          Product
          <br />
          Development
          <br />
          Handbook
        </span>
        <span className="lab-volume-foot">
          <span>ASHLYN BAUM</span>
          <span>I</span>
        </span>
      </span>
    </span>
  );
}

function AlignedBook() {
  return (
    <span
      className="lab-volume lab-volume-aligned"
      role="img"
      aria-label="Cover of Aligned: Stakeholder Management for Product Leaders"
      style={{ "--w": "170px", "--h": "223px", "--d": "18px", "--c": "#1B5374", "--c2": "#0E3A55" } as CSSProperties}
    >
      <span className="lab-volume-back" />
      <span className="lab-volume-spine">
        <span>Aligned</span>
      </span>
      <span className="lab-volume-pages" />
      <span className="lab-volume-top" />
      <span className="lab-volume-front lab-volume-cover" />
    </span>
  );
}

function Visual({ item }: { item: LabItem }) {
  if (item.name === "Product Development Handbook") {
    return (
      <span className="lab-volumes lab-volumes-one">
        <HandbookVolume />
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
          <img
            key={src}
            className={index === 1 ? "lab-phone-shot lab-phone-shot-mid" : "lab-phone-shot lab-phone-shot-side"}
            src={src}
            alt={index === 0 ? "Nowthen claim screen" : index === 1 ? "Nowthen Today screen" : "Nowthen mosaic screen"}
            width={620}
            height={1260}
            loading="lazy"
            decoding="async"
            style={{ transform: index === 0 ? "translateY(6px) rotate(-5deg)" : index === 2 ? "translateY(6px) rotate(5deg)" : undefined }}
          />
        ))}
      </span>
    );
  }
  if ("images" in item && item.images) {
    return (
      <span className="mv">
        {item.images.map((src, index) => (
          <img
            key={src}
            className={`c${index + 1}`}
            src={src}
            alt={index === item.images!.length - 1 ? "Minimum Viable Ceremonies cards: Retrospective, Hackathon and The Void" : ""}
            width={205}
            height={src === "/assets/lab/mvc-void.png" ? 280 : 281}
            loading="lazy"
            decoding="async"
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
        <img
          src={item.image}
          alt="When Can I Quit My Job: comparing the Cruise scenario, with years to coast, years to quit and retirement net worth"
          width={1200}
          height={736}
          loading="lazy"
          decoding="async"
        />
      </span>
    );
  }
  if (item.name === "French vocab, daily" && "image" in item && item.image) {
    return (
      <img
        className="lab-phone-shot lab-phone-shot-lg"
        src={item.image}
        alt="A French vocab video on TikTok: a macaron with the caption un macaron, a macaron"
        width={620}
        height={1260}
        loading="lazy"
        decoding="async"
        style={{ transform: "rotate(3deg)" }}
      />
    );
  }
  if (item.name === "Design Research, a six-minute guide" && "image" in item && item.image) {
    return (
      <span className="dr">
        <img className="pg pg1" src="/assets/lab/design-research-guide/page-7.jpg" alt="" {...guidePageSize} loading="lazy" decoding="async" />
        <img className="pg pg2" src="/assets/lab/design-research-guide/page-3.jpg" alt="" {...guidePageSize} loading="lazy" decoding="async" />
        <img className="cv" src={item.image} alt="Cover of Traject’s Design Research guide" width={642} height={910} loading="lazy" decoding="async" />
        <span className="dl">PDF · 8 pages ↓</span>
      </span>
    );
  }
  if (item.name === "Aligned") {
    return (
      <span className="lab-volumes lab-volumes-one lab-volumes-aligned">
        <AlignedBook />
      </span>
    );
  }
  return (
    <span className="lab-frame-fallback" style={{ color: item.color }}>
      {item.kind}
    </span>
  );
}

function goMark(href: string) {
  return href.startsWith("http") ? "↗" : "→";
}

function LabTile({
  item,
  hot,
  onHot,
  onOpenGuide,
}: {
  item: LabItem;
  hot: boolean;
  onHot: (name: string | null) => void;
  onOpenGuide: () => void;
}) {
  const tileRef = useRef<HTMLElement>(null);
  const isDeck = item.name === "Minimum Viable Ceremonies" || item.name === "Design Research, a six-minute guide" || item.name === "Product Development Handbook" || item.name === "Aligned";
  const [motion, api] = useSpring(() => ({
    rx: 0,
    ry: 0,
    s: 1,
    config: spring,
  }));
  const guide = "viewer" in item && item.viewer === "pdf-modal";
  const caseHref = guide ? item.href : "caseId" in item && item.caseId ? `/work/${item.caseId}/` : item.href;
  const external = caseHref.startsWith("http");
  const style = { gridColumn: "span 3", ["--c" as string]: item.color } as CSSProperties;

  const rest = () => {
    api.start({ rx: 0, ry: 0, s: 1 });
    onHot(null);
  };
  const highlight = () => {
    onHot(item.name);
    if (!canTilt()) return;
    api.start({ s: 1.04 });
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!canTilt() || !tileRef.current) return;
    const box = tileRef.current.getBoundingClientRect();
    const px = (event.clientX - box.left) / box.width - 0.5;
    const py = (event.clientY - box.top) / box.height - 0.5;
    api.start({
      rx: Math.max(-6, Math.min(6, -py * 12)),
      ry: Math.max(-7, Math.min(7, px * 14)),
      s: 1.04,
    });
  };

  const body = (
    <>
      <animated.span
        className={`lab-frame${isDeck ? " lab-frame-deck" : ""}`}
        data-go={goMark(caseHref)}
        style={{ height: 300 }}
      >
        <animated.div
          className="lab-tilt"
          style={{
            transform: to([motion.rx, motion.ry, motion.s], (rx, ry, s) =>
              `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`,
            ),
          }}
        >
          <Visual item={item} />
        </animated.div>
      </animated.span>
      <span className="lab-caption">
        <span className="tag" style={{ color: item.color }}>
          {item.kind}
        </span>
        <span className="lab-name">{item.name}</span>
        <span className="lab-line">{item.line}</span>
        <span className="lab-link">
          {/[→↗↓]$/.test(item.link) ? item.link : external ? `${item.link} ↗` : `${item.link} →`}
        </span>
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

  const onGuideClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onOpenGuide();
  };

  return (
    <a
      className={`${tileClass} lab-tile-link`}
      style={style}
      ref={tileRef as RefObject<HTMLAnchorElement>}
      href={caseHref}
      {...hoverProps}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...(guide ? { onClick: onGuideClick } : {})}
    >
      {body}
    </a>
  );
}

export function LabBento() {
  const [hot, setHot] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const closeGuide = useCallback(() => setGuideOpen(false), []);
  const items = order.map((name) => {
    const item = site.lab.find((entry) => entry.name === name);
    if (!item) throw new Error(`Missing lab item: ${name}`);
    return item;
  });

  return (
    <>
      <div className={hot ? "lab-bento is-hovering" : "lab-bento"}>
        {items.map((item) => (
          <LabTile item={item} key={item.name} hot={hot === item.name} onHot={setHot} onOpenGuide={() => setGuideOpen(true)} />
        ))}
      </div>
      <GuideModal open={guideOpen} onClose={closeGuide} />
    </>
  );
}
