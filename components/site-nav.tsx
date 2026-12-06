"use client";

import { Download, Menu, Package, Star, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { DownloadMenu } from "@/components/download-menu";
import { DiscordMark, GitHubMark, Logo } from "@/components/icons";
import { useStars } from "@/components/stars";
import { nav, site } from "@/lib/site";

/**
 * The navigation. At the top of a page it has no bar and lines up with the content; once
 * the page scrolls it gathers into a floating capsule of liquid glass (see .nav in
 * globals.css). On a phone the menu opens inside the capsule.
 */
export function SiteNav({ stars: built }: { stars: number }) {
  const stars = useStars(built);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Only Chromium can run an SVG filter on what is behind an element; the others keep
  // the plain frosted glass. There, the lens is drawn for the capsule's real size and
  // shape, again whenever it changes, so the bend follows its rounded ends exactly.
  const shell = useRef<HTMLDivElement>(null);
  const [lens, setLens] = useState<string | null>(null);
  useEffect(() => {
    const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands;
    if (!brands?.some((b) => b.brand === "Chromium")) return;
    document.documentElement.classList.add("refract");
    const el = shell.current;
    if (!el) return;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const { width, height } = el.getBoundingClientRect();
      if (width < 1 || height < 1) return;
      const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, height / 2, width / 2);
      setLens(lensMap(Math.round(width), Math.round(height), radius));
    };
    const watch = new ResizeObserver(() => {
      if (!frame) frame = requestAnimationFrame(draw);
    });
    watch.observe(el);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header className="nav" data-solid={scrolled || open || undefined} data-open={open || undefined}>
      <LiquidGlassFilter map={lens} />
      <div ref={shell} className="nav-shell">
        <span className="nav-glass" aria-hidden="true" />
        <nav className="nav-inner grid grid-cols-[1fr_auto] items-center lg:grid-cols-[1fr_auto_1fr]" aria-label="Main">
          <Link href="/" className="flex items-center gap-2.5 text-[17px] font-semibold tracking-tight text-white" onClick={() => setOpen(false)}>
            <Logo size={30} className="nav-logo rounded-[8px]" />
            SysCleanX
          </Link>

          <ul className="hidden items-center gap-0.5 lg:flex">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className="rounded-capsule px-3.5 py-2 text-[14px] text-white/75 transition-colors hover:bg-white/[0.08] hover:text-white aria-[current=page]:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-end gap-2">
            <a
              href={site.repo}
              className="hidden h-9 items-center gap-2 rounded-capsule px-3 text-[14px] text-white/75 transition-colors hover:bg-white/[0.08] hover:text-white sm:inline-flex"
              aria-label={`SysCleanX on GitHub, ${stars} stars`}
            >
              <GitHubMark className="size-4" />
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Star className="size-3.5" />
                {stars}
              </span>
            </a>
            <div className="hidden sm:block">
              <DownloadMenu variant="nav" />
            </div>
            <button
              type="button"
              className="grid size-10 place-items-center rounded-capsule text-white/85 transition-colors hover:bg-white/[0.08] hover:text-white lg:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>

        {/* The small-screen menu: always in the page (so it can animate), inert while closed. */}
        <div id="site-menu" inert={!open} className="nav-sheet lg:hidden">
          <div className="min-h-0">
            <div className="border-t border-white/[0.08] pt-2 pb-5">
              <ul className="flex flex-col">
                {nav.map((item, i) => (
                  <li key={item.href} className="nav-sheet-item" style={{ "--i": i } as CSSProperties}>
                    <Link href={item.href} onClick={() => setOpen(false)} className="block py-3 text-lg tracking-tight text-white/85 hover:text-white">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="nav-sheet-item mt-3 grid gap-2 sm:grid-cols-2" style={{ "--i": nav.length } as CSSProperties}>
                <Link href="/download?start=installer" onClick={() => setOpen(false)} className="btn btn-primary">
                  <Download className="size-4" /> Download installer
                </Link>
                <Link href="/download?start=portable" onClick={() => setOpen(false)} className="btn btn-dark">
                  <Package className="size-4" /> Portable version
                </Link>
              </div>
              <div className="nav-sheet-item mt-4 flex gap-2" style={{ "--i": nav.length + 1 } as CSSProperties}>
                <a href={site.repo} aria-label="GitHub" className="grid size-10 place-items-center rounded-capsule border border-white/10 text-muted hover:text-text">
                  <GitHubMark className="size-4" />
                </a>
                <a href={site.discord} aria-label="Discord" className="grid size-10 place-items-center rounded-capsule border border-white/10 text-muted hover:text-text">
                  <DiscordMark className="size-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

// How far, at most, the rim bends what is behind it (px), and how wide the bending band is.
const BEND = 14;
const BEZEL = 16;

/**
 * The lens, as a displacement map the size of the capsule: neutral (mid grey) over the
 * middle, and in a thin band along the rim an offset that points inwards, strongest at the
 * very edge and easing to nothing over BEZEL px, the way the curved edge of a thick pane
 * of glass bends and magnifies what is behind it. Red carries the sideways offset, green
 * the up and down one; the band follows the rounded ends.
 */
function lensMap(w: number, h: number, r: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const hx = w / 2;
  const hy = h / 2;
  const bezel = Math.min(BEZEL, r);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - hx;
      const py = y + 0.5 - hy;
      const qx = Math.abs(px) - (hx - r);
      const qy = Math.abs(py) - (hy - r);
      let dist: number;
      let nx = 0;
      let ny = 0;
      if (qx > 0 && qy > 0) {
        const l = Math.hypot(qx, qy) || 1;
        dist = r - l;
        nx = (qx / l) * Math.sign(px);
        ny = (qy / l) * Math.sign(py);
      } else if (qx > qy) {
        dist = r - qx;
        nx = Math.sign(px);
      } else {
        dist = r - qy;
        ny = Math.sign(py);
      }
      const t = Math.min(Math.max(dist / bezel, 0), 1);
      const m = dist <= 0 ? 0 : (1 - t) ** 2.4;
      const o = (y * w + x) * 4;
      d[o] = Math.round(127.5 - nx * m * 127.5);
      d[o + 1] = Math.round(127.5 - ny * m * 127.5);
      d[o + 2] = 128;
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

/** The lens liquid glass bends its backdrop with, in Chromium (see .refract in globals.css). */
function LiquidGlassFilter({ map }: { map: string | null }) {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <filter id="liquid-glass" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        {map && <feImage href={map} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map" />}
        <feDisplacementMap in="SourceGraphic" in2="map" scale={map ? BEND * 2 : 0} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
