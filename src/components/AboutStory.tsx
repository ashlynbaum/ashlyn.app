"use client";

import { animated, to, useSpring } from "@react-spring/web";
import { useRef, type PointerEvent } from "react";
import { site } from "@/lib/site";

const spring = { mass: 5, tension: 350, friction: 40 };

function canTilt() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function AboutStory() {
  const photoRef = useRef<HTMLElement>(null);
  const [motion, api] = useSpring(() => ({ rx: 0, ry: 0, config: spring }));

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!canTilt() || !photoRef.current) return;
    const box = photoRef.current.getBoundingClientRect();
    const px = (event.clientX - box.left) / box.width - 0.5;
    const py = (event.clientY - box.top) / box.height - 0.5;
    api.start({
      rx: Math.max(-9, Math.min(9, -py * 18)),
      ry: Math.max(-11, Math.min(11, px * 22)),
    });
  };

  return (
    <div className="about-story">
      <figure
        className="about-photo"
        ref={photoRef}
        onPointerMove={onPointerMove}
        onPointerLeave={() => api.start({ rx: 0, ry: 0 })}
      >
        <animated.img
          src={site.about.photo}
          alt={site.about.photoAlt}
          width={900}
          height={1200}
          style={{
            transform: to([motion.rx, motion.ry], (rx, ry) => `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) rotate(-2deg)`),
          }}
        />
        <figcaption>{site.about.caption}</figcaption>
      </figure>
      <div>
        <p className="section-label">{site.copy.about.label}</p>
        <h2 id="about-heading">{site.about.title}</h2>
        <div className="about-story-body">
          {site.about.paragraphs.map((paragraph, index) => (
            <p key={paragraph} className={index === site.about.paragraphs.length - 1 ? "is-last" : undefined}>
              {paragraph}
            </p>
          ))}
        </div>
        <div className="about-facts">
          {site.about.facts.map((fact) => (
            <div className="about-fact" key={fact.label}>
              <strong>{fact.n}</strong>
              <span>{fact.label}</span>
            </div>
          ))}
        </div>
        <p className="about-now">
          <span className="about-now-dot" aria-hidden="true" />
          <span className="about-now-label">Now</span>
          <span className="about-now-text">{site.about.now}</span>
        </p>
      </div>
    </div>
  );
}
