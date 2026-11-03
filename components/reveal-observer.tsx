"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Shows every `[data-reveal]` element the first time it comes into view (styles in
 * globals.css). What is already on screen is shown at once, so nothing flickers, and
 * elements added later (another page, a list that grows) are picked up as they come.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const show = (el: Element) => el.setAttribute("data-shown", "");
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.querySelectorAll("[data-reveal]").forEach(show);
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
    // Each element is measured once; later passes only look at new ones.
    const seen = new WeakSet<Element>();
    const adopt = () => {
      for (const el of document.querySelectorAll("[data-reveal]:not([data-shown])")) {
        if (seen.has(el)) continue;
        seen.add(el);
        const box = el.getBoundingClientRect();
        if (box.top < window.innerHeight * 0.88 && box.bottom > 0) show(el);
        else watch.observe(el);
      }
    };
    adopt();

    // New elements are looked for a moment after the page changes, at most four times a
    // second. Its animated parts change it every frame, and looking each time kept a
    // phone's main thread busy while scrolling.
    let timer = 0;
    const added = new MutationObserver(() => {
      if (!timer) {
        timer = window.setTimeout(() => {
          timer = 0;
          adopt();
        }, 250);
      }
    });
    added.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.clearTimeout(timer);
      watch.disconnect();
      added.disconnect();
    };
  }, [pathname]);

  return null;
}
