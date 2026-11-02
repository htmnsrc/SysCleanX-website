import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DocsNav } from "@/components/docs/docs-nav";
import { DocsOutline } from "@/components/docs/docs-outline";
import { TopicIcon } from "@/components/docs/topic-icon";
import { docPage, docPath, pages } from "@/lib/docs";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return pages.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const topic = pages.find((t) => t.slug === slug);
  return topic ? pageMeta({ title: topic.title, description: topic.summary, path: docPath(slug) }) : {};
}

export default async function DocPage({ params }: Props) {
  const { slug } = await params;
  const topic = pages.find((t) => t.slug === slug);
  if (!topic) notFound();
  const { html, headings } = docPage(topic);
  const index = pages.indexOf(topic);
  const previous = pages[index - 1];
  const next = pages[index + 1];

  return (
    <div className="container-page mb-28 pt-[calc(var(--nav-height)+40px)] md:pt-[calc(var(--nav-height)+64px)]">
      <div className="grid gap-8 lg:grid-cols-[210px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)_190px] xl:gap-14">
        <aside className="lg:sticky lg:top-[calc(var(--nav-height)+32px)] lg:self-start">
          <DocsNav current={slug} />
        </aside>

        <article className="min-w-0">
          <div data-reveal className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-control border border-line bg-white/[0.03] text-white/85">
              <TopicIcon slug={slug} className="size-5" />
            </span>
            <Link href="/docs" className="text-sm text-muted transition-colors hover:text-text">
              Documentation
            </Link>
          </div>
          <h1 data-reveal className="mt-5 text-headline font-semibold">
            {topic.title}
          </h1>
          <p data-reveal className="mt-4 max-w-2xl text-lede text-muted">
            {topic.summary}
          </p>
          <div data-reveal className="prose-site prose-docs mt-10 max-w-3xl" dangerouslySetInnerHTML={{ __html: html }} />

          <nav aria-label="More documentation" className="mt-16 grid gap-3 sm:grid-cols-2">
            {previous ? (
              <Link href={docPath(previous.slug)} rel="prev" className="group card flex flex-col p-5 transition-colors hover:border-line-strong">
                <span className="flex items-center gap-1.5 text-xs text-faint">
                  <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" /> Previous
                </span>
                <span className="mt-1.5 font-medium">{previous.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={docPath(next.slug)} rel="next" className="group card flex flex-col items-end p-5 text-right transition-colors hover:border-line-strong">
                <span className="flex items-center gap-1.5 text-xs text-faint">
                  Next <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="mt-1.5 font-medium">{next.title}</span>
              </Link>
            )}
          </nav>

          <p className="mt-10 text-sm text-faint">
            This page is the app’s README.{" "}
            <a href={`${site.repo}#readme`} className="inline-flex items-center gap-1 text-muted underline decoration-white/20 underline-offset-[3px] hover:text-text">
              View it on GitHub <ArrowUpRight className="size-3.5" />
            </a>
          </p>
        </article>

        <aside className="hidden xl:sticky xl:top-[calc(var(--nav-height)+32px)] xl:block xl:self-start">
          <DocsOutline headings={headings} />
        </aside>
      </div>
    </div>
  );
}
