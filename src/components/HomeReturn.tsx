"use client";

import { useEffect } from "react";

export function HomeReturn() {
  useEffect(() => {
    const onPop = () => {
      if (window.location.pathname !== "/") return;
      sessionStorage.setItem("ashlyn-return-home", "1");
      const y = Number(sessionStorage.getItem("ashlyn-home-scroll") || "0");
      if (!Number.isFinite(y)) return;
      const apply = () => window.scrollTo(0, y);
      apply();
      requestAnimationFrame(apply);
      window.setTimeout(apply, 80);
      window.setTimeout(() => {
        apply();
        sessionStorage.removeItem("ashlyn-return-home");
      }, 320);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  return null;
}
