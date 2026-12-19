import { Art } from "@/components/art";

/**
 * The hero's backdrop: a subtle Nordic twilight horizon (scripts/art.mjs). It is a
 * still picture: the light comes up once as the page opens, and nothing else moves it.
 */
export function Sky({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`overflow-hidden ${className}`}>
      <Art
        name="hero"
        priority
        sizes="max(100vw, 1500px)"
        className="sky-in absolute inset-0 size-full object-cover object-[50%_62%]"
      />
    </div>
  );
}
