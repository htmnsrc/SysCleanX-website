import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Fragment, type CSSProperties } from "react";
import { DemoPlayer } from "@/components/demo-player";
import { DownloadMenu } from "@/components/download-menu";
import { Scene } from "@/components/home/scene";
import { GitHubMark } from "@/components/icons";
import { PlatformHint } from "@/components/platform-hint";
import { demoWindow, latest } from "@/lib/data";
import { highlight } from "@/lib/notes";
import { site } from "@/lib/site";
import { delay } from "@/lib/style";

const TITLE = [
  ["Clean", "your", "PC."],
  ["Break", "nothing."],
];

export function Hero() {
  const news = highlight(latest.notes);

  return (
    <>
      <Scene {...demoWindow}>
        <Link href="/changelog" prefetch={false} className="hero-rise beam btn btn-sm btn-glass max-w-full gap-1.5 pr-3 text-[13px]">
          <span className="truncate">
            New in {latest.version}
            {news && <span className="max-sm:hidden"> · {news}</span>}
          </span>
          <ChevronRight className="size-3.5 shrink-0 opacity-80" />
        </Link>

        <h1
          id="hero-title"
          className="mx-auto mt-7 max-w-5xl text-display font-semibold [filter:drop-shadow(0_2px_28px_rgb(3_4_7/0.5))]"
          aria-label="Clean your PC. Break nothing."
        >
          {TITLE.map((line, l) => (
            <span key={l} className="block" aria-hidden="true">
              {line.map((word, w) => (
                <Fragment key={word}>
                  <span className="hero-word" data-line={l + 1} style={{ "--i": TITLE.slice(0, l).flat().length + w } as CSSProperties}>
                    {word}
                  </span>{" "}
                </Fragment>
              ))}
            </span>
          ))}
        </h1>

        <p className="hero-rise mx-auto mt-6 max-w-2xl text-lede text-white/90 [text-shadow:0_1px_24px_rgb(3_4_7/0.6)]" style={delay(550)}>
          Junk files, background services, leftovers and bloat, handled safely. Free and open source for Windows.
        </p>

        <div className="hero-rise relative z-10 mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row" style={delay(700)}>
          <DownloadMenu variant="hero" />
          <a href={site.repo} className="btn btn-glass w-full sm:w-auto">
            <GitHubMark className="size-4" />
            Star on GitHub
          </a>
        </div>
        <PlatformHint className="mx-auto mt-4 max-w-md text-white/80 [text-shadow:0_1px_16px_rgb(3_4_7/0.85)]" />
      </Scene>
      <DemoPlayer {...demoWindow} />
    </>
  );
}
