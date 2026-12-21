"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Avatar } from "@/components/Avatar";
import { FitSection } from "@/components/FitSection";
import { desktopMotion, mobileMotion } from "@/lib/motion";
import { forParam, site, splitRole, type FitRoleId } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger);

const DESKTOP_SCROLL = 2500;
const MOBILE_SCROLL = 1556;
const DESKTOP_SKIP = 2450;

function subscribeSearch() {
  return () => {};
}

function readSearchRole(): FitRoleId | null {
  return forParam[new URLSearchParams(window.location.search).get("for") ?? ""] ?? null;
}

function useMedia(query: string) {
  return useSyncExternalStore(
    (onStoreChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onStoreChange);
      return () => media.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function HomeClient() {
  const mobile = useMedia("(max-width: 767px)");
  const reduce = useMedia("(prefers-reduced-motion: reduce)");
  const [progress, setProgress] = useState(0);
  const [scale, setScale] = useState(1);
  const urlRole = useSyncExternalStore(subscribeSearch, readSearchRole, () => null);
  const [picked, setPicked] = useState<FitRoleId | null | undefined>(undefined);
  const role = picked === undefined ? urlRole : picked;
  const [fading, setFading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const fadeTimer = useRef<number | null>(null);
  const copyTimer = useRef<number | null>(null);

  const scrollSpan = mobile ? MOBILE_SCROLL : DESKTOP_SCROLL;
  const motion = useMemo(
    () => (mobile ? mobileMotion(progress, reduce, site.ui.steps) : desktopMotion(progress, reduce, site.ui.steps)),
    [mobile, progress, reduce],
  );

  useEffect(() => {
    const frameW = mobile ? 390 : 1440;
    const frameH = mobile ? 844 : 900;
    const fit = () => setScale(Math.max(window.innerWidth / frameW, window.innerHeight / frameH));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [mobile]);

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: stageRef.current,
      start: "top top",
      end: () => `+=${scrollSpan}`,
      scrub: true,
      onUpdate: (self) => setProgress(self.progress),
    });
    return () => trigger.kill();
  }, [scrollSpan, mobile]);

  const scrollTo = (top: number) => {
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  };

  const scrollToSection = (id: string | null) => {
    setMenu(false);
    if (!id) {
      scrollTo(0);
      return;
    }
    const section = document.getElementById(id);
    if (section) scrollTo(section.offsetTop);
  };

  const pickRole = (next: FitRoleId | null) => {
    if (next === role) return;
    const apply = () => {
      setPicked(next);
      setCopied(false);
      setFading(false);
      const url = new URL(window.location.href);
      if (!next) url.searchParams.delete("for");
      else {
        const key = Object.entries(forParam).find(([param, id]) => id === next && param !== "health")?.[0];
        if (key) url.searchParams.set("for", key);
      }
      window.history.replaceState(null, "", url);
    };
    if (reduce) {
      apply();
      return;
    }
    setFading(true);
    if (fadeTimer.current) window.clearTimeout(fadeTimer.current);
    fadeTimer.current = window.setTimeout(apply, 170);
  };

  const copyLink = () => {
    if (!role) return;
    const url = site.fitRoles[role].url.startsWith("http") ? site.fitRoles[role].url : `https://${site.fitRoles[role].url}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1600);
  };

  const selected = role ? site.fitRoles[role] : null;
  const heroClickable = motion.heroOpacity > 0.5;
  const callout = site.heroCallouts.Now;
  const headline = site.copy.hero.headline.original;
  const accent = site.copy.hero.headline.accentWord.original;
  const [before, after] = headline.split(accent);

  const stageHeight = `calc(100vh + ${scrollSpan}px)`;

  return (
    <div className="page">
      <div className="stage-scroll" ref={stageRef} style={{ height: stageHeight }}>
        <div className="stage">
          <div
            className={mobile ? "frame frame-mobile" : "frame frame-desktop"}
            style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
          >
            <img
              className={mobile ? "photo-top photo-top-mobile" : "photo-top photo-top-desktop"}
              src="/assets/desk-top.jpg"
              alt={mobile ? site.ui.deskTopAltMobile : site.ui.deskTopAlt}
              style={{
                transform: `translateY(${motion.topShift}px) scale(${motion.topScale})`,
                opacity: motion.topOpacity,
              }}
            />

            <div
              className={mobile ? "photo-front photo-front-mobile" : "photo-front photo-front-desktop"}
              style={{
                opacity: motion.frontOpacity,
                filter: motion.frontBlur ? `blur(${motion.frontBlur.toFixed(2)}px)` : "none",
                transform: `translate(${motion.frontX}px, ${motion.frontY}px) scale(${motion.frontScale})`,
              }}
            >
              <img className="front-img" src="/assets/desk-front.jpg" alt={site.ui.deskFrontAlt} />
              {!mobile && <div className="dim" aria-hidden="true" style={{ opacity: motion.dimOpacity }} />}

              <div className="monitor">
                {mobile ? (
                  <div className="mobile-call" style={{ transform: "scale(0.4875)" }}>
                    <div className="mobile-call-tile">
                      <img className={reduce ? undefined : "avbob"} src="/assets/avatar-fallback.png" alt={site.ui.avatarAlt} />
                      <div className="name-tag">{site.ui.brand}</div>
                    </div>
                    <div className="call-controls">
                      <a className="book" href={site.ui.bookCallHref}>{site.ui.bookCall}</a>
                    </div>
                  </div>
                ) : (
                  <div className="fit-page" style={{ transform: "scale(0.52)" }}>
                    <div style={{ opacity: motion.workOpacity, pointerEvents: motion.workOpacity > 0.5 ? "auto" : "none", height: "100%" }}>
                      <FitSection role={role} fading={fading} copied={copied} onPick={pickRole} onCopy={copyLink} />
                    </div>
                  </div>
                )}
              </div>

              {!mobile && (
                <div className="laptop">
                  <div className="call" style={{ transform: "scale(0.4319)" }}>
                    <div className="call-bar">
                      <span>{site.ui.laptopChrome}</span>
                      <span><span className="live" />{site.ui.laptopTimer}</span>
                    </div>
                    <div className="call-tile">
                      <Avatar reduce={reduce} />
                      <div className="you">{site.ui.you}</div>
                      <div className="name-tag">
                        {site.ui.brand} <span>· {site.copy.laptopCall.nameTag.split(" · ").slice(1).join(" · ")}</span>
                      </div>
                    </div>
                    <div className="call-controls">
                      <span className="ctrl" aria-hidden="true">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FAFAFA" strokeWidth="1.8" strokeLinecap="round"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
                      </span>
                      <span className="ctrl" aria-hidden="true">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FAFAFA" strokeWidth="1.8" strokeLinejoin="round"><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3z" /></svg>
                      </span>
                      <a className="book" href={site.ui.bookCallHref}>{site.ui.bookCall}</a>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {mobile && (
              <div
                className="fit-screen"
                style={{ opacity: motion.screenOpacity, pointerEvents: motion.screenOpacity > 0.5 ? "auto" : "none" }}
              >
                <FitSection compact role={role} fading={fading} copied={copied} onPick={pickRole} onCopy={copyLink} />
              </div>
            )}

            <div className="hero" style={{ opacity: motion.heroOpacity, transform: `translateY(${motion.heroShift}px)` }}>
              <p className="eyebrow">{site.copy.hero.eyebrow}</p>
              <h1>
                {before}<span>{accent}</span>{after}
              </h1>
              <div className="pill" style={{ pointerEvents: heroClickable ? "auto" : "none" }}>
                <span className="pill-dot" />
                <span>{callout.text}</span>
                <button type="button" onClick={() => scrollToSection("work")}>{callout.cta}</button>
              </div>
              <div>
                <button className="skip" type="button" style={{ pointerEvents: heroClickable ? "auto" : "none" }} onClick={() => scrollTo(mobile ? MOBILE_SCROLL : DESKTOP_SKIP)}>
                  {site.copy.hero.skipLink}
                </button>
              </div>
            </div>

            <header className="site-header">
              <button className="brand" type="button" onClick={() => scrollToSection(null)}>{site.ui.brand}</button>
              {mobile ? (
                <button className="menu-btn" type="button" aria-label={site.ui.openMenu} aria-expanded={menu} onClick={() => setMenu(true)}>
                  {site.ui.menu}
                </button>
              ) : (
                <nav aria-label="Primary">
                  {site.copy.nav.slice(0, 4).map((label) => (
                    <button key={label} className="nav-btn" type="button" onClick={() => scrollToSection(label.toLowerCase())}>{label}</button>
                  ))}
                  <a className="resume" href={site.ui.resumeHref}>{site.ui.resume}</a>
                </nav>
              )}
            </header>

            <div className="progress" style={{ opacity: 1 - motion.pipOpacity }}>
              <div className="progress-row"><span>{motion.stepLabel}</span><span>{site.ui.scrollHint}</span></div>
              <div className="progress-track"><div className="progress-fill" style={{ width: `${(progress * 100).toFixed(1)}%` }} /></div>
            </div>

            <a
              className="pip"
              href={site.ui.bookCallHref}
              style={{ opacity: motion.pipOpacity, pointerEvents: motion.pipOpacity > 0.5 ? "auto" : "none" }}
            >
              <span className="pip-face">
                <img src="/assets/avatar-face.png" alt="" aria-hidden="true" />
              </span>
              {mobile ? (
                <span style={{ fontWeight: 700, fontSize: 13 }}>{site.ui.pipMobile} <span style={{ color: "var(--lime)" }}>→</span></span>
              ) : (
                <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>{site.copy.laptopCall.pip.title}</span>
                  <span style={{ fontSize: 13, color: "var(--lime)" }}>{site.copy.laptopCall.pip.link}</span>
                </span>
              )}
            </a>

            {menu && (
              <nav className="menu-sheet dcin" aria-label="Primary">
                <button className="menu-close" type="button" aria-label={site.ui.closeMenu} onClick={() => setMenu(false)}>{site.ui.closeMenu}</button>
                <button className="menu-link" type="button" onClick={() => scrollToSection("work")}>Work</button>
                <button className="menu-link" type="button" onClick={() => scrollToSection("lab")}>Lab</button>
                <button className="menu-link" type="button" onClick={() => scrollToSection("about")}>About</button>
                <button className="menu-link" type="button" onClick={() => scrollToSection("contact")}>Contact</button>
                <a href={site.ui.resumeHref} style={{ display: "block", marginTop: 24, fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--lime)" }}>{site.ui.resume}</a>
              </nav>
            )}
          </div>
        </div>
      </div>

      <section className="section" id="work">
        <div className="work-head">
          <span className="section-label">{site.copy.workHeading}</span>
          {selected && (
            <span className="work-note" style={{ color: selected.color }}>
              {mobile ? (
                <button type="button" onClick={() => pickRole(null)} style={{ color: selected.color }}>
                  {site.ui.highlightedFor} {selected.label} · {site.ui.showAll}
                </button>
              ) : (
                <>
                  {site.ui.highlightedFor} {selected.label}
                  <button type="button" onClick={() => pickRole(null)}>{site.ui.showAll}</button>
                </>
              )}
            </span>
          )}
        </div>
        <div onMouseLeave={() => setHover(null)}>
          {site.work.map((item) => {
            const highlighted = !selected || selected.hi.includes(item.name);
            const caseId = site.caseFor[item.name as keyof typeof site.caseFor];
            const parts = splitRole(item.role);
            const active = hover === item.name;
            const color = selected ? selected.color : item.c;
            const opacity = hover && !active ? (highlighted ? 0.55 : 0.3) : highlighted ? 1 : 0.3;
            const body = (
              <>
                <span className="work-line">
                  <span className="dot" style={{ background: highlighted ? color : "#404040", boxShadow: highlighted && selected ? `0 0 18px ${selected.color}80` : "none" }} />
                  <span className="work-name" style={{ color: active ? color : "var(--text)" }}>{item.name}</span>
                  <span className="work-title work-title-desktop">{parts.title}</span>
                  <span className="work-years">{parts.years}</span>
                  <span className="work-desc work-desc-desktop">{item.desc}</span>
                  <span className="work-case" style={{ color: active ? color : "var(--muted)" }}>{caseId ? site.ui.caseStudy : ""}</span>
                </span>
                <span className="work-mobile">
                  <span className="work-title">{parts.title}{caseId ? <span style={{ color }}>{site.ui.caseStudyHint}</span> : null}</span>
                  <span className="work-desc">{item.desc}</span>
                </span>
              </>
            );
            const style = {
              opacity,
              background: active ? `${color}24` : "transparent",
              boxShadow: active ? `inset 5px 0 0 ${color}` : "none",
              cursor: caseId ? "pointer" : "default",
            } as const;
            if (caseId) {
              return (
                <Link key={item.name} className="work-row" href={`/work/${caseId}/`} style={style} onMouseEnter={() => setHover(item.name)}>
                  {body}
                </Link>
              );
            }
            return (
              <div key={item.name} className="work-row" style={style} onMouseEnter={() => setHover(item.name)}>
                {body}
              </div>
            );
          })}
        </div>
      </section>

      <section className="section-tight" id="about">
        <p className="section-label" style={{ margin: "0 0 24px" }}>{site.copy.about.label}</p>
        <div className="about-grid">
          <div>
            <p className="about-lead">{site.copy.about.lead}</p>
            {site.copy.about.body.map((paragraph) => (
              <p className="about-body" key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="keys">
            {site.aboutKeys.map((key) => (
              <div className="key" key={key.label} style={{ boxShadow: `0 6px 0 var(--keyshadow), 0 14px 34px ${key.glow}` }}>
                <strong>{key.label}</strong>
                <span>{key.line}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cases-block" style={{ padding: mobile ? undefined : "0 120px 112px" }}>
        <div className="block-head">
          <h2>{site.copy.casesHeading}</h2>
          {!mobile && <span className="section-label">{site.ui.casesLabel}</span>}
        </div>
        {site.caseSummaries.map((item) => {
          const id = item.where.startsWith("Freshpaint") ? "freshpaint" : item.where.startsWith("OneSignal") ? "onesignal" : "accreditron";
          return (
            <Link className="case-row" href={`/work/${id}/`} key={item.title}>
              <span style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: mobile ? 10 : 12, color: item.color }}>{item.where}</span>
                <span className="case-title" style={{ fontWeight: 700, fontSize: 30, lineHeight: 1.1, letterSpacing: "-.025em" }}>{item.title}</span>
                {!mobile && <span style={{ fontSize: 14, color: item.color }}>{site.ui.readCase}</span>}
              </span>
              {!mobile && (
                <>
                  <span><span className="section-label" style={{ display: "block", fontSize: 11, marginBottom: 8 }}>{site.ui.context}</span><span style={{ fontSize: 15, lineHeight: 1.5, color: "var(--text2)" }}>{item.context}</span></span>
                  <span><span className="section-label" style={{ display: "block", fontSize: 11, marginBottom: 8 }}>{site.ui.did}</span><span style={{ fontSize: 15, lineHeight: 1.5, color: "var(--text2)" }}>{item.did}</span></span>
                  <span><span className="section-label" style={{ display: "block", fontSize: 11, marginBottom: 8 }}>{site.ui.result}</span><span style={{ fontSize: 17, lineHeight: 1.45, fontWeight: 600 }}>{item.result}</span></span>
                </>
              )}
              {mobile && (
                <span className="case-mobile" style={{ display: "block" }}>
                  <span style={{ display: "block", marginTop: 8, fontSize: 14, lineHeight: 1.45, color: "var(--text2)" }}>{item.did}</span>
                  <span style={{ display: "block", marginTop: 8, fontSize: 15, fontWeight: 600 }}>{item.result}</span>
                  <span style={{ display: "block", marginTop: 8, fontSize: 13, color: item.color }}>{site.ui.readCase}</span>
                </span>
              )}
            </Link>
          );
        })}
      </section>

      <section className="lab-block" id="lab" style={{ padding: mobile ? undefined : "0 120px 112px" }}>
        <div className="block-head" style={{ marginBottom: mobile ? 4 : 28 }}>
          <h2>{site.copy.labHeading}</h2>
          {!mobile && <span className="section-label">{site.ui.labLabel}</span>}
        </div>
        {mobile && <p className="section-label" style={{ margin: "0 0 16px", fontSize: 11 }}>{site.ui.labLabel}</p>}
        {site.lab.map((item) => {
          const external = item.href !== "#";
          return (
            <a
              className="lab-row"
              key={item.name}
              href={item.href}
              {...(external ? { target: "_blank", rel: "noopener" } : {})}
            >
              {mobile ? (
                <>
                  <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <span className="lab-name" style={{ fontWeight: 700, fontSize: 18, letterSpacing: "-.02em" }}>{item.name}</span>
                    <span className="tag" style={{ color: item.color, fontSize: 9 }}>{item.kind}</span>
                  </span>
                  <span style={{ display: "block", marginTop: 4, fontSize: 13, lineHeight: 1.4, color: "var(--text2)" }}>{item.line}</span>
                </>
              ) : (
                <>
                  <span className="tag" style={{ color: item.color }}>{item.kind}</span>
                  <span className="lab-name" style={{ fontWeight: 700, fontSize: 28, letterSpacing: "-.025em", lineHeight: 1.1 }}>{item.name}</span>
                  <span className="lab-line" style={{ fontSize: 16, lineHeight: 1.45, color: "var(--text2)" }}>{item.line}</span>
                  <span className="lab-link" style={{ justifySelf: "end", fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--muted)" }}>{item.link}</span>
                </>
              )}
            </a>
          );
        })}
      </section>

      <section className="contact" id="contact">
        <h2>{site.copy.contact.heading}</h2>
        <p className="status"><i />{site.copy.contact.status}</p>
        <div className="contact-keys">
          <a className="keycap" href={site.copy.contact.links.email} style={{ boxShadow: "0 6px 0 var(--keyshadow), 0 14px 30px #C6FF3D80" }}>{mobile ? site.ui.emailShort : site.ui.emailLabel}</a>
          <a className="keycap" href={site.copy.contact.links.linkedin} target="_blank" rel="noopener" style={{ boxShadow: "0 6px 0 var(--keyshadow), 0 14px 30px #FF5C3980" }}>{mobile ? site.ui.linkedinShort : site.ui.linkedinLabel}</a>
          <a className="keycap" href={site.copy.contact.links.github} target="_blank" rel="noopener" style={{ boxShadow: "0 6px 0 var(--keyshadow), 0 14px 30px #3D7BFF80" }}>{mobile ? site.ui.githubShort : site.ui.githubLabel}</a>
          {!mobile && <a className="email-inline" href={site.copy.contact.links.email}>{site.ui.emailDisplay}</a>}
        </div>
        {mobile && <p className="email-inline">{site.ui.emailDisplay}</p>}
        <p className="footer">{site.copy.contact.footer}</p>
      </section>
    </div>
  );
}
