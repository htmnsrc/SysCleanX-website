import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="container-page mb-20 flex min-h-[70svh] flex-col items-center justify-center pt-[var(--nav-height)] text-center">
      <p className="font-mono text-sm text-faint">404</p>
      <h1 className="mt-4 text-headline font-semibold">
        This page was cleaned up.
        <br />
        <span className="text-quiet">Nothing important was touched.</span>
      </h1>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="btn btn-dark">
          Back to home
        </Link>
        <Link href="/download" className="btn btn-primary">
          Download SysCleanX
        </Link>
      </div>
    </div>
  );
}
