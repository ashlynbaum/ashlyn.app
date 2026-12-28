"use client";

import Link from "next/link";
import { animated, to, useSpring } from "@react-spring/web";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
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

function visualAlt(item: HomeCase) {
  if (item.id === "valleyai") {
    return "Before, a full team shipped one change; now three people and the code factory ship fifty in the same time";
  }
  if (item.id === "freshpaint") {
    return "Freshpaint AI: answering which platforms send the most traffic, with a chart and a funnel";
  }
  if (item.id === "onesignal") {
    return "OneSignal Auto Warm Up: months of manual work become a single click. Launch artwork by Jenny Dang for OneSignal";
  }
  return "Accreditron supports the audit process: which steps happen in the app and which happen outside it";
}

function CaseVisual({ item }: { item: HomeCase }) {
  const src = typeof item.visual === "string" ? item.visual : item.visual[0];
  const alt = visualAlt(item);
  const imageProps = {
    src,
    width: item.visualWidth,
    height: item.visualHeight,
    loading: "lazy",
    decoding: "async",
  } as const;
  const art = "visualStyle" in item && item.visualStyle === "art";
  if (art) {
    return <img className={`home-case-art home-case-art-${item.id}`} alt={alt} {...imageProps} />;
  }
  return (
    <span className={`home-case-shot home-case-shot-${item.id}`}>
      <span className="home-case-shot-bar">
        <span />
        <span />
        <span />
      </span>
      <img alt={alt} {...imageProps} />
    </span>
  );
}

function CaseTile({ item }: { item: HomeCase }) {
  const tileRef = useRef<HTMLAnchorElement>(null);
  const [hot, setHot] = useState(false);
  const [motion, api] = useSpring(() => ({ rx: 0, ry: 0, s: 1, config: spring }));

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
      className={`home-case home-case-${item.id}`}
      href={`/work/${item.id}/`}
      ref={tileRef}
      style={{ gridColumn: `span ${item.span}`, ["--c" as string]: item.color } as CSSProperties}
      onPointerEnter={() => canTilt() && setHot(true)}
      onPointerMove={onPointerMove}
      onPointerLeave={rest}
      onBlur={rest}
    >
      <span className="home-case-frame" style={{ background: item.color }}>
        <span className="home-case-copy">
          <span className="home-case-where">{item.where}</span>
          <span>
            <strong className={item.n.length > 16 ? "home-case-n home-case-n-phrase" : "home-case-n"}>{item.n}</strong>
            {"msg" in item && item.msg ? <span className="home-case-msg">{item.msg}</span> : null}
            {"sub" in item && item.sub ? <span className="home-case-sub">{item.sub}</span> : null}
          </span>
        </span>
        <animated.span
          className="home-case-visual"
          style={{
            transform: to([motion.rx, motion.ry, motion.s], (rx, ry, s) =>
              hot
                ? `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`
                : `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`,
            ),
          }}
        >
          <CaseVisual item={item} />
        </animated.span>
      </span>
      <span className="home-case-cap">
        <span className="home-case-title">{item.title}</span>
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
