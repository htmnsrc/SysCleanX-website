"use client";

import { platformName, usePlatform } from "@/components/platform";

/** A quiet line for visitors who are not on Windows; nothing for everyone else. */
export function PlatformHint({ className = "" }: { className?: string }) {
  const platform = usePlatform();
  if (!platform || platform === "windows") return null;
  return (
    <p className={`animate-[settle_0.5s_ease-out_backwards] text-sm ${className}`}>
      SysCleanX is for Windows 10 and 11. You’re on {platformName[platform]}, so download it on your Windows PC.
    </p>
  );
}
