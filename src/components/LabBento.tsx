"use client";

import { animated, to, useSpring } from "@react-spring/web";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { site } from "@/lib/site";

const spans = [7, 5, 5, 7, 3, 3, 3, 3];
const frames = [440, 440, 400, 400, 300, 300, 300, 300];

function useFinePointer() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches
    && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function Tilt({
  children,
  rest = 0,
}: {
  children: ReactNode;
  rest?: number;
}) {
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
        api.start({ rx: Math.max(-9, Math.min(9, -py * 18)), ry: Math.max(-11, Math.min(11, px * 22)), s: 1.06 });
      }}
      onPointerLeave={() => api.start({ rx: 0, ry: 0, s: 1 })}
    >
      {children}
    </animated.div>
  );
}

export function LabBento() {
  return (
    <div className="lab-bento">
      {site.lab.map((item, index) => {
        const external = item.href.startsWith("http");
        const download = "download" in item && item.download;
        const image = "image" in item ? item.image : undefined;
        const phone = Boolean(item.caseId);
        const frame = frames[index] ?? 300;
        const span = spans[index] ?? 3;
        const visual = image ? (
          <Tilt rest={phone ? -4 : 0}>
            {phone ? (
              <span className="lab-phone">
                <img src={image} alt="" />
              </span>
            ) : (
              <img className="lab-cover" src={image} alt="" />
            )}
          </Tilt>
        ) : (
          <span className="lab-frame-fallback" style={{ color: item.color }}>
            {item.kind}
          </span>
        );
        const body = (
          <>
            <span className="lab-frame" style={{ height: frame }}>
              {visual}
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
        const style = { gridColumn: `span ${span}` } as CSSProperties;
        if (item.href === "#") {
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
            href={item.href}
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
