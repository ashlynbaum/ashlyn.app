"use client";

import Link from "next/link";
import type { ReactNode } from "react";

const RETURN_KEY = "ashlyn-return-home";

export function BackLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      className={className}
      href={href}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        if (sessionStorage.getItem("ashlyn-left-home") !== "1" || window.history.length < 2) return;
        event.preventDefault();
        sessionStorage.setItem(RETURN_KEY, "1");
        window.history.back();
        window.setTimeout(() => {
          if (window.location.pathname !== "/") return;
          const y = Number(sessionStorage.getItem("ashlyn-home-scroll") || "0");
          if (Number.isFinite(y)) window.scrollTo(0, y);
        }, 50);
      }}
    >
      {children}
    </Link>
  );
}
