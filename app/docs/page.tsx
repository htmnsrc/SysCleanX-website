import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { TopicIcon } from "@/components/docs/topic-icon";
import { docPath, topics } from "@/lib/docs";
import { pageMeta } from "@/lib/meta";
import { delay } from "@/lib/style";

export const metadata = pageMeta({
  title: "Documentation",
  description: "How to use SysCleanX: cleaning, uninstalling, startup, tools, safety and settings.",
  path: "/docs",
});

export default function DocsIndex() {
  return (
    <div className="container-page mb-28 pt-[calc(var(--nav-height)+56px)] md:pt-[calc(var(--nav-height)+80px)]">
      <h1 data-reveal className="text-display font-semibold">
        Documentation
      </h1>
      <p data-reveal style={delay(80)} className="mt-5 max-w-2xl text-lede text-muted">
        Everything SysCleanX does, page by page. It is the same guide that ships with the source code, so it always matches
        the app.
      </p>

      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((t, i) => (
          <Link
            key={t.slug}
            href={t.href ?? docPath(t.slug)}
            prefetch={false}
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

      <p data-reveal className="mt-10 text-sm text-muted">
        Can’t find what you need?{" "}
        <Link href="/support" prefetch={false} className="text-text underline decoration-white/30 underline-offset-[3px] hover:decoration-white">
          Get support
        </Link>
        .
      </p>
    </div>
  );
}
