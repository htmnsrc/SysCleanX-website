"use client";

import { Check, Info } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { platformName, usePlatform } from "@/components/platform";
import type { Asset } from "@/lib/data";

/**
 * Starts the download the Download buttons asked for (`?start=installer` or
 * `?start=portable`), once per navigation: the flag is taken out of the address first,
 * so a reload, a shared link or a crawler never starts another. Then it says what to do next.
 */
export function DownloadStatus({ installer, portable }: { installer: Asset; portable: Asset }) {
  const [started, setStarted] = useState<Asset | null>(null);
  const searchParams = useSearchParams();
  const startParam = searchParams.get("start");
  const platform = usePlatform();

  useEffect(() => {
    if (!startParam) return;
    const url = new URL(window.location.href);
    const start = url.searchParams.get("start");
    if (!start) return;
    url.searchParams.delete("start");
    window.history.replaceState(null, "", url);
    const asset = start === "portable" ? portable : start === "installer" || start === "1" ? installer : null;
    if (!asset) return;
    setStarted(asset);
    // The file is served as an attachment, so the page stays where it is.
    window.location.assign(asset.url);
  }, [startParam, installer, portable]);

  const elsewhere = platform && platform !== "windows";
  if (!started && !elsewhere) return null;

  return (
    <div role="status" className="glass mt-10 max-w-2xl animate-[settle_0.5s_cubic-bezier(0.16,1,0.3,1)] rounded-card p-6 md:p-7">
      {started && (
        <div className="flex gap-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-safe/20 text-safe">
            <Check className="size-5" strokeWidth={2.5} />
          </span>
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Your download has started</h2>
            <p className="mt-1 text-white/75">
              <span className="font-mono text-sm">{started.name}</span> is on its way. If nothing happens, check your browser’s
              downloads, or{" "}
              <a href={started.url} className="underline decoration-white/40 underline-offset-[3px] hover:decoration-white">
                download again
              </a>
              .
            </p>
            <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-white/75">
              <li>Run the file you downloaded.</li>
              <li>If Windows says it protected your PC, choose More info, then Run anyway.</li>
              <li>Allow administrator access. SysCleanX scans right away, and deletes nothing until you say so.</li>
            </ol>
          </div>
        </div>
      )}
      {elsewhere && (
        <p className={`flex items-start gap-3 text-sm text-white/75 ${started ? "mt-5 border-t border-white/10 pt-5" : ""}`}>
          <Info className="mt-0.5 size-4 shrink-0" />
          <span>
            SysCleanX runs on Windows 10 and 11, and you’re on {platformName[platform]}. Download it on your Windows PC, or copy
            the file across.
          </span>
        </p>
      )}
    </div>
  );
}
