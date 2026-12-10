"use client";

import { ArrowUpRight, ChevronDown, Download, Info, Package } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { WindowsMark } from "@/components/icons";
import { installer, portable } from "@/lib/data";
import { formatBytes } from "@/lib/format";
import { site } from "@/lib/site";

const EDGE = 12;

/**
 * The Download button with a choice. The main part opens the download page, which
 * starts the installer (and works without JavaScript); the chevron offers the portable
 * app, checksums and every release. Full keyboard support, closes on Escape or an
 * outside click, and stays on screen (opening upward when there is no room below).
 */
export function DownloadMenu({ variant }: { variant: "nav" | "hero" }) {
  const [open, setOpen] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const [up, setUp] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const id = useId();

  const items = useCallback(() => Array.from(menu.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? []), []);

  const place = useCallback(() => {
    const box = root.current?.getBoundingClientRect();
    const width = menu.current?.offsetWidth;
    const height = menu.current?.offsetHeight;
    if (!box || !width || !height) return;
    setUp(window.innerHeight - box.bottom - EDGE - 8 < height && box.top - EDGE - 8 >= height);
    const wanted = variant === "hero" ? box.left + box.width / 2 - width / 2 : box.right - width;
    setLeft(Math.min(Math.max(wanted, EDGE), window.innerWidth - EDGE - width) - box.left);
  }, [variant]);

  useLayoutEffect(() => {
    if (!open) {
      setLeft(null);
      setUp(false);
      return;
    }
    place();
  }, [open, place]);

  useEffect(() => {
    if (open && left !== null) {
      items()[0]?.focus({ preventScroll: true });
    }
  }, [open, left, items]);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    // Escape closes it wherever focus is.
    const escape = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", place);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", place);
    };
  }, [open, place]);

  const close = (focus: boolean) => {
    setOpen(false);
    if (focus) toggle.current?.focus();
  };

  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = items();
    const at = list.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => {
      e.preventDefault();
      list[(i + list.length) % list.length]?.focus();
    };
    if (e.key === "ArrowDown") go(at + 1);
    else if (e.key === "ArrowUp") go(at - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(list.length - 1);
    else if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "Tab") setOpen(false);
  };

  const hero = variant === "hero";
  const item = "flex items-start gap-3 rounded-[12px] px-3 py-2.5 text-left outline-none transition-colors hover:bg-white/[0.08] focus-visible:bg-white/[0.08]";

  return (
    <div
      ref={root}
      data-menu-open={open || undefined}
      className="relative inline-flex"
      onBlur={(e) => {
        if (e.relatedTarget && !root.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <div className={`inline-flex items-stretch overflow-hidden rounded-capsule bg-white text-ink shadow-[0_8px_24px_-10px_rgb(0_0_0/0.45)] ${hero ? "h-12" : "h-9"}`}>
        <Link
          href="/download?start=installer"
          className={`flex items-center gap-2.5 font-medium transition-colors hover:bg-black/[0.06] ${hero ? "pr-4 pl-5 text-[15px]" : "pr-3 pl-4 text-sm"}`}
        >
          <WindowsMark className={hero ? "size-4" : "size-3.5"} />
          {hero ? "Download for Windows" : "Download"}
        </Link>
        <span className="my-2.5 w-px bg-black/12" aria-hidden="true" />
        <button
          ref={toggle}
          type="button"
          aria-label="More download options"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setOpen(true);
            }
          }}
          className={`grid place-items-center transition-colors hover:bg-black/[0.06] ${hero ? "w-11" : "w-8"}`}
        >
          <ChevronDown className={`size-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      {open && (
        <div
          ref={menu}
          id={id}
          role="menu"
          aria-label="Download options"
          onKeyDown={onMenuKey}
          className={`glass absolute z-50 w-[300px] animate-[settle_0.3s_cubic-bezier(0.16,1,0.3,1)] rounded-[18px] p-1.5 text-left text-white ${
            up ? "bottom-full mb-2" : "top-full mt-2"
          }`}
          style={{ left: left ?? 0, opacity: left === null ? 0 : 1, background: "rgb(20 22 28 / 0.95)" }}
        >
          <Link role="menuitem" href="/download?start=installer" className={item} onClick={() => setOpen(false)}>
            <Download className="mt-0.5 size-4 shrink-0 text-white/80" />
            <span>
              <span className="block text-sm font-medium">Installer</span>
              <span className="block text-xs text-white/55">Recommended · .exe · {formatBytes(installer.size)}</span>
            </span>
          </Link>
          <Link role="menuitem" href="/download?start=portable" className={item} onClick={() => setOpen(false)}>
            <Package className="mt-0.5 size-4 shrink-0 text-white/80" />
            <span>
              <span className="block text-sm font-medium">Portable</span>
              <span className="block text-xs text-white/55">No installation · .exe · {formatBytes(portable.size)}</span>
            </span>
          </Link>
          <div className="mx-3 my-1 h-px bg-white/10" />
          <Link role="menuitem" href="/download" className={item} onClick={() => setOpen(false)}>
            <Info className="mt-0.5 size-4 shrink-0 text-white/80" />
            <span className="text-sm">Checksums and install help</span>
          </Link>
          <a role="menuitem" href={site.releases} className={item}>
            <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-white/80" />
            <span className="text-sm">All releases on GitHub</span>
          </a>
        </div>
      )}
    </div>
  );
}
