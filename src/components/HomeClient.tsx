"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Avatar } from "@/components/Avatar";
import { FitSection } from "@/components/FitSection";
import {
  LAPTOP_H,
  LAPTOP_W,
  MONITOR_H,
  MONITOR_W,
  cameraLayout,
  frameOf,
  frameTime,
  roomDim,
  scrollSpan as spanFor,
  stageKind,
  stillOpacity,
  videoBrightness,
} from "@/lib/deskTrack";
import { desktopMotion, mobileMotion, tabletMotion } from "@/lib/motion";
import { forParam, site, splitRole, type FitRoleId } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger);

const DESKTOP_SKIP = 2450;
const MOBILE_SKIP = 1556;

function subscribeSearch(onStoreChange: () => void) {
  window.addEventListener("popstate", onStoreChange);
  return () => window.removeEventListener("popstate", onStoreChange);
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

type StageFlags = {
  heroActive: boolean;
  workActive: boolean;
  screenActive: boolean;
  pipActive: boolean;
  avatarShouldLoad: boolean;
  avatarPaused: boolean;
};

function seekVideo(video: HTMLVideoElement, time: number, seeking: { current: boolean }, want: { current: number }) {
  want.current = time;
  if (seeking.current) return;
  seeking.current = true;
  try {
    video.currentTime = time;
  } catch {
    seeking.current = false;
  }
}
// Splits the trailing glyph (↵ ↗) off a key label so it can animate on hover.
function KeyLabel({ label }: { label: string }) {
  const i = label.lastIndexOf(" ");
  return (
    <span className="desktop-only">
      {label.slice(0, i)}{" "}
      <span className="key-glyph" aria-hidden="true">
        <span>{label.slice(i + 1)}</span>
        <span>{label.slice(i + 1)}</span>
      </span>
    </span>
  );
}

export function HomeClient() {
  const mobile = useMedia("(max-width: 767px)");
  const reduce = useMedia("(prefers-reduced-motion: reduce)");
  const [view, setView] = useState({ w: 1440, h: 900 });
  const urlRole = useSyncExternalStore(subscribeSearch, readSearchRole, () => null);
  const [picked, setPicked] = useState<FitRoleId | null | undefined>(undefined);
  const role = picked === undefined ? urlRole : picked;
  const [fading, setFading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const emailTimer = useRef<number | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const menuOpen = menu && mobile;
  const [contactInView, setContactInView] = useState(false);
  const [stageFlags, setStageFlags] = useState<StageFlags>({
    heroActive: true,
    workActive: false,
    screenActive: false,
    pipActive: false,
    avatarShouldLoad: false,
    avatarPaused: true,
  });

  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const stillRef = useRef<HTMLImageElement>(null);
  const monitorRef = useRef<HTMLDivElement>(null);
  const laptopRef = useRef<HTMLDivElement>(null);
  const camRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const seeking = useRef(false);
  const wantTime = useRef(frameTime(0));
  const progressRef = useRef(0);
  const workWrapRef = useRef<HTMLDivElement>(null);
  const fitScreenRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const progressWrapRef = useRef<HTMLDivElement>(null);
  const progressLabelRef = useRef<HTMLSpanElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const pipRef = useRef<HTMLAnchorElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const menuSheetRef = useRef<HTMLElement>(null);
  const menuCloseRef = useRef<HTMLButtonElement>(null);
  const fadeTimer = useRef<number | null>(null);
  const copyTimer = useRef<number | null>(null);

  const kind = stageKind(view.w, view.h);
  const scrollSpan = spanFor(kind);
  const narrow = kind !== "desktop";
  const phone = kind === "phone";

  const applyMotion = useCallback(
    (progress: number) => {
      progressRef.current = progress;
      const width = window.innerWidth;
      const height = window.innerHeight;
      const view = stageKind(width, height);
      const compactStage = view !== "desktop";
      const m = view === "desktop"
        ? desktopMotion(progress, reduce, site.ui.steps)
        : view === "tablet"
          ? tabletMotion(progress, reduce, site.ui.steps)
          : mobileMotion(progress, reduce, site.ui.steps);

      const video = videoRef.current;
      const frame = frameOf(progress, reduce);
      if (video && !reduce && video.readyState >= 1) {
        const time = frameTime(frame);
        if (Math.abs(video.currentTime - time) > 0.002) seekVideo(video, time, seeking, wantTime);
      }
      // Map overlays to the scroll frame immediately so they stay locked to the glass.
      // Waiting for the video seeked event left the fit section and call drifting off-screen.
      const layout = cameraLayout(width, height, progress, frame, reduce);
      if (camRef.current) camRef.current.style.transform = layout.transform;
      if (monitorRef.current) monitorRef.current.style.transform = layout.mon;
      if (laptopRef.current) {
        laptopRef.current.style.transform = layout.lap;
        laptopRef.current.style.visibility = layout.showLaptop ? "visible" : "hidden";
      }
      const bright = `brightness(${videoBrightness(progress, reduce).toFixed(3)})`;
      if (video) video.style.filter = bright;
      if (stillRef.current) {
        stillRef.current.style.filter = bright;
        stillRef.current.style.opacity = String(stillOpacity(progress, reduce));
      }
      if (dimRef.current) dimRef.current.style.opacity = String(roomDim(progress, reduce, view));
      if (workWrapRef.current) {
        workWrapRef.current.style.opacity = String(m.workOpacity);
      }
      if (fitScreenRef.current) {
        fitScreenRef.current.style.opacity = String(m.screenOpacity);
      }
      if (heroRef.current) {
        heroRef.current.style.opacity = String(m.heroOpacity);
        heroRef.current.style.transform = `translateY(${m.heroShift}px)`;
      }
      if (progressWrapRef.current) {
        progressWrapRef.current.style.opacity = String(1 - m.pipOpacity);
      }
      if (progressLabelRef.current && progressLabelRef.current.textContent !== m.stepLabel) {
        progressLabelRef.current.textContent = m.stepLabel;
      }
      if (progressFillRef.current) {
        progressFillRef.current.style.width = `${(progress * 100).toFixed(1)}%`;
      }
      if (pipRef.current) {
        pipRef.current.style.opacity = String(m.pipOpacity);
      }

      const heroActive = m.heroOpacity > 0.5;
      const workActive = m.workInteractive;
      const screenActive = m.screenOpacity > 0.5;
      const pipActive = m.pipOpacity > 0.5;
      const showLaptop = layout.showLaptop;
      const avatarPaused = !showLaptop || reduce || progress >= 1;

      setStageFlags((prev) => {
        const avatarShouldLoad = prev.avatarShouldLoad || (showLaptop && !reduce && progress > 0.04);
        if (
          prev.heroActive === heroActive &&
          prev.workActive === workActive &&
          prev.screenActive === screenActive &&
          prev.pipActive === pipActive &&
          prev.avatarShouldLoad === avatarShouldLoad &&
          prev.avatarPaused === avatarPaused
        ) {
          return prev;
        }
        return { heroActive, workActive, screenActive, pipActive, avatarShouldLoad, avatarPaused };
      });
    },
    [reduce],
  );

  useEffect(() => {
    const onResize = () => {
      setView({ w: window.innerWidth, h: window.innerHeight });
      applyMotion(progressRef.current);
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [applyMotion]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduce) return;
    const onSeeked = () => {
      if (Math.abs(video.currentTime - wantTime.current) > 0.002) {
        try {
          video.currentTime = wantTime.current;
        } catch {
          seeking.current = false;
        }
        return;
      }
      seeking.current = false;
      applyMotion(progressRef.current);
    };
    video.addEventListener("seeked", onSeeked);
    return () => video.removeEventListener("seeked", onSeeked);
  }, [applyMotion, reduce]);

  useLayoutEffect(() => {
    applyMotion(progressRef.current);
  }, [applyMotion, mobile, reduce, view]);

  useEffect(() => {
    applyMotion(progressRef.current);
    const trigger = ScrollTrigger.create({
      trigger: stageRef.current,
      start: "top top",
      end: () => `+=${scrollSpan}`,
      scrub: true,
      onUpdate: (self) => applyMotion(self.progress),
    });
    return () => trigger.kill();
  }, [scrollSpan, applyMotion]);

  useEffect(() => {
    if (phone || reduce || stageFlags.avatarShouldLoad) return;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (win.requestIdleCallback) {
      const id = win.requestIdleCallback(
        () => setStageFlags((prev) => (prev.avatarShouldLoad ? prev : { ...prev, avatarShouldLoad: true })),
        { timeout: 2200 },
      );
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(
      () => setStageFlags((prev) => (prev.avatarShouldLoad ? prev : { ...prev, avatarShouldLoad: true })),
      1600,
    );
    return () => window.clearTimeout(timer);
  }, [phone, reduce, stageFlags.avatarShouldLoad]);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuCloseRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenu(false);
        menuBtnRef.current?.focus();
        return;
      }
      if (event.key === "Tab" && menuSheetRef.current) {
        const focusable = menuSheetRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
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
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    const contact = document.getElementById("contact");
    if (!contact) return;
    const observer = new IntersectionObserver(
      (entries) => setContactInView(entries[0]?.isIntersecting ?? false),
      { threshold: 0, rootMargin: "0px 0px -45% 0px" },
    );
    observer.observe(contact);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (fadeTimer.current) window.clearTimeout(fadeTimer.current);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
  }, []);

  const scrollTo = (top: number) => {
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  };

  const closeMenu = (restoreFocus = false) => {
    setMenu(false);
    if (restoreFocus) {
      requestAnimationFrame(() => menuBtnRef.current?.focus());
    }
  };

  const scrollToSection = (id: string | null) => {
    setMenu(false);
    if (!id) {
      if (window.location.hash) {
        window.history.pushState(null, "", window.location.pathname + window.location.search);
      }
      scrollTo(0);
      return;
    }
    const section = document.getElementById(id);
    if (section) {
      window.history.pushState(null, "", `#${id}`);
      scrollTo(section.offsetTop);
    }
  };

  const onNavAnchor = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    scrollToSection(id);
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

  const copyEmail = async () => {
    const address = site.ui.emailDisplay;
    let ok = false;
    try {
      await navigator.clipboard.writeText(address);
      ok = true;
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const area = document.createElement("textarea");
        area.value = address;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        ok = document.execCommand("copy");
        document.body.removeChild(area);
      } catch {
        ok = false;
      }
    }
    if (!ok) return;
    setEmailCopied(true);
    if (emailTimer.current) window.clearTimeout(emailTimer.current);
    emailTimer.current = window.setTimeout(() => setEmailCopied(false), 1800);
  };

  const copyLink = async () => {
    if (!role) return;
    const url = site.fitRoles[role].url.startsWith("http")
      ? site.fitRoles[role].url
      : `https://${site.fitRoles[role].url}`;
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const area = document.createElement("textarea");
        area.value = url;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        ok = document.execCommand("copy");
        document.body.removeChild(area);
      } catch {
        ok = false;
      }
    }
    if (!ok) return;
    setCopied(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1600);
  };

  // The booking bubble stays fixed once it appears. Hide it over the contact
  // section (which has its own email CTA) and while the mobile menu is open.
  const pipVisible = stageFlags.pipActive && !contactInView && !menuOpen;

  const selected = role ? site.fitRoles[role] : null;
  const callout = site.heroCallouts.Now;
  const headline = site.copy.hero.headline.original;
  const accent = site.copy.hero.headline.accentWord.original;
  const [before, after] = headline.split(accent);

  const stageHeight = `calc(100vh + ${scrollSpan}px)`;
  const navItems = site.copy.nav.slice(0, 4);

  return (
    <div className="page">
      <a className="skip-to-main" href="#work">
        {site.ui.skipToMain}
      </a>

      <div className="stage-scroll" ref={stageRef} style={{ height: stageHeight }}>
        <div className={mobile || narrow ? "stage stage-narrow" : "stage"}>
          <div ref={camRef} className="cam-wrap">
            <img
              className="desk-video"
              src="/assets/desk-top.jpg"
              alt=""
              width={1920}
              height={1080}
              decoding="async"
              aria-hidden="true"
            />
            {!reduce && (
              <video
                ref={videoRef}
                className="desk-video"
                muted
                playsInline
                preload="auto"
                poster="/assets/desk-top.jpg"
                disablePictureInPicture
                aria-label={site.ui.deskFrontAlt}
                onLoadedMetadata={() => applyMotion(progressRef.current)}
              >
                <source src="/assets/tilt.webm" type="video/webm" />
                <source src="/assets/tilt.mp4" type="video/mp4" />
              </video>
            )}
            <img
              ref={stillRef}
              className="desk-video desk-still"
              src="/assets/desk-front.jpg"
              alt={site.ui.deskFrontAlt}
              width={3840}
              height={2160}
              decoding="async"
              style={{ opacity: 0 }}
            />

            <div
              ref={laptopRef}
              className="screen-overlay laptop-overlay"
              style={{
                width: LAPTOP_W,
                height: LAPTOP_H,
                visibility: phone || view.h >= view.w || view.w < 768 ? "hidden" : "visible",
              }}
            >
              <div className="call">
                <div className="call-bar">
                  <span>{site.ui.laptopChrome}</span>
                  <span>
                    <span className="live" />
                    {site.ui.laptopTimer}
                  </span>
                </div>
                <div className="call-tile">
                  {mobile ? (
                    <img
                      className={reduce ? "call-fallback" : "call-fallback avbob"}
                      src="/assets/avatar-fallback.png"
                      alt={site.ui.avatarAlt}
                      width={1200}
                      height={1200}
                      decoding="async"
                    />
                  ) : (
                    <Avatar
                      reduce={reduce}
                      shouldLoad={stageFlags.avatarShouldLoad}
                      paused={stageFlags.avatarPaused}
                    />
                  )}
                  <div className="you">{site.ui.you}</div>
                  <div className="name-tag">
                    {site.ui.brand}{" "}
                    <span>· {site.copy.laptopCall.nameTag.split(" · ").slice(1).join(" · ")}</span>
                  </div>
                </div>
                <div className="call-controls" inert={stageFlags.workActive}>
                  <span className="ctrl" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FAFAFA" strokeWidth="1.8" strokeLinecap="round">
                      <rect x="9" y="3" width="6" height="11" rx="3" />
                      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
                    </svg>
                  </span>
                  <span className="ctrl" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FAFAFA" strokeWidth="1.8" strokeLinejoin="round">
                      <rect x="3" y="6" width="13" height="12" rx="2" />
                      <path d="M16 10l5-3v10l-5-3z" />
                    </svg>
                  </span>
                  <a className="book" href={site.ui.bookCallHref}>
                    {site.ui.bookCall}
                  </a>
                </div>
              </div>
            </div>

            <div ref={dimRef} className="dim" style={{ opacity: 0 }} aria-hidden="true" />

            <div
              ref={monitorRef}
              className="screen-overlay monitor-overlay"
              style={{ width: MONITOR_W, height: MONITOR_H }}
            >
              <div className="fit-page">
                <div
                  ref={workWrapRef}
                  inert={!stageFlags.workActive}
                  style={{
                    opacity: phone ? 0 : 1,
                    pointerEvents: stageFlags.workActive ? "auto" : "none",
                    height: "100%",
                  }}
                >
                  <FitSection
                    compact={false}
                    role={role}
                    fading={fading}
                    copied={copied}
                    onPick={pickRole}
                    onCopy={copyLink}
                  />
                </div>
              </div>
            </div>
          </div>

            {phone && (
              <div
                ref={fitScreenRef}
                className="fit-screen"
                inert={!stageFlags.screenActive}
                style={{
                  opacity: 0,
                  pointerEvents: stageFlags.screenActive ? "auto" : "none",
                }}
              >
                <FitSection compact role={role} fading={fading} copied={copied} onPick={pickRole} onCopy={copyLink} />
              </div>
            )}

            <div ref={heroRef} className="hero" inert={!stageFlags.heroActive}>
              <p className="eyebrow">{site.copy.hero.eyebrow}</p>
              <h1>
                {before}
                <span>{accent}</span>
                {after}
              </h1>
              {site.copy.hero.proofLine ? <p className="hero-proof">{site.copy.hero.proofLine}</p> : null}
              <div className="pill" style={{ pointerEvents: stageFlags.heroActive ? "auto" : "none" }}>
                <span className="pill-dot" aria-hidden="true" />
                <span>{callout.text}</span>
                <a href="#work" className="pill-cta" onClick={(e) => onNavAnchor(e, "work")}>
                  {callout.cta}
                </a>
              </div>
              <div>
                <button
                  className="skip"
                  type="button"
                  style={{ pointerEvents: stageFlags.heroActive ? "auto" : "none" }}
                  onClick={() => scrollTo(narrow ? MOBILE_SKIP : DESKTOP_SKIP)}
                >
                  {site.copy.hero.skipLink}
                </button>
              </div>
            </div>

            <header className="site-header" inert={menuOpen}>
              <button className="brand" type="button" onClick={() => scrollToSection(null)}>
                {site.ui.brand}
              </button>
              {mobile ? (
                <button
                  ref={menuBtnRef}
                  className="menu-btn"
                  type="button"
                  aria-label={site.ui.openMenu}
                  aria-expanded={menuOpen}
                  aria-controls="mobile-menu-sheet"
                  onClick={() => setMenu(true)}
                >
                  {site.ui.menu}
                </button>
              ) : (
                <nav aria-label="Primary">
                  {navItems.map((label) => {
                    const id = label.toLowerCase();
                    return (
                      <a key={label} className="nav-btn" href={`#${id}`} onClick={(e) => onNavAnchor(e, id)}>
                        {label}
                      </a>
                    );
                  })}
                  <Link className="resume" href={site.ui.resumeHref}>
                    {site.ui.resume}
                  </Link>
                </nav>
              )}
            </header>

            <div ref={progressWrapRef} className="progress" aria-hidden="true">
              <div className="progress-row">
                <span ref={progressLabelRef}>{site.ui.steps[0]}</span>
              </div>
              <div className="progress-track">
                <div ref={progressFillRef} className="progress-fill" style={{ width: "0%" }} />
              </div>
            </div>

            {menuOpen && (
              <nav
                ref={menuSheetRef}
                id="mobile-menu-sheet"
                className="menu-sheet dcin"
                role="dialog"
                aria-modal="true"
                aria-label="Mobile navigation"
              >
                <button
                  ref={menuCloseRef}
                  className="menu-close"
                  type="button"
                  aria-label={site.ui.closeMenu}
                  onClick={() => closeMenu(true)}
                >
                  {site.ui.closeMenu}
                </button>
                {navItems.map((label) => {
                  const id = label.toLowerCase();
                  return (
                    <a key={label} className="menu-link" href={`#${id}`} onClick={(e) => onNavAnchor(e, id)}>
                      {label}
                    </a>
                  );
                })}
                <Link className="menu-resume" href={site.ui.resumeHref} onClick={() => setMenu(false)}>
                  {site.ui.resume}
                </Link>
              </nav>
            )}
        </div>
      </div>

      <a
        ref={pipRef}
        className="pip"
        href={site.ui.bookCallHref}
        inert={!pipVisible}
        style={{
          opacity: 0,
          visibility: pipVisible ? "visible" : "hidden",
          pointerEvents: pipVisible ? "auto" : "none",
        }}
      >
        <span className="pip-face">
          <img src="/assets/avatar-face.png" alt="" width={400} height={400} loading="lazy" decoding="async" aria-hidden="true" />
        </span>
        {mobile ? (
          <span className="pip-label-mobile">
            {site.ui.pipMobile} <span className="pip-arrow">→</span>
          </span>
        ) : (
          <span className="pip-label-desktop">
            <span className="pip-title">{site.copy.laptopCall.pip.title}</span>
            <span className="pip-link">{site.copy.laptopCall.pip.link}</span>
          </span>
        )}
      </a>

      <main id="main-content">
        <section className="section" id="work" aria-labelledby="work-heading">
          <div className="work-head">
            <h2 id="work-heading" className="section-label section-label-heading">
              {site.copy.workHeading}
            </h2>
            {selected && (
              <span className="work-note" style={{ color: selected.color }}>
                <span className="work-note-desktop">
                  {site.ui.highlightedFor} {selected.label}
                  <button type="button" onClick={() => pickRole(null)}>
                    {site.ui.showAll}
                  </button>
                </span>
                <button
                  type="button"
                  className="work-note-mobile"
                  onClick={() => pickRole(null)}
                  style={{ color: selected.color }}
                >
                  {site.ui.highlightedFor} {selected.label} · {site.ui.showAll}
                </button>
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
                    <span
                      className="dot"
                      aria-hidden="true"
                      style={{
                        background: highlighted ? color : "#404040",
                        boxShadow: highlighted && selected ? `0 0 18px ${selected.color}80` : "none",
                      }}
                    />
                    <span className="work-name" style={{ color: active ? color : "var(--text)" }}>
                      {item.name}
                    </span>
                    <span className="work-title work-title-desktop">{parts.title}</span>
                    <span className="work-years">{parts.years}</span>
                    <span className="work-desc work-desc-desktop">{item.desc}</span>
                    <span className="work-case" style={{ color, ["--case" as string]: color }}>
                      {caseId ? (
                        <>
                          <span className="case-sweep">{site.ui.caseStudy.replace(/\s*→\s*$/, "")}</span>
                          <span className="case-arrow" aria-hidden="true">→</span>
                        </>
                      ) : (
                        ""
                      )}
                    </span>
                  </span>
                  <span className="work-mobile">
                    <span className="work-title">
                      {parts.title}
                      {caseId ? <span style={{ color }}>{site.ui.caseStudyHint}</span> : null}
                    </span>
                    <span className="work-desc">{item.desc}</span>
                  </span>
                </>
              );
              const rowStyle = {
                opacity,
                background: active ? `${color}24` : "transparent",
                boxShadow: active ? `inset 5px 0 0 ${color}` : "none",
              } as const;
              const hoverProps = {
                onMouseEnter: () => setHover(item.name),
              };
              if (caseId) {
                return (
                  <Link
                    key={item.name}
                    className="work-row work-row-link"
                    href={`/work/${caseId}/`}
                    style={rowStyle}
                    {...hoverProps}
                    onFocus={() => setHover(item.name)}
                    onBlur={() => setHover((prev) => (prev === item.name ? null : prev))}
                  >
                    {body}
                  </Link>
                );
              }
              return (
                <div key={item.name} className="work-row work-row-static" style={rowStyle} {...hoverProps}>
                  {body}
                </div>
              );
            })}
          </div>
        </section>

        <section className="section-tight" id="about" aria-labelledby="about-heading">
          <h2 id="about-heading" className="section-label section-label-heading about-heading">
            {site.copy.about.label}
          </h2>
          <div className="about-grid">
            <div>
              <p className="about-lead">{site.copy.about.lead}</p>
              {site.copy.about.body.map((paragraph) => (
                <p className="about-body" key={paragraph}>
                  {paragraph}
                </p>
              ))}
            </div>
            <div className="keys">
              {site.aboutKeys.map((key) => (
                <div
                  className="key"
                  key={key.label}
                  style={{ "--glow": key.glow } as React.CSSProperties}
                >
                  <strong>{key.label}</strong>
                  <span>{key.line}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="cases-block" aria-labelledby="cases-heading">
          <div className="block-head">
            <h2 id="cases-heading">{site.copy.casesHeading}</h2>
            <span className="section-label desktop-only">{site.ui.casesLabel}</span>
          </div>
          {site.caseSummaries.map((item) => (
            <Link className="case-row" href={`/work/${item.id}/`} key={item.id}>
              <span className="case-primary">
                <span className="case-where" style={{ color: item.color }}>
                  {item.where}
                </span>
                <span className="case-title">{item.title}</span>
                <span className="case-read desktop-only" style={{ color: item.color, ["--case" as string]: item.color }}>
                  <span className="case-sweep">{site.ui.readCase.replace(/\s*→\s*$/, "")}</span>
                  <span className="case-arrow" aria-hidden="true">→</span>
                </span>
              </span>
              <span className="case-col">
                <span className="section-label case-col-label">{site.ui.context}</span>
                <span className="case-col-body">{item.context}</span>
              </span>
              <span className="case-col">
                <span className="section-label case-col-label">{site.ui.did}</span>
                <span className="case-col-body">{item.did}</span>
              </span>
              <span className="case-col">
                <span className="section-label case-col-label">{site.ui.result}</span>
                <span className="case-col-result">{item.result}</span>
              </span>
              <span className="case-mobile">
                <span className="case-mobile-did">{item.did}</span>
                <span className="case-mobile-result">{item.result}</span>
                <span className="case-mobile-read" style={{ color: item.color, ["--case" as string]: item.color }}>
                  <span className="case-sweep">{site.ui.readCase.replace(/\s*→\s*$/, "")}</span>
                  <span className="case-arrow" aria-hidden="true">→</span>
                </span>
              </span>
            </Link>
          ))}
        </section>

        <section className="lab-block" id="lab" aria-labelledby="lab-heading">
          <div className="block-head lab-head">
            <h2 id="lab-heading">{site.copy.labHeading}</h2>
            <span className="section-label desktop-only">{site.ui.labLabel}</span>
          </div>
          <p className="section-label lab-sub-mobile">{site.ui.labLabel}</p>
          {site.lab.map((item) => {
            const external = item.href !== "#" && !item.href.startsWith("/");
            const linked = item.href !== "#";
            const inner = (
              <>
                <span className="lab-desktop">
                  <span className="tag" style={{ color: item.color }}>
                    {item.kind}
                  </span>
                  <span className="lab-name">{item.name}</span>
                  <span className="lab-line">{item.line}</span>
                  <span className="lab-link">{external ? `${item.link} ↗` : item.link}</span>
                </span>
                <span className="lab-mobile">
                  <span className="lab-mobile-head">
                    <span className="lab-name">{item.name}</span>
                    <span className="tag" style={{ color: item.color }}>
                      {item.kind}
                    </span>
                  </span>
                  <span className="lab-mobile-line">{item.line}</span>
                </span>
              </>
            );
            if (linked) {
              return (
                <a
                  className="lab-row lab-row-link"
                  key={item.name}
                  href={item.href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {inner}
                </a>
              );
            }
            return (
              <div className="lab-row lab-row-static" key={item.name}>
                {inner}
              </div>
            );
          })}
        </section>

        <section className="contact" id="contact" aria-labelledby="contact-heading">
          <h2 id="contact-heading">{site.copy.contact.heading}</h2>
          <p className="status">
            {site.copy.contact.status}
          </p>
          <div className="contact-keys">
            <a
              className="keycap"
              href={site.copy.contact.links.email}
              style={{ "--glow": "#C6FF3D80" } as React.CSSProperties}
            >
              <KeyLabel label={site.ui.emailLabel} />
              <span className="mobile-only">{site.ui.emailShort}</span>
            </a>
            <a
              className="keycap"
              href={site.copy.contact.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              style={{ "--glow": "#FF5C3980" } as React.CSSProperties}
            >
              <KeyLabel label={site.ui.linkedinLabel} />
              <span className="mobile-only">{site.ui.linkedinShort}</span>
            </a>
            <a
              className="keycap"
              href={site.copy.contact.links.github}
              target="_blank"
              rel="noopener noreferrer"
              style={{ "--glow": "#3D7BFF80" } as React.CSSProperties}
            >
              <KeyLabel label={site.ui.githubLabel} />
              <span className="mobile-only">{site.ui.githubShort}</span>
            </a>
            <button
              className={emailCopied ? "email-inline desktop-only is-copied" : "email-inline desktop-only"}
              type="button"
              onClick={copyEmail}
            >
              <span className="email-text">{site.ui.emailDisplay}</span>
              <span className="email-icon" aria-hidden="true">{emailCopied ? "✓" : "⧉"}</span>
              <span className="email-tip">{emailCopied ? site.copy.contact.emailCopy.done : site.copy.contact.emailCopy.hover}</span>
            </button>
          </div>
          <button
            className={emailCopied ? "email-inline mobile-only is-copied" : "email-inline mobile-only"}
            type="button"
            onClick={copyEmail}
          >
            <span className="email-text">{site.ui.emailDisplay}</span>
            <span className="email-icon" aria-hidden="true">{emailCopied ? "✓" : "⧉"}</span>
            <span className="email-tip">{emailCopied ? site.copy.contact.emailCopy.done : site.copy.contact.emailCopy.hover}</span>
          </button>
          <span className="sr-only" aria-live="polite">
            {emailCopied ? site.copy.contact.emailCopy.live : ""}
          </span>
          <footer className="footer">{site.copy.contact.footer}</footer>
        </section>
      </main>
    </div>
  );
}
