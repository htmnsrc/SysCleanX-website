"use client";

import { useRef, type ReactNode } from "react";
import { usePauseOffscreen } from "@/components/motion";

/** A box whose looping animations rest while it is off screen. */
export function PauseOffscreen({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  usePauseOffscreen(ref);
  return (
    <div ref={ref} data-paused="" className={className}>
      {children}
    </div>
  );
}
