import { ArrowUpRight, Download, Rss } from "lucide-react";
import type { Metadata } from "next";
import { CopyButton } from "@/components/copy-button";
import { latest, releases } from "@/lib/data";
import { formatBytes, formatDate } from "@/lib/format";
import { renderMarkdown } from "@/lib/markdown";
import { pageMeta } from "@/lib/meta";
import { whatsNew } from "@/lib/notes";
import { site } from "@/lib/site";
import { delay } from "@/lib/style";

export const metadata: Metadata = pageMeta({
  title: "Changelog",
  description: "What changed in each SysCleanX release.",
  path: "/changelog",
});

export default function ChangelogPage() {
  return (
    <div className="pt-[calc(var(--nav-height)+56px)] md:pt-[calc(var(--nav-height)+80px)]">
      <section className="container-page">
        <h1 data-reveal className="text-display font-semibold">
          What’s new <span className="text-quiet">in SysCleanX.</span>
        </h1>
        <p data-reveal style={delay(120)} className="mt-4 max-w-2xl text-lede text-muted">
          Every release, newest first. To hear about new ones, follow the feed or watch the repository on GitHub.
        </p>
        <a
          data-reveal
          style={delay(160)}
          href="/changelog.xml"
          className="btn btn-sm btn-dark mt-6"
        >
          <Rss className="size-4" />
          RSS feed
        </a>
      </section>

      <ol className="container-page mt-14">
        {releases.map((r) => {
          const setup = r.assets.find((a) => /setup/i.test(a.name) && a.name.endsWith(".exe"));
          return (
            <li key={r.tag} id={`v${r.version}`} data-reveal className="grid scroll-mt-28 gap-5 border-t border-line py-12 md:grid-cols-[220px_1fr] md:gap-10">
              <div>
                <div className="group flex items-center gap-2.5">
                  <h2 className="text-2xl font-semibold tracking-tight">
                    <a href={`#v${r.version}`} className="hover:underline">
                      {r.version}
                    </a>
                  </h2>
                  {r.tag === latest.tag && (
                    <span className="rounded-capsule bg-white/10 px-2.5 py-0.5 text-xs font-medium">Latest</span>
                  )}
                  <span className="opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                    <CopyButton text={`${site.url}/changelog#v${r.version}`} label={`Copy a link to ${r.version}`} />
                  </span>
                </div>
                <p className="mt-1 text-sm text-faint">
                  <time dateTime={r.date}>{formatDate(r.date)}</time>
                </p>
              </div>
              <div className="min-w-0">
                <div
                  className="prose-site max-w-2xl"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(whatsNew(r.notes)) }}
                />
                <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                  {setup && (
                    <a href={setup.url} className="inline-flex items-center gap-1.5 text-text hover:underline">
                      <Download className="size-4" /> Installer ({formatBytes(setup.size)})
                    </a>
                  )}
                  <a href={r.url} className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-text">
                    Release on GitHub <ArrowUpRight className="size-4" />
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <p className="container-page mb-28 border-t border-line pt-8 text-sm text-muted">
        Looking for SysCleanX 1.x, the original Python version? It’s in the{" "}
        <a href={site.repo} className="text-text underline decoration-white/30 underline-offset-[3px] hover:decoration-white">
          repository’s history
        </a>
        .
      </p>
    </div>
  );
}
