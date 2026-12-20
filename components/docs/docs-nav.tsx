import { ArrowUpRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { docPath, topics } from "@/lib/docs";

function TopicLinks({ current }: { current: string }) {
  return (
    <ul className="space-y-0.5">
      {topics.map((t) => (
        <li key={t.slug}>
          {t.href ? (
            <Link href={t.href} prefetch={false} className="flex items-center justify-between rounded-[10px] px-3 py-2 text-sm text-muted transition-colors hover:bg-white/[0.04] hover:text-text">
              {t.title}
              <ArrowUpRight className="size-3.5 opacity-60" />
            </Link>
          ) : (
            <Link
              href={docPath(t.slug)}
              prefetch={false}
              aria-current={t.slug === current ? "page" : undefined}
              className={`block rounded-[10px] px-3 py-2 text-sm transition-colors ${
                t.slug === current ? "bg-white/[0.07] text-text" : "text-muted hover:bg-white/[0.04] hover:text-text"
              }`}
            >
              {t.title}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Every topic: a sidebar on a wide screen, a list that opens on a small one. */
export function DocsNav({ current }: { current: string }) {
  return (
    <>
      <nav aria-label="Documentation" className="hidden lg:block">
        <Link href="/docs" prefetch={false} className="mb-3 block px-3 text-sm font-medium text-text">
          Documentation
        </Link>
        <TopicLinks current={current} />
      </nav>
      <details className="group card px-4 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
          Documentation topics
          <ChevronDown className="size-4 text-muted transition-transform duration-300 group-open:rotate-180" />
        </summary>
        <div className="pb-3">
          <TopicLinks current={current} />
        </div>
      </details>
    </>
  );
}
