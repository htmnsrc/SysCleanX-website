import type { CSSProperties } from "react";
import Link from "next/link";
import { DiscordMark, GitHubMark, Logo } from "@/components/icons";
import { site } from "@/lib/site";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/download", label: "Download" },
      { href: "/changelog", label: "Changelog" },
      { href: "/#cleans", label: "What it cleans" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/docs", label: "Docs" },
      { href: "/about", label: "About" },
      { href: "/support", label: "Support" },
      { href: site.repo, label: "Source code" },
      { href: site.issues, label: "Report an issue" },
      { href: "/changelog.xml", label: "RSS feed" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: site.license, label: "MIT License" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="cv-section border-t border-line" style={{ "--cv-m": "340px", "--cv-d": "410px" } as CSSProperties}>
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" prefetch={false} className="inline-flex items-center gap-2.5 font-semibold tracking-tight">
            <Logo size={28} className="rounded-[7px]" />
            SysCleanX
          </Link>
          <p className="mt-4 max-w-xs text-sm text-muted">The fast, safe PC cleaner for Windows 10 and 11. Free and open source.</p>
          <div className="mt-5 flex gap-2">
            <a href={site.repo} aria-label="SysCleanX on GitHub" className="grid size-9 place-items-center rounded-capsule border border-line text-muted hover:border-line-strong hover:text-text">
              <GitHubMark className="size-4" />
            </a>
            <a href={site.discord} aria-label="SysCleanX on Discord" className="grid size-9 place-items-center rounded-capsule border border-line text-muted hover:border-line-strong hover:text-text">
              <DiscordMark className="size-4" />
            </a>
          </div>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h2 className="text-sm font-medium">{col.title}</h2>
            <ul className="mt-4 space-y-2.5 max-sm:space-y-0.5">
              {col.links.map((l) => {
                // Pages go through the router; files (the feed) and other sites are plain
                // links, or the router would try to prefetch them as pages.
                const isPage = /^\/[^.]*$/.test(l.href);
                return (
                  <li key={l.label}>
                    {isPage ? (
                      <Link href={l.href} prefetch={false} className="text-sm text-muted transition-colors hover:text-text max-sm:inline-block max-sm:py-2">
                        {l.label}
                      </Link>
                    ) : (
                      <a href={l.href} className="text-sm text-muted transition-colors hover:text-text max-sm:inline-block max-sm:py-2">
                        {l.label}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="container-page flex flex-col gap-1.5 border-t border-line py-6 text-xs text-faint sm:flex-row sm:justify-between">
        <p>
          © {new Date().getFullYear()} {site.author}. SysCleanX is not affiliated with Microsoft.
        </p>
        <p>Windows is a trademark of the Microsoft group of companies.</p>
      </div>
    </footer>
  );
}
