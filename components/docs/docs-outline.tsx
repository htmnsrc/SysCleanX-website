"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/docs";

/**
 * The page's sections beside it on a wide screen, with the one being read marked.
 * Without a script they are still plain links.
 */
export function DocsOutline({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState<string | undefined>(headings[0]?.id);

  useEffect(() => {
    const targets = headings.map((h) => document.getElementById(h.id)).filter((el): el is HTMLElement => el !== null);
    if (!targets.length) return;
    // A heading counts as being read once it crosses a line just under the navigation.
    const watch = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-96px 0px -65% 0px" },
    );
    targets.forEach((t) => watch.observe(t));
    return () => watch.disconnect();
  }, [headings]);

  if (!headings.length) return null;

  return (
    <nav aria-label="On this page" className="text-sm">
      <p className="mb-3 font-medium text-text">On this page</p>
      <ul className="space-y-0.5 border-l border-line">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              aria-current={active === h.id ? "location" : undefined}
              className={`-ml-px block border-l py-1 transition-colors duration-300 ${h.depth === 3 ? "pl-6" : "pl-3.5"} ${
                active === h.id ? "border-white text-text" : "border-transparent text-muted hover:text-text"
              }`}
            >
              {h.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
