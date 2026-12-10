import { CopyButton } from "@/components/copy-button";
import { docBlocks } from "@/lib/docs";

/** Renders doc HTML with one-click copy buttons on every code block. */
export function DocsBody({ html }: { html: string }) {
  const blocks = docBlocks(html);

  return (
    <div data-reveal className="prose-site prose-docs mt-10 max-w-3xl">
      {blocks.map((block, i) =>
        block.type === "code" ? (
          <div key={i} className="group relative">
            <div dangerouslySetInnerHTML={{ __html: block.html }} />
            <div className="absolute top-2.5 right-2.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 max-sm:opacity-100">
              <CopyButton text={block.text} label="Copy code" />
            </div>
          </div>
        ) : (
          <div key={i} className="prose-site" dangerouslySetInnerHTML={{ __html: block.html }} />
        ),
      )}
    </div>
  );
}
