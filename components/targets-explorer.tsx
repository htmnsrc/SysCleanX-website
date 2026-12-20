"use client";

import { Search } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import type { Level, Target } from "@/lib/data";

type Row = {
  key: string;
  group: string;
  name: string;
  description: string;
  level: Level;
  admin: boolean;
  defaultOn: boolean;
  browsers?: string[];
  haystack: string;
};

const LEVELS: Record<Level, { label: string; color: string }> = {
  safe: { label: "Safe", color: "var(--color-safe)" },
  recommended: { label: "Recommended", color: "var(--color-recommended)" },
  expert: { label: "Expert", color: "var(--color-expert)" },
};

// The app makes three targets per Chromium browser; one row each reads better.
const FAMILIES: Record<NonNullable<Target["family"]>, { name: string; description: string }> = {
  "chromium-cache": { name: "Chromium browsers", description: "Cache, code cache, GPU and shader caches of every profile." },
  "chromium-history": {
    name: "Browsing history, per Chromium browser",
    description: "Visited pages, typed URLs and top sites. Bookmarks and passwords are kept.",
  },
  "chromium-cookies": { name: "Cookies, per Chromium browser", description: "Signs you out of websites." },
};

function toRows(targets: Target[], browsers: string[]): Row[] {
  const seen = new Set<string>();
  const rows: Row[] = [];
  for (const t of targets) {
    if (t.family) {
      if (seen.has(t.family)) continue;
      seen.add(t.family);
      const fam = FAMILIES[t.family];
      rows.push({
        ...t,
        key: t.family,
        ...fam,
        browsers,
        haystack: [fam.name, fam.description, t.group, ...browsers].join("\n").toLowerCase(),
      });
    } else {
      rows.push({
        ...t,
        key: t.id,
        haystack: `${t.name}\n${t.description}\n${t.group}`.toLowerCase(),
      });
    }
  }
  return rows;
}

export function TargetsExplorer({
  targets,
  groups,
  browsers,
  blurbs,
}: {
  targets: Target[];
  groups: string[];
  browsers: string[];
  blurbs: Record<string, string>;
}) {
  const [group, setGroup] = useState(groups[0]);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const rows = useMemo(() => toRows(targets, browsers), [targets, browsers]);
  const counts = useMemo(
    () => Object.fromEntries(groups.map((g) => [g, targets.filter((t) => t.group === g).length])),
    [groups, targets],
  );

  const q = deferredQuery.trim().toLowerCase();
  const visible = useMemo(
    () => (q ? rows.filter((r) => r.haystack.includes(q)) : rows.filter((r) => r.group === group)),
    [q, rows, group],
  );

  return (
    <div className="grid gap-5 lg:grid-cols-[300px_1fr] lg:gap-8">
      <div className="min-w-0">
        <label className="flex items-center gap-2.5 rounded-control border border-line bg-surface px-3.5 py-2.5 focus-within:border-line-strong">
          <Search className="size-4 shrink-0 text-faint" aria-hidden="true" />
          <span className="sr-only">Search cleaning targets</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search, e.g. Chrome, Steam, logs"
            className="w-full bg-transparent text-sm text-text outline-none placeholder:text-faint max-sm:text-base"
          />
        </label>

        <div className="-mx-1 mt-4 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:flex-col lg:overflow-visible">
          {groups.map((g) => {
            const on = !q && g === group;
            return (
              <button
                key={g}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setGroup(g);
                  setQuery("");
                }}
                className={`shrink-0 rounded-row border px-3.5 py-2 text-left transition-colors lg:py-3 ${
                  on ? "border-line-strong bg-raised" : "border-transparent hover:bg-white/[0.03]"
                }`}
              >
                <span className="flex items-center gap-3 text-sm">
                  <span className={on ? "text-text" : "text-muted"}>{g}</span>
                  <span className="ml-auto text-xs tabular-nums text-faint">{counts[g]}</span>
                </span>
                <span className="mt-0.5 hidden text-xs text-faint lg:block">{blurbs[g]}</span>
              </button>
            );
          })}
        </div>

        <ul className="mt-5 hidden space-y-2 px-1 text-xs text-muted lg:block">
          {Object.values(LEVELS).map((l) => (
            <li key={l.label} className="flex items-center gap-2">
              <span className="size-2 rounded-full" style={{ background: l.color }} />
              {l.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="card min-w-0 p-1.5 sm:p-2">
        {q && (
          <p className="px-4 pt-3 pb-1 text-xs text-faint" aria-live="polite">
            {visible.length} {visible.length === 1 ? "match" : "matches"} for “{query.trim()}”
          </p>
        )}
        <ul key={q ? `search:${q}` : group}>
          {visible.map((r, i) => (
            <li
              key={r.key}
              className="flex animate-[settle_0.55s_cubic-bezier(0.16,1,0.3,1)_backwards] gap-3.5 rounded-row px-3.5 py-3.5 transition-colors hover:bg-white/[0.025] sm:px-4"
              style={{ animationDelay: `${Math.min(i, 14) * 30}ms` }}
            >
              <span
                className="mt-[7px] size-2 shrink-0 rounded-full"
                style={{ background: LEVELS[r.level].color }}
                title={LEVELS[r.level].label}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-medium">{r.name}</span>
                  {r.admin && <Badge>Admin</Badge>}
                  {!r.defaultOn && <Badge>Off by default</Badge>}
                  {q && <span className="text-xs text-faint">{r.group}</span>}
                </div>
                <p className="mt-1 text-sm text-muted">{r.description}</p>
                {r.browsers && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {r.browsers.map((b) => (
                      <span key={b} className="rounded-capsule border border-line px-2 py-0.5 text-xs text-muted">
                        {b}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <span className="hidden shrink-0 pt-0.5 text-xs sm:block" style={{ color: LEVELS[r.level].color }}>
                {LEVELS[r.level].label}
              </span>
            </li>
          ))}
        </ul>
        {visible.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-muted">
            Nothing matches “{query.trim()}”. You can add your own targets in SysCleanX’s settings.
          </p>
        )}
      </div>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="rounded-[6px] border border-line px-1.5 py-px text-[11px] text-faint">{children}</span>;
}
