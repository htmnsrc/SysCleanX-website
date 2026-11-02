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
    const adopt = () => {
      for (const el of document.querySelectorAll("[data-reveal]:not([data-shown])")) {
        const box = el.getBoundingClientRect();
        if (box.top < window.innerHeight * 0.88 && box.bottom > 0) show(el);
        else watch.observe(el);
      }
    };
    adopt();

    // Only additions that bring a [data-reveal] element matter; the page's animated parts
    // change the DOM many times a second and must not trigger a measuring pass each time.
    const revealing = (n: Node) => n instanceof Element && (n.matches("[data-reveal]") || n.querySelector("[data-reveal]") !== null);
    let frame = 0;
    const added = new MutationObserver((records) => {
      if (!records.some((r) => Array.from(r.addedNodes).some(revealing))) return;
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          adopt();
        });
      }
    });
    added.observe(document.body, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      added.disconnect();
    };
  }, [pathname]);

  return null;
}
