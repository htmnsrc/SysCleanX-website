import { Art } from "@/components/art";

/**
 * The hero's backdrop: panes of frosted glass in a dark room (scripts/art.mjs). It is a
 * still picture: the light comes up once as the page opens, and nothing else moves it.
 */
export function Sky({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`overflow-hidden ${className}`}>
      <Art
        name="hero"
        priority
        sizes="max(100vw, 1500px)"
        className="sky-in absolute inset-0 size-full object-cover object-[50%_0%] max-sm:object-[78%_0%]"
      />
    </div>
  );
}
