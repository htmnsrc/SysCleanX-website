"use client";

import { Download, Menu, Package, Star, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { DownloadMenu } from "@/components/download-menu";
import { DiscordMark, GitHubMark, Logo } from "@/components/icons";
import { useStars } from "@/components/stars";
import { nav, site } from "@/lib/site";

/**
 * The site navigation. Transparent at the top of a page; once scrolled (or when the
 * mobile menu opens) a subtle full-width obsidian bar with a 1px hairline fades in,
 * matching the site's dark graphite cards without shifting layout.
 */
export function SiteNav({ stars: built }: { stars: number }) {
  const stars = useStars(built);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    let solid = window.scrollY > 8;
    setScrolled(solid);
    const onScroll = () => {
      const next = window.scrollY > 8;
      if (next === solid) return;
      solid = next;
      setScrolled(next);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="nav" data-solid={scrolled || open || undefined} data-open={open || undefined}>
      <span className="nav-bar" aria-hidden="true" />
      <div className="container-page relative">
        <nav className="nav-inner grid grid-cols-[1fr_auto] items-center lg:grid-cols-[1fr_auto_1fr]" aria-label="Main">
          <Link href="/" prefetch={false} className="flex w-fit items-center gap-2.5 text-[16px] font-semibold tracking-tight text-white" onClick={() => setOpen(false)}>
            <Logo size={28} className="rounded-[7px]" />
            SysCleanX
          </Link>

          <ul className="hidden items-center gap-0.5 lg:flex">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  prefetch={false}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className="rounded-capsule px-3.5 py-1.5 text-[14px] text-white/65 transition-colors hover:bg-white/[0.06] hover:text-white aria-[current=page]:bg-white/[0.08] aria-[current=page]:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-end gap-2">
            <a
              href={site.repo}
              className="hidden h-9 items-center gap-2 rounded-capsule px-3 text-[14px] text-white/65 transition-colors hover:bg-white/[0.06] hover:text-white sm:inline-flex"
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
              className="grid size-10 place-items-center rounded-capsule text-white/80 transition-colors hover:bg-white/[0.06] hover:text-white lg:hidden"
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
            <div className="border-t border-white/[0.07] pt-2 pb-6">
              <ul className="flex flex-col">
                {nav.map((item, i) => (
                  <li key={item.href} className="nav-sheet-item" style={{ "--i": i } as CSSProperties}>
                    <Link href={item.href} prefetch={false} onClick={() => setOpen(false)} className="block py-3 text-lg tracking-tight text-white/85 hover:text-white">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="nav-sheet-item mt-3 grid gap-2 sm:grid-cols-2" style={{ "--i": nav.length } as CSSProperties}>
                <Link href="/download?start=installer" prefetch={false} onClick={() => setOpen(false)} className="btn btn-primary">
                  <Download className="size-4" /> Download installer
                </Link>
                <Link href="/download?start=portable" prefetch={false} onClick={() => setOpen(false)} className="btn btn-dark">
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
