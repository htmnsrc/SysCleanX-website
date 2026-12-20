"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Shows every `[data-reveal]` element the first time it comes into view (styles in
 * globals.css). Uses IntersectionObserver directly without synchronous geometry reads so
 * below-the-fold `content-visibility: auto` sections stay skipped until approached.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const els = Array.from(document.querySelectorAll("[data-reveal]:not([data-shown])"));
    if (els.length === 0) return;
    const show = (el: Element) => el.setAttribute("data-shown", "");
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach(show);
      return;
    }

    const watch = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          show(e.target);
          watch.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );

    for (const el of els) watch.observe(el);
    return () => watch.disconnect();
  }, [pathname]);

  return null;
}
