import Link from "next/link";
import { DocsSearch } from "@/components/docs/docs-search";
import { docsIndex } from "@/lib/docs";
import { pageMeta } from "@/lib/meta";
import { delay } from "@/lib/style";

export const metadata = pageMeta({
  title: "Documentation",
  description: "How to use SysCleanX: cleaning, uninstalling, startup, tools, safety and settings.",
  path: "/docs",
});

export default function DocsIndex() {
  const entries = docsIndex();

  return (
    <div className="container-page mb-28 pt-[calc(var(--nav-height)+56px)] md:pt-[calc(var(--nav-height)+80px)]">
      <h1 data-reveal className="text-display font-semibold">
        Documentation
      </h1>
      <p data-reveal style={delay(80)} className="mt-5 max-w-2xl text-lede text-muted">
        Everything SysCleanX does, page by page. It is the same guide that ships with the source code, so it always matches
        the app.
      </p>

      <DocsSearch entries={entries} />

      <p data-reveal className="mt-10 text-sm text-muted">
        Can’t find what you need?{" "}
        <Link href="/support" className="text-text underline decoration-white/30 underline-offset-[3px] hover:decoration-white">
          Get support
        </Link>
        .
      </p>
    </div>
  );
}
