import Link from "next/link";
import { DownloadMenu } from "@/components/download-menu";
import { PlatformHint } from "@/components/platform-hint";
import { Wordmark } from "@/components/wordmark";
import { installer, latest } from "@/lib/data";
import { formatBytes } from "@/lib/format";

export function FinalCta() {
  return (
    <section className="container-page mt-32 md:mt-40">
      <div data-reveal className="grid items-end gap-10 lg:grid-cols-[1.3fr_1fr]">
        <h2 className="text-headline font-semibold">
          A cleaner PC.
          <br />
          <span className="text-quiet">Nothing broken.</span>
        </h2>
        <div className="lg:text-right">
          <div className="relative z-10 flex flex-wrap gap-3 lg:justify-end">
            <DownloadMenu variant="hero" />
            <Link href="/download" prefetch={false} className="btn btn-dark">
              Portable version
            </Link>
          </div>
          <p className="mt-4 text-sm text-faint">
            Free and open source, {formatBytes(installer.size)}. Version {latest.version} for Windows 10 and 11.
          </p>
          <PlatformHint className="mt-2 text-faint" />
        </div>
      </div>

      <Wordmark />
    </section>
  );
}
