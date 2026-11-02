"use client";

import { useSyncExternalStore } from "react";

export type Platform = "windows" | "macos" | "linux" | "ios" | "android" | "chromeos";

/** The visitor's platform, as far as the browser will say. */
export function detectPlatform(): Platform | null {
  const data = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData;
  const source = (data?.platform || navigator.userAgent).toLowerCase();
  if (/iphone|ipad|ipod/.test(source)) return "ios";
  if (/android/.test(source)) return "android";
  if (/cros|chrome os/.test(source)) return "chromeos";
  if (/mac/.test(source)) return "macos";
  if (/win/.test(source)) return "windows";
  if (/linux|x11/.test(source)) return "linux";
  return null;
}

const never = () => () => {};

/** The visitor's platform once the page is in a browser (null while it is being built). */
export function usePlatform(): Platform | null {
  return useSyncExternalStore(never, detectPlatform, () => null);
}

export const platformName: Record<Platform, string> = {
  windows: "Windows",
  macos: "a Mac",
  linux: "Linux",
  ios: "an iPhone or iPad",
  android: "Android",
  chromeos: "a Chromebook",
};
