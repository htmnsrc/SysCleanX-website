import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export const metadata = pageMeta({
  title: "Terms",
  description: "The terms for using SysCleanX and this website, in plain words.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="container-page mb-28 pt-[calc(var(--nav-height)+56px)] md:pt-[calc(var(--nav-height)+80px)]">
      <div className="max-w-2xl">
        <h1 className="text-headline font-semibold">Terms</h1>
        <p className="mt-3 text-sm text-faint">Last updated November 2, 2026</p>
        <div className="prose-site mt-10">
          <p>These are the terms for using SysCleanX and this website, in plain words.</p>

          <h2>License</h2>
          <p>
            SysCleanX is free and open source under the <a href={site.license}>MIT license</a>. You may use, copy, change and
            share it, including commercially, as long as the license notice comes along. The license text is the final word.
          </p>

          <h2>No warranty</h2>
          <p>
            SysCleanX is provided “as is”, without warranty of any kind, as the MIT license says. It deletes files: it is built to
            be careful, keeps a log of everything and moves what you choose yourself to the Recycle Bin, but you use it at your own
            risk. Keep backups of what matters, and leave “Create a restore point first” switched on.
          </p>

          <h2>This website</h2>
          <p>
            This site describes SysCleanX. Downloads come from GitHub, and links to other sites are there for convenience; those
            sites have their own terms. See the <a href="/privacy">privacy page</a> for what this site does and doesn’t collect.
          </p>

          <h2>Name and icon</h2>
          <p>
            The SysCleanX name and icon identify this project. Please don’t use them in a way that suggests your product is
            SysCleanX or is endorsed by it.
          </p>

          <h2>Other names</h2>
          <p>
            Windows and Microsoft are trademarks of the Microsoft group of companies. SysCleanX is not affiliated with Microsoft.
            Other product names on this site belong to their owners and are used only to describe what SysCleanX cleans.
          </p>

          <h2>Changes</h2>
          <p>These terms may change; the date at the top says when they last did.</p>

          <h2>Contact</h2>
          <p>
            Ask on <a href={site.discord}>Discord</a> or open an issue on <a href={site.issues}>GitHub</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
