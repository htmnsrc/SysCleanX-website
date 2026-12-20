"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Art } from "@/components/art";

const PAGES = [
  { key: "clean", label: "Clean", alt: "The Clean page: 6.6 GB ready to clean, with categories, sizes and the restore point switch" },
  { key: "apps", label: "Programs", alt: "The Apps page listing installed programs with publisher, version, size and install date" },
  { key: "startup", label: "Startup", alt: "The Startup page with switches for each program that starts with Windows" },
  { key: "services", label: "Services", alt: "The Services Optimize page grouping curated Windows services with RAM readouts and snapshot rollback" },
  { key: "store", label: "Debloat", alt: "The dedicated Debloat section with 30 reversible Windows tweaks and preinstalled Store apps" },
  { key: "repair", label: "Repair", alt: "The Repair page listing broken shortcuts, startup entries and leftovers" },
  { key: "disk", label: "Disk usage", alt: "The Disk usage page with a folder tree and the largest files" },
  { key: "duplicates", label: "Duplicates", alt: "The Duplicates page with groups of identical files" },
  { key: "settings", label: "Settings", alt: "The Settings page with theme, monochrome & accent swatches, in-app updates and exclusions" },
];

/** Every page of the app as it really looks (screenshots synced from the app repo). */
export function Tour({ sizes }: { sizes: Record<string, { width: number; height: number }> }) {
  const [current, setCurrent] = useState(0);
  const page = PAGES[current];
  const { width, height } = sizes[page.key];
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  // The white pill slides to the chosen tab.
  useLayoutEffect(() => {
    const place = () => {
      const tab = tabs.current[current];
      if (tab) setPill({ left: tab.offsetLeft, width: tab.offsetWidth });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [current]);

  const warmed = useRef(new Set<string>(["clean"]));
  const warm = (key: string) => {
    if (warmed.current.has(key)) return;
    warmed.current.add(key);
    const img = new Image();
    img.decoding = "async";
    img.src = window.innerWidth >= 1100 ? `/screenshots/${key}-1600.avif` : `/screenshots/${key}-800.avif`;
  };

  return (
    <div className="card p-2">
      <div className="relative isolate overflow-hidden rounded-[16px] px-3 pt-5 sm:px-10 sm:pt-8 lg:px-16 [contain:layout_style_paint]">
        <Art name="wide" sizes="(min-width: 1024px) 1200px, 100vw" className="absolute inset-0 -z-10 size-full object-cover" />

        <div className="glass relative mx-auto flex w-fit max-w-full gap-0.5 overflow-x-auto rounded-capsule p-1" role="tablist" aria-label="App pages">
          {pill && (
            <span
              aria-hidden="true"
              className="absolute top-1 bottom-1 rounded-capsule bg-white shadow-[0_2px_10px_-2px_rgb(0_0_0/0.3)] transition-[left,width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ left: pill.left, width: pill.width }}
            />
          )}
          {PAGES.map((p, i) => (
            <button
              key={p.key}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              aria-selected={i === current}
              onClick={() => setCurrent(i)}
              onPointerEnter={() => warm(p.key)}
              onFocus={() => warm(p.key)}
              className={`relative shrink-0 rounded-capsule px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-300 ${
                i === current ? (pill ? "text-ink" : "bg-white text-ink") : "text-white/80 hover:text-white"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="relative mx-auto mt-5 max-w-[1040px] overflow-hidden rounded-t-[12px] border border-b-0 border-white/20 shadow-[0_-20px_60px_-20px_rgb(0_0_0/0.45)] sm:mt-8" role="tabpanel">
          <picture key={page.key}>
            <source
              type="image/avif"
              srcSet={`/screenshots/${page.key}-800.avif 800w, /screenshots/${page.key}-1600.avif 1600w`}
              sizes="(min-width: 1100px) 1040px, 100vw"
            />
            <img
              src={`/screenshots/${page.key}-1600.webp`}
              srcSet={`/screenshots/${page.key}-800.webp 800w, /screenshots/${page.key}-1600.webp 1600w`}
              sizes="(min-width: 1100px) 1040px, 100vw"
              width={width}
              height={height}
              alt={page.alt}
              loading="lazy"
              decoding="async"
              className="block h-auto w-full animate-[shot-in_0.6s_cubic-bezier(0.16,1,0.3,1)]"
            />
          </picture>
        </div>
      </div>
    </div>
  );
}
