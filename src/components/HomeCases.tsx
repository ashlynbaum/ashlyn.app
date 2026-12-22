"use client";

import Link from "next/link";
import { animated, to, useSpring } from "@react-spring/web";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { FactoryBoard } from "@/components/FactoryBoard";
import { site } from "@/lib/site";

type HomeCase = (typeof site.homeCases)[number];

const spring = { mass: 5, tension: 350, friction: 40 };

function canTilt() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function Browser({ src, alt, tall }: { src: string; alt: string; tall: number }) {
  return (
    <span className="case-window">
      <span className="case-window-bar">
        <span />
        <span />
        <span />
      </span>
      <img src={src} alt={alt} style={{ height: tall }} />
    </span>
  );
}

function Visual({ item }: { item: HomeCase }) {
  if (item.visual === "factory-board") return <FactoryBoard />;
  if (Array.isArray(item.visual)) {
    return (
      <>
        <span className="case-window-tilt case-window-left">
          <Browser src={item.visual[0]} alt="Accreditron information request, with completed sections ticked" tall={260} />
        </span>
        <span className="case-window-tilt case-window-right">
          <Browser src={item.visual[1]} alt="Accreditron organisation profile with shared reports" tall={260} />
        </span>
      </>
    );
  }
  const alt =
    item.id === "freshpaint"
      ? "Freshpaint AI: answering which platforms send the most traffic, with a chart and a funnel"
      : "OneSignal Email product tour";
  return (
    <span className={item.id === "onesignal" ? "case-window-tilt case-window-onesignal" : "case-window-tilt case-window-fresh"}>
      <Browser src={item.visual} alt={alt} tall={item.id === "onesignal" ? 300 : 330} />
    </span>
  );
}

function CaseTile({ item }: { item: HomeCase }) {
  const tileRef = useRef<HTMLAnchorElement>(null);
  const [hot, setHot] = useState(false);
  const [motion, api] = useSpring(() => ({ rx: 0, ry: 0, s: 1, config: spring }));
  const frame = item.span === 7 && item.id === "valleyai" ? 460 : item.span === 5 && item.id === "freshpaint" ? 460 : 420;
  const tone = item.id === "valleyai" || item.id === "freshpaint" ? "plain" : item.id === "onesignal" ? "coral" : "blue";

  const rest = () => {
    setHot(false);
    api.start({ rx: 0, ry: 0, s: 1 });
  };
  const onPointerMove = (event: PointerEvent<HTMLAnchorElement>) => {
    if (!canTilt() || !tileRef.current) return;
    const box = tileRef.current.getBoundingClientRect();
    const px = (event.clientX - box.left) / box.width - 0.5;
    const py = (event.clientY - box.top) / box.height - 0.5;
    api.start({
      rx: Math.max(-9, Math.min(9, -py * 18)),
      ry: Math.max(-11, Math.min(11, px * 22)),
      s: 1.06,
    });
  };

  return (
    <Link
      className="home-case"
      href={`/work/${item.id}/`}
      ref={tileRef}
      style={{ gridColumn: `span ${item.span}`, ["--c" as string]: item.color } as CSSProperties}
      onPointerEnter={() => canTilt() && setHot(true)}
      onPointerMove={onPointerMove}
      onPointerLeave={rest}
      onBlur={rest}
    >
      <span className={`home-case-frame home-case-${tone}`} style={{ height: frame }}>
        <animated.span
          className="home-case-visual"
          style={{
            transform: to([motion.rx, motion.ry, motion.s], (rx, ry, s) =>
              hot ? `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})` : `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`,
            ),
          }}
        >
          <Visual item={item} />
        </animated.span>
      </span>
      <span className="home-case-cap">
        <span className="home-case-where">{item.where}</span>
        <span className="home-case-title">{item.title}</span>
        <span className="home-case-result">
          <strong>{item.n}</strong>
          <span>{item.line}</span>
        </span>
        <span className="home-case-read">
          <span className="case-sweep">{site.ui.readCase.replace(/\s*→\s*$/, "")}</span>
          <span className="case-arrow" aria-hidden="true">
            →
          </span>
        </span>
      </span>
    </Link>
  );
}

export function HomeCases() {
  return (
    <div className="home-cases">
      {site.homeCases.map((item) => (
        <CaseTile item={item} key={item.id} />
      ))}
    </div>
  );
}
