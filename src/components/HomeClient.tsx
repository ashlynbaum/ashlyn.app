"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { preload } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Avatar } from "@/components/Avatar";
import { AboutStory } from "@/components/AboutStory";
import { FitSection } from "@/components/FitSection";
import { HomeCases } from "@/components/HomeCases";
import { LabBento } from "@/components/LabBento";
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
import { desktopMotion, mobileMotion, smoothstep, tabletMotion } from "@/lib/motion";
import { forParam, site, splitRole, type FitRoleId } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger);

const deskTop = "/assets/desk-top.jpg";
const deskFront = "/assets/desk-front.jpg";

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
  laptopActive: boolean;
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
  preload(deskTop, { as: "image" });
  preload(deskFront, { as: "image" });

  const mobile = useMedia("(max-width: 767px)");
  const reduce = useMedia("(prefers-reduced-motion: reduce)");
  const [view, setView] = useState({ w: 1440, h: 900 });
  const [viewportReady, setViewportReady] = useState(false);
  const urlRole = useSyncExternalStore(subscribeSearch, readSearchRole, () => null);
  const [picked, setPicked] = useState<FitRoleId | null | undefined>(undefined);
  const [highlightRole, setHighlightRole] = useState<FitRoleId | null>(null);
  const role = picked === undefined ? urlRole : picked;
  const fitRole = role ?? (site.fitQuestion.default as FitRoleId);
  const [fading, setFading] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const emailTimer = useRef<number | null>(null);
  const [menu, setMenu] = useState(false);
  const menuOpen = menu && mobile;
  const [contactInView, setContactInView] = useState(false);
  const [stageFlags, setStageFlags] = useState<StageFlags>({
    heroActive: true,
    workActive: false,
    laptopActive: true,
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
  const scrollInviteRef = useRef<HTMLDivElement>(null);
  const progressWrapRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const pipRef = useRef<HTMLAnchorElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const menuSheetRef = useRef<HTMLElement>(null);
  const menuCloseRef = useRef<HTMLButtonElement>(null);
  const fadeTimer = useRef<number | null>(null);

  const kind = stageKind(view.w, view.h);
  const baseSpan = spanFor(kind);
  const narrow = kind !== "desktop";
  const phone = kind === "phone";
  const sheet = kind !== "desktop";
  const [sheetTravel, setSheetTravel] = useState(0);
  const sheetTravelRef = useRef(0);
  sheetTravelRef.current = sheet ? sheetTravel : 0;
  const baseSpanRef = useRef(baseSpan);
  baseSpanRef.current = baseSpan;
  // Phone and tablet fit sheets are taller than the stage. Extra scroll reveals
  // the Daily proof before the stage releases onto Career journey.
  const scrollSpan = baseSpan + (sheet ? sheetTravel : 0);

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
      const holdKeyboard = view === "phone";
      if (video && !reduce && !holdKeyboard && video.readyState >= 1) {
        const time = frameTime(frame);
        if (Math.abs(video.currentTime - time) > 0.002) seekVideo(video, time, seeking, wantTime);
      }
      // Map overlays to the scroll frame immediately so they stay locked to the glass.
      // Waiting for the video seeked event left the fit section and call drifting off-screen.
      // Phone keeps the opening keyboard still: no tilt seek and no camera push.
      const layout = holdKeyboard
        ? cameraLayout(width, height, 0, 0, reduce)
        : cameraLayout(width, height, progress, frame, reduce);
      if (camRef.current) camRef.current.style.transform = layout.transform;
      if (monitorRef.current) monitorRef.current.style.transform = layout.mon;
      if (laptopRef.current) {
        laptopRef.current.style.transform = layout.lap;
        laptopRef.current.style.visibility = layout.showLaptop ? "visible" : "hidden";
      }
      const bright = `brightness(${videoBrightness(holdKeyboard ? 0 : progress, reduce).toFixed(3)})`;
      if (video) video.style.filter = bright;
      if (stillRef.current) {
        stillRef.current.style.filter = bright;
        stillRef.current.style.opacity = holdKeyboard ? "0" : String(stillOpacity(progress, reduce));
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
      if (scrollInviteRef.current) {
        const cueFade = 1 - smoothstep(progress, 0.02, 0.14, reduce);
        scrollInviteRef.current.style.opacity = String(cueFade);
        scrollInviteRef.current.style.transform = `translate3d(-50%, ${reduce ? 0 : (1 - cueFade) * 14}px, 0)`;
      }
      if (progressWrapRef.current) {
        progressWrapRef.current.style.opacity = String(1 - m.pipOpacity);
      }
      if (progressFillRef.current) {
        progressFillRef.current.style.width = `${(progress * 100).toFixed(1)}%`;
      }
      if (pipRef.current) {
        pipRef.current.style.opacity = String(m.pipOpacity);
      }

      const heroActive = m.heroOpacity > 0.5;
      const workActive = m.workInteractive;
      const laptopActive = m.laptopInteractive;
      const screenActive = m.screenOpacity > 0.5;
      const pipActive = m.pipOpacity > 0.5;
      const showLaptop = layout.showLaptop;
      const avatarPaused = !showLaptop || reduce || progress >= 1;

      setStageFlags((prev) => {
        const avatarShouldLoad = prev.avatarShouldLoad || (showLaptop && !reduce && progress > 0.04);
        if (
          prev.heroActive === heroActive &&
          prev.workActive === workActive &&
          prev.laptopActive === laptopActive &&
          prev.screenActive === screenActive &&
          prev.pipActive === pipActive &&
          prev.avatarShouldLoad === avatarShouldLoad &&
          prev.avatarPaused === avatarPaused
        ) {
          return prev;
        }
        return { heroActive, workActive, laptopActive, screenActive, pipActive, avatarShouldLoad, avatarPaused };
      });
    },
    [reduce],
  );

  useEffect(() => {
    const onResize = () => {
      setView({ w: window.innerWidth, h: window.innerHeight });
      setViewportReady(true);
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
  }, [applyMotion, reduce, viewportReady, phone]);

  useLayoutEffect(() => {
    applyMotion(progressRef.current);
  }, [applyMotion, mobile, reduce, view]);

  const measureSheet = useCallback(() => {
    const el = fitScreenRef.current;
    if (!el || stageKind(window.innerWidth, window.innerHeight) === "desktop") {
      setSheetTravel((prev) => (prev === 0 ? prev : 0));
      return;
    }
    const overflow = Math.max(0, Math.round(el.scrollHeight - el.clientHeight));
    setSheetTravel((prev) => (prev === overflow ? prev : overflow));
  }, []);

  useLayoutEffect(() => {
    measureSheet();
  }, [measureSheet, fitRole, view, viewportReady, sheet]);

  useEffect(() => {
    const el = fitScreenRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => measureSheet());
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [measureSheet, sheet]);

  useEffect(() => {
    applyMotion(progressRef.current);
    const trigger = ScrollTrigger.create({
      trigger: stageRef.current,
      start: "top top",
      end: () => `+=${baseSpanRef.current + sheetTravelRef.current}`,
      scrub: true,
      onUpdate: (self) => {
        const base = baseSpanRef.current;
        const travel = sheetTravelRef.current;
        const total = base + travel;
        const scrolled = self.progress * total;
        const camera = base <= 0 ? 1 : Math.min(1, scrolled / base);
        applyMotion(camera);
        const sheetEl = fitScreenRef.current;
        if (sheetEl && travel > 0) {
          const t = scrolled <= base ? 0 : Math.min(1, (scrolled - base) / travel);
          sheetEl.scrollTop = t * travel;
        } else if (sheetEl && scrolled <= base) {
          sheetEl.scrollTop = 0;
        }
      },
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
    };
  }, []);

  useEffect(() => {
    let frame = 0;
    const save = () => {
      if (window.location.pathname !== "/") return;
      if (sessionStorage.getItem("ashlyn-return-home") === "1" && window.scrollY < 2) return;
      sessionStorage.setItem("ashlyn-home-scroll", String(Math.round(window.scrollY)));
    };
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        save();
      });
    };
    const onLeave = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest("a");
      const href = anchor?.getAttribute("href") || "";
      if (!href.startsWith("/") || href.startsWith("//") || href === "/" || href.startsWith("/#") || href.startsWith("/?")) return;
      save();
      sessionStorage.setItem("ashlyn-left-home", "1");
    };
    if (sessionStorage.getItem("ashlyn-left-home") !== "1") save();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", save);
    document.addEventListener("click", onLeave, true);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", save);
      document.removeEventListener("click", onLeave, true);
      if (frame) cancelAnimationFrame(frame);
      sessionStorage.setItem("ashlyn-left-home", "1");
    };
  }, []);

  useLayoutEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (hash) {
      const section = document.getElementById(hash);
      if (section) {
        sessionStorage.removeItem("ashlyn-return-home");
        sessionStorage.removeItem("ashlyn-left-home");
        const apply = () => window.scrollTo(0, section.offsetTop);
        apply();
        const frame = requestAnimationFrame(apply);
        const soon = window.setTimeout(apply, 80);
        const done = window.setTimeout(apply, 320);
        return () => {
          cancelAnimationFrame(frame);
          window.clearTimeout(soon);
          window.clearTimeout(done);
        };
      }
    }
    if (sessionStorage.getItem("ashlyn-left-home") !== "1" && sessionStorage.getItem("ashlyn-return-home") !== "1") return;
    sessionStorage.setItem("ashlyn-return-home", "1");
    const y = Number(sessionStorage.getItem("ashlyn-home-scroll") || "0");
    if (!Number.isFinite(y)) {
      sessionStorage.removeItem("ashlyn-return-home");
      return;
    }
    const apply = () => window.scrollTo(0, y);
    apply();
    const frame = requestAnimationFrame(apply);
    const soon = window.setTimeout(apply, 80);
    const done = window.setTimeout(() => {
      apply();
      sessionStorage.removeItem("ashlyn-return-home");
      sessionStorage.removeItem("ashlyn-left-home");
    }, 320);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(soon);
      window.clearTimeout(done);
    };
  }, [scrollSpan, view.h, view.w]);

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
    const chosen = next ?? fitRole;
    if (chosen === fitRole && picked !== undefined) return;
    const apply = () => {
      setPicked(chosen);
      setFading(false);
      const url = new URL(window.location.href);
      const key = Object.entries(forParam).find(([param, id]) => id === chosen && param !== "health")?.[0];
      if (key) url.searchParams.set("for", key);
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

  // The booking bubble stays fixed once it appears. Hide it over the contact
  // section (which has its own email CTA) and while the mobile menu is open.
  const pipVisible = stageFlags.pipActive && !contactInView && !menuOpen;

  const selected = highlightRole ? site.fitRoles[highlightRole] : null;
  const viewRoles = () => {
    setHighlightRole(fitRole);
    scrollToSection("career");
  };
  const callout = site.heroCallouts.Now;
  const headline = site.copy.hero.headline.original;
  const accent = site.copy.hero.headline.accentWord.original;
  const [before, after] = headline.split(accent);

  const stageHeight = `calc(100vh + ${scrollSpan}px)`;
  const navItems = site.copy.nav;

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
              src={deskTop}
              alt=""
              width={1920}
              height={1080}
              decoding="async"
              aria-hidden="true"
            />
            {viewportReady && !reduce && !phone && (
              <video
                ref={videoRef}
                className="desk-video"
                muted
                playsInline
                preload="auto"
                poster={deskTop}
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
              src={deskFront}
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
                <div className="call-controls" inert={!stageFlags.laptopActive}>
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
                  <a className="book" href={site.ui.bookCallHref} target="_blank" rel="noopener noreferrer">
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
                    role={fitRole}
                    fading={fading}
                    onPick={pickRole}
                    onViewRoles={viewRoles}
                  />
                </div>
              </div>
            </div>
          </div>

            {sheet && (
              <div
                ref={fitScreenRef}
                className={phone ? "fit-screen" : "fit-screen fit-screen-wide"}
                inert={!stageFlags.screenActive}
                style={{
                  opacity: 0,
                  pointerEvents: stageFlags.screenActive ? "auto" : "none",
                }}
              >
                <FitSection compact={phone} role={fitRole} fading={fading} onPick={pickRole} onViewRoles={viewRoles} />
              </div>
            )}

            <div ref={heroRef} className="hero" inert={!stageFlags.heroActive}>
              <p className="eyebrow">{site.copy.hero.eyebrow}</p>
              <h1>
                {before}
                <span>{accent}</span>
                {after}
              </h1>
              <div className="pill" style={{ pointerEvents: stageFlags.heroActive ? "auto" : "none" }}>
                <span className="pill-dot" aria-hidden="true" />
                <span>{callout.text}</span>
                {"cta" in callout && typeof callout.cta === "string" ? (
                  <a href="#work" className="pill-cta" onClick={(e) => onNavAnchor(e, "work")}>
                    {callout.cta}
                  </a>
                ) : null}
              </div>
            </div>

            <div ref={scrollInviteRef} className="scroll-invite" aria-hidden="true">
              <span className="scroll-invite-inner">
                <span className="scroll-invite-label">{site.copy.hero.scrollInvite}</span>
                <svg
                  className="scroll-invite-arrow"
                  width="24"
                  height="56"
                  viewBox="0 0 24 56"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3v49M6 45.5l6 6.5 6-6.5" />
                </svg>
              </span>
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
                  {navItems.map((item) => (
                    <a key={item.id} className="nav-btn" href={`#${item.id}`} onClick={(e) => onNavAnchor(e, item.id)}>
                      {item.label}
                    </a>
                  ))}
                </nav>
              )}
            </header>

            <div ref={progressWrapRef} className="progress" aria-hidden="true">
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
                {navItems.map((item) => (
                  <a key={item.id} className="menu-link" href={`#${item.id}`} onClick={(e) => onNavAnchor(e, item.id)}>
                    {item.label}
                  </a>
                ))}
              </nav>
            )}
        </div>
      </div>

      <a
        ref={pipRef}
        className="pip"
        href={site.ui.bookCallHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={site.ui.pipMobile}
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
        <section className="cases-block" id="work" aria-labelledby="cases-heading">
          <div className="block-head">
            <h2 id="cases-heading">{site.copy.casesHeading}</h2>
            <span className="section-label desktop-only">{site.ui.casesLabel}</span>
          </div>
          <HomeCases />
        </section>

        <section className="section" id="career" aria-labelledby="work-heading">
          <div className="work-head">
            <h2 id="work-heading" className="section-label section-label-heading">
              {site.copy.workHeading}
            </h2>
            {selected && (
              <span className="work-note" style={{ color: selected.color }}>
                <span className="work-note-desktop">
                  {site.ui.highlightedFor} {selected.label}
                  <button type="button" onClick={() => setHighlightRole(null)}>
                    {site.ui.showAll}
                  </button>
                </span>
                <button
                  type="button"
                  className="work-note-mobile"
                  onClick={() => setHighlightRole(null)}
                  style={{ color: selected.color }}
                >
                  {site.ui.highlightedFor} {selected.label} · {site.ui.showAll}
                </button>
              </span>
            )}
          </div>
          <div className="work-rows">
            {site.work.map((item) => {
              const highlighted = !selected || selected.hi.includes(item.name);
              const caseId = site.caseFor[item.name as keyof typeof site.caseFor];
              const siteHref = "href" in item && typeof item.href === "string" ? item.href : undefined;
              const siteLabel = "siteLabel" in item && typeof item.siteLabel === "string" ? item.siteLabel : undefined;
              const parts = splitRole(item.role);
              const color = selected ? selected.color : item.c;
              const filtered = Boolean(selected && highlighted);
              const body = (
                <>
                  <span className="work-line">
                    <span
                      className="dot"
                      aria-hidden="true"
                      style={{
                        background: highlighted ? color : "#404040",
                        boxShadow: filtered ? `0 0 18px ${color}80` : "none",
                      }}
                    />
                    <span className="work-name">{item.name}</span>
                    <span className="work-title work-title-desktop">{parts.title}</span>
                    <span className="work-years">{parts.years}</span>
                    <span className="work-desc work-desc-desktop">{item.desc}</span>
                    <span className="work-case" style={{ color, ["--case" as string]: color }}>
                      {siteLabel ? (
                        <>
                          <span className="case-sweep">{siteLabel}</span>
                          <span className="case-arrow case-arrow-out" aria-hidden="true">↗</span>
                        </>
                      ) : caseId ? (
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
                      {parts.years ? ` · ${parts.years}` : ""}
                    </span>
                    <span className="work-desc">{item.desc}</span>
                  </span>
                </>
              );
              const rowStyle = {
                ["--row" as string]: color,
              } as CSSProperties;
              const rowClass = [
                "work-row",
                caseId || siteHref ? "work-row-link" : "work-row-static",
                filtered ? "is-on" : "",
                selected && !highlighted ? "is-faded" : "",
              ]
                .filter(Boolean)
                .join(" ");
              if (siteHref) {
                return (
                  <a
                    key={item.name}
                    className={rowClass}
                    href={siteHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={rowStyle}
                  >
                    {body}
                  </a>
                );
              }
              if (caseId) {
                return (
                  <Link key={item.name} className={rowClass} href={`/work/${caseId}/`} style={rowStyle}>
                    {body}
                  </Link>
                );
              }
              return (
                <div key={item.name} className={rowClass} tabIndex={0} style={rowStyle}>
                  {body}
                </div>
              );
            })}
          </div>
        </section>

        <section className="section-tight" id="about" aria-labelledby="about-heading">
          <AboutStory />
        </section>

        <section className="lab-block" id="lab" aria-labelledby="lab-heading">
          <div className="block-head lab-head">
            <h2 id="lab-heading">{site.copy.labHeading}</h2>
            <span className="section-label desktop-only">{site.ui.labLabel}</span>
          </div>
          <p className="section-label lab-sub-mobile">{site.ui.labLabel}</p>
          <LabBento />
        </section>

        <section className="contact" id="contact" aria-labelledby="contact-heading">
          <h2 id="contact-heading">{site.copy.contact.heading}</h2>
          <p className="status">
            {site.copy.contact.status}
          </p>
          <p className="status">
            {site.copy.contact.statusFollow}
          </p>
          <div className="contact-keys">
            <a
              className="keycap"
              href={site.ui.bookCallHref}
              target="_blank"
              rel="noopener noreferrer"
              style={{ "--glow": "#2EE6C580" } as React.CSSProperties}
            >
              <KeyLabel label={site.ui.bookCallLabel} />
              <span className="mobile-only">{site.ui.bookCall}</span>
            </a>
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
