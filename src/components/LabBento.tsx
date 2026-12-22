"use client";

import { animated, to, useSpring } from "@react-spring/web";
import { useRef, type CSSProperties, type ReactNode } from "react";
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
  Nowthen: { span: 5, frame: 400, tone: "coral" },
  "When Can I Quit My Job": { span: 7, frame: 400, tone: "plain" },
  "Design Research, a six-minute guide": { span: 3, frame: 300, tone: "raised" },
  "Minimum Viable Ceremonies": { span: 3, frame: 300, tone: "blue" },
  Aligned: { span: 3, frame: 300, tone: "paper" },
  "COLAB Cohorts": { span: 3, frame: 300, tone: "plain" },
};

function useFinePointer() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function Tilt({ children, rest = 0 }: { children: ReactNode; rest?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, api] = useSpring(() => ({
    rx: 0,
    ry: 0,
    s: 1,
    config: { mass: 5, tension: 350, friction: 40 },
  }));

  return (
    <animated.div
      ref={ref}
      className="lab-tilt"
      style={{
        transform: to([style.rx, style.ry, style.s], (rx, ry, s) =>
          `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) rotate(${rest}deg) scale(${s})`,
        ),
      }}
      onPointerMove={(event) => {
        if (!useFinePointer() || !ref.current) return;
        const box = ref.current.getBoundingClientRect();
        const px = (event.clientX - box.left) / box.width - 0.5;
        const py = (event.clientY - box.top) / box.height - 0.5;
        api.start({
          rx: Math.max(-9, Math.min(9, -py * 18)),
          ry: Math.max(-11, Math.min(11, px * 22)),
          s: 1.06,
        });
      }}
      onPointerLeave={() => api.start({ rx: 0, ry: 0, s: 1 })}
    >
      {children}
    </animated.div>
  );
}

function Visual({ item }: { item: LabItem }) {
  if (item.name === "Product Development Handbook") {
    return (
      <Tilt rest={0}>
        <span className="lab-books">
          <span className="lab-book lab-book-v1">
            <span>Product Development Handbook</span>
            <span className="lab-book-ed">v1 · pre-AI</span>
          </span>
          <span className="lab-book lab-book-v2">
            <span>Product Development Handbook</span>
            <span className="lab-book-ed">v2 · after AI · coming soon</span>
          </span>
        </span>
      </Tilt>
    );
  }
  if (item.name === "COLAB Cohorts") {
    return (
      <Tilt>
        <span className="lab-stat">
          <span className="lab-stat-n">100+</span>
          <span className="lab-stat-l">PMs mentored · 9+ NPS</span>
        </span>
      </Tilt>
    );
  }
  if ("images" in item && item.images) {
    return (
      <Tilt>
        <span className="lab-cards">
          {item.images.map((src, index) => (
            <img
              key={src}
              src={src}
              alt={index === item.images!.length - 1 ? "Minimum Viable Ceremonies cards: Retrospective, Hackathon and The Void" : ""}
            />
          ))}
        </span>
      </Tilt>
    );
  }
  if (item.name === "When Can I Quit My Job" && "image" in item && item.image) {
    return (
      <Tilt rest={-2}>
        <span className="lab-browser">
          <span className="lab-browser-bar">
            <span />
            <span />
            <span />
            <span className="lab-browser-url">whencaniquitmyjob.com</span>
          </span>
          <img src={item.image} alt="When Can I Quit My Job: comparing the Cruise scenario, with years to coast, years to quit and retirement net worth" />
        </span>
      </Tilt>
    );
  }
  if ((item.name === "French vocab, daily" || item.name === "Nowthen") && "image" in item && item.image) {
    const wide = item.name === "French vocab, daily";
    return (
      <Tilt rest={wide ? 3 : -4}>
        <span className={wide ? "lab-phone lab-phone-lg" : "lab-phone lab-phone-sm"}>
          <img
            src={item.image}
            alt={
              wide
                ? "A French vocab video on TikTok: a macaron with the caption un macaron, a macaron"
                : "Nowthen Today screen: 5 down, 5 to go, with today’s tile and the next step"
            }
          />
        </span>
      </Tilt>
    );
  }
  if ("image" in item && item.image) {
    const aligned = item.name === "Aligned";
    return (
      <Tilt rest={aligned ? 4 : -4}>
        <img
          className={aligned ? "lab-cover lab-cover-blend" : "lab-cover"}
          src={item.image}
          alt={aligned ? "Cover of Aligned: Stakeholder Management for Product Leaders" : "Cover of Traject’s Design Research guide"}
        />
      </Tilt>
    );
  }
  return (
    <span className="lab-frame-fallback" style={{ color: item.color }}>
      {item.kind}
    </span>
  );
}

export function LabBento() {
  const items = order.map((name) => {
    const item = site.lab.find((entry) => entry.name === name);
    if (!item) throw new Error(`Missing lab item: ${name}`);
    return item;
  });

  return (
    <div className="lab-bento">
      {items.map((item) => {
        const place = layout[item.name as (typeof order)[number]];
        const caseHref = "caseId" in item && item.caseId ? `/work/${item.caseId}/` : item.href;
        const external = caseHref.startsWith("http");
        const download = "download" in item && item.download;
        const style = { gridColumn: `span ${place.span}` } as CSSProperties;
        const body = (
          <>
            <span className={`lab-frame lab-frame-${place.tone}`} style={{ height: place.frame }}>
              <Visual item={item} />
            </span>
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
        if (caseHref === "#") {
          return (
            <div className="lab-tile" style={style} key={item.name}>
              {body}
            </div>
          );
        }
        return (
          <a
            className="lab-tile lab-tile-link"
            style={style}
            key={item.name}
            href={caseHref}
            {...(download ? { download: "Traject-Design-Research-Guide.pdf" } : {})}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {body}
          </a>
        );
      })}
    </div>
  );
}
