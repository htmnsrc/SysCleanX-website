"use client";

import { Download, Menu, Package, Star, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { DownloadMenu } from "@/components/download-menu";
import { DiscordMark, GitHubMark, Logo } from "@/components/icons";
import { useStars } from "@/components/stars";
import { nav, site } from "@/lib/site";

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

  const solid = scrolled || open;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* The frosted bar behind the links fades in and out rather than switching its blur
          on and off at the top of the page, which makes the browser rebuild its layers. */}
      <span
        aria-hidden="true"
        data-nav-bar
        data-open={open || undefined}
        className="absolute inset-0 -z-10 border-b border-line bg-ground/72 backdrop-blur-2xl backdrop-saturate-150 transition-opacity duration-300"
        style={{ opacity: solid ? 1 : 0 }}
      />
      <nav className="container-page grid h-[var(--nav-height)] grid-cols-[1fr_auto] items-center lg:grid-cols-[1fr_auto_1fr]" aria-label="Main">
        <Link href="/" className="flex items-center gap-2.5 text-[17px] font-semibold tracking-tight text-white" onClick={() => setOpen(false)}>
          <Logo size={30} className="rounded-[8px] shadow-[0_4px_14px_-4px_rgb(0_0_0/0.5)]" />
          SysCleanX
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className="rounded-capsule px-3.5 py-1.5 text-[14px] text-white/85 transition-colors hover:bg-white/10 hover:text-white aria-[current=page]:text-white"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-end gap-2">
          <a href={site.repo} className="btn btn-sm btn-glass hidden sm:inline-flex" aria-label={`Star SysCleanX on GitHub, ${stars} stars`}>
            <Star className="size-4" />
            <span className="tabular-nums">{stars}</span>
          </a>
          <div className="hidden sm:block">
            <DownloadMenu variant="nav" />
          </div>
          <button
            type="button"
            className="-mr-2 grid size-10 place-items-center rounded-capsule text-white/85 hover:text-white lg:hidden"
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
      <div
        id="site-menu"
        inert={!open}
        className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0">
          <div className="container-page border-t border-line pt-3 pb-6">
            <ul className="flex flex-col">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={() => setOpen(false)} className="block py-3 text-lg text-white/85 hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Link href="/download?start=installer" onClick={() => setOpen(false)} className="btn btn-primary">
                <Download className="size-4" /> Download installer
              </Link>
              <Link href="/download?start=portable" onClick={() => setOpen(false)} className="btn btn-dark">
                <Package className="size-4" /> Portable version
              </Link>
            </div>
            <div className="mt-5 flex gap-2">
              <a href={site.repo} aria-label="GitHub" className="grid size-10 place-items-center rounded-capsule border border-line text-muted hover:text-text">
                <GitHubMark className="size-4" />
              </a>
              <a href={site.discord} aria-label="Discord" className="grid size-10 place-items-center rounded-capsule border border-line text-muted hover:text-text">
                <DiscordMark className="size-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
