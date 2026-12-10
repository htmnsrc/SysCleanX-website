"use client";

import { ArrowRight, Search, X } from "lucide-react";
import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import { TopicIcon } from "@/components/docs/topic-icon";
import type { DocSearchEntry } from "@/lib/docs";
import { delay } from "@/lib/style";

type Match = {
  key: string;
  slug: string;
  title: string;
  sectionTitle: string;
  href: string;
  snippet: string;
  score: number;
};

function makeSnippet(text: string, terms: string[]): string {
  if (!text) return "";
  const lower = text.toLowerCase();
  let at = -1;
  for (const term of terms) {
    const idx = lower.indexOf(term);
    if (idx >= 0 && (at < 0 || idx < at)) at = idx;
  }
  const start = at > 55 ? Math.max(0, text.lastIndexOf(" ", at - 45) + 1) : 0;
  const end = Math.min(text.length, start + 170);
  const clipped = end < text.length ? `${text.slice(start, text.lastIndexOf(" ", end) > start + 80 ? text.lastIndexOf(" ", end) : end)}…` : text.slice(start);
  return start > 0 ? `…${clipped}` : clipped;
}

function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>;
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).filter(Boolean);
  if (!escaped.length) return <>{text}</>;
  const re = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(re);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded-[4px] bg-white/15 px-0.5 text-text">
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

function searchDocs(entries: DocSearchEntry[], rawQuery: string): Match[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const terms = [...new Set(q.split(/\s+/).filter(Boolean))];
  const matches: Match[] = [];

  for (const entry of entries) {
    const pageMatches: Match[] = [];
    const titleLower = entry.title.toLowerCase();
    const summaryLower = entry.summary.toLowerCase();

    for (const sec of entry.sections) {
      const secTitleLower = sec.title.toLowerCase();
      const bodyLower = sec.text.toLowerCase();
      const combined = `${titleLower} ${summaryLower} ${secTitleLower} ${bodyLower}`;
      if (!terms.every((t) => combined.includes(t))) continue;

      let score = 0;
      if (titleLower.includes(q)) score += 10;
      if (secTitleLower.includes(q)) score += 8;
      if (summaryLower.includes(q)) score += 5;
      if (bodyLower.includes(q)) score += 3;
      for (const term of terms) {
        if (titleLower.includes(term)) score += 3;
        if (secTitleLower.includes(term)) score += 2;
      }

      const bodyHit = terms.some((t) => bodyLower.includes(t));
      const snippet = bodyHit ? makeSnippet(sec.text, terms) : entry.summary;
      pageMatches.push({
        key: `${entry.slug}#${sec.id}`,
        slug: entry.slug,
        title: entry.title,
        sectionTitle: sec.title,
        href: sec.id ? `${entry.href}#${sec.id}` : entry.href,
        snippet,
        score,
      });
    }

    pageMatches.sort((a, b) => b.score - a.score);
    matches.push(...pageMatches.slice(0, 2));
  }

  return matches.sort((a, b) => b.score - a.score);
}

export function DocsSearch({ entries }: { entries: DocSearchEntry[] }) {
  const [query, setQuery] = useState("");
  const q = query.trim();
  const terms = useMemo(() => [...new Set(q.toLowerCase().split(/\s+/).filter(Boolean))], [q]);
  const matches = useMemo(() => searchDocs(entries, query), [entries, query]);

  return (
    <>
      <div className="mt-8 max-w-md">
        <label className="flex items-center gap-2.5 rounded-control border border-line bg-surface px-3.5 py-2.5 focus-within:border-line-strong">
          <Search className="size-4 shrink-0 text-faint" aria-hidden="true" />
          <span className="sr-only">Search documentation</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                e.preventDefault();
                setQuery("");
              }
            }}
            placeholder="Search docs, e.g. logs, backup, custom targets"
            className="w-full bg-transparent text-sm text-text outline-none placeholder:text-faint max-sm:text-base [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="grid size-6 shrink-0 place-items-center rounded-inset text-faint transition-colors hover:bg-white/5 hover:text-text"
            >
              <X className="size-3.5" />
            </button>
          )}
        </label>
      </div>

      {q ? (
        <div className="mt-8">
          <p className="text-xs text-faint" aria-live="polite">
            {matches.length} {matches.length === 1 ? "match" : "matches"} for “{q}”
          </p>
          {matches.length > 0 ? (
            <div key={`docs-search:${q}`} className="mt-4 grid gap-3 sm:grid-cols-2">
              {matches.map((m, i) => (
                <Link
                  key={m.key}
                  href={m.href}
                  className="group card flex animate-[settle_0.45s_cubic-bezier(0.16,1,0.3,1)_backwards] flex-col p-5 transition-colors duration-300 hover:border-line-strong hover:bg-surface"
                  style={{ animationDelay: `${Math.min(i, 10) * 25}ms` }}
                >
                  <span className="flex items-center gap-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-control border border-line bg-white/[0.03] text-white/85">
                      <TopicIcon slug={m.slug} className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-base font-semibold tracking-tight">
                      <Highlight text={m.title} terms={terms} />
                      {m.sectionTitle !== m.title && (
                        <span className="font-normal text-muted">
                          {" "}
                          · <Highlight text={m.sectionTitle} terms={terms} />
                        </span>
                      )}
                    </span>
                    <ArrowRight className="ml-auto size-4 shrink-0 text-faint transition-[transform,color] duration-300 group-hover:translate-x-0.5 group-hover:text-text" />
                  </span>
                  <span className="mt-2.5 text-sm leading-relaxed text-muted">
                    <Highlight text={m.snippet} terms={terms} />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="card mt-4 px-5 py-10 text-center text-sm text-muted">
              Nothing in the docs matches “{q}”. Try checking{" "}
              <Link href="/#cleans" className="text-text underline decoration-white/30 underline-offset-[3px] hover:decoration-white">
                what SysCleanX cleans
              </Link>{" "}
              or{" "}
              <Link href="/support" className="text-text underline decoration-white/30 underline-offset-[3px] hover:decoration-white">
                get support
              </Link>
              .
            </p>
          )}
        </div>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map((t, i) => (
            <Link
              key={t.slug}
              href={t.href}
              data-reveal="fade"
              style={delay((i % 3) * 70)}
              className="group card flex flex-col p-6 transition-colors duration-300 hover:border-line-strong hover:bg-surface"
            >
              <span className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-control border border-line bg-white/[0.03] text-white/85">
                  <TopicIcon slug={t.slug} className="size-[18px]" />
                </span>
                <span className="text-lg font-semibold tracking-tight">{t.title}</span>
                <ArrowRight className="ml-auto size-4 text-faint transition-[transform,color] duration-300 group-hover:translate-x-0.5 group-hover:text-text" />
              </span>
              <span className="mt-3 text-sm leading-relaxed text-muted">{t.summary}</span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
