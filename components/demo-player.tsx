"use client";

import dynamic from "next/dynamic";
import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AppWindow, type WindowGroup } from "@/components/app-window";
import { Art } from "@/components/art";
import { READY } from "@/components/home/film";
import { hasFilm, site } from "@/lib/site";

const DemoModal = dynamic(() => import("@/components/demo-modal"), { ssr: false });

const OPEN = "syscleanx:demo";

/** Opens the demo player. */
export function openDemo() {
  window.dispatchEvent(new Event(OPEN));
}

/** The player. Mounted once; loads its modal code only when opened. */
export function DemoPlayer(props: { groups: WindowGroup[]; selected: number; total: number }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => {
      ref.current?.showModal();
      setOpen(true);
    };
    window.addEventListener(OPEN, show);
    return () => window.removeEventListener(OPEN, show);
  }, []);

  const film = hasFilm();
  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-label={film ? site.film.title : "SysCleanX cleaning a PC"}
      onClose={() => setOpen(false)}
      onClick={(e) => e.target === e.currentTarget && close()}
      className={`m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 text-text backdrop:bg-[rgb(5_6_8/0.86)] ${
        film ? "w-[min(1200px,calc(100vw-24px),calc((100svh-48px)*16/9))]" : "w-[min(1200px,calc(100vw-24px))]"
      }`}
    >
      {open && <DemoModal {...props} onClose={close} />}
    </dialog>
  );
}

/** The film as a picture to press: the window on the sky, with play over it. */
export function DemoPoster(props: { groups: WindowGroup[]; selected: number; total: number }) {
  return (
    <div className="group relative isolate grid place-items-center overflow-hidden rounded-[22px] px-[6%] pt-[6%] pb-[9%]">
      <Art
        name="hero"
        sizes="(min-width: 1240px) 1200px, 100vw"
        className="absolute inset-0 -z-10 size-full scale-[1.02] object-cover transition-transform duration-[1800ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
      />
      <div className="w-full max-w-5xl transition-[filter] duration-500 group-hover:brightness-75" aria-hidden="true">
        <AppWindow {...props} time={READY} />
      </div>
      <button
        type="button"
        onClick={openDemo}
        aria-label={`Play the film: ${site.film.title}${site.film.length ? `, ${site.film.length}` : ""}`}
        className="absolute inset-0 grid cursor-pointer place-items-center rounded-[22px]"
      >
        <span className="grid size-20 place-items-center rounded-full bg-white text-ink shadow-[0_20px_50px_-12px_rgb(0_0_0/0.55)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 sm:size-24">
          <Play className="ml-1 size-7 fill-current sm:size-8" aria-hidden="true" />
        </span>
      </button>
      {site.film.length && (
        <span className="pointer-events-none absolute right-5 bottom-5 rounded-capsule bg-black/55 px-3 py-1 font-mono text-xs text-white/90 backdrop-blur-md">
          {site.film.length}
        </span>
      )}
    </div>
  );
}
