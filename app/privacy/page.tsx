import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import { hasFilm, site } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Privacy",
  description: "SysCleanX collects nothing: no telemetry in the app, no cookies or analytics on this website.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="container-page mb-28 pt-[calc(var(--nav-height)+56px)] md:pt-[calc(var(--nav-height)+80px)]">
      <div className="max-w-2xl">
        <h1 className="text-headline font-semibold">
          We collect nothing. <span className="text-quiet">Here’s the detail.</span>
        </h1>
        <div className="prose-site mt-10">
          <h2>The app</h2>
          <p>
            SysCleanX runs locally on your PC and is offline by default. It has no telemetry, no analytics, no account and no
            background service. What it finds and what it cleans never leaves your computer.
          </p>
          <p>
            If you click <strong>Check for updates</strong> in Settings (or explicitly enable checking on app startup, which
            is off by default), SysCleanX makes a single request to GitHub Releases (<code>api.github.com</code>) with a
            generic <code>SysCleanX/&lt;version&gt;</code> User-Agent — no hardware IDs, no personal data and no tracking.
          </p>
          <p>
            It keeps its own data on your PC only, in <code>%APPDATA%\SysCleanX</code>: your settings, cleaning logs,
            registry backups, pre-apply service snapshots (<code>backups\services</code>), tweak backups
            (<code>backups\tweaks</code>) and saved service profiles (<code>profiles</code>). Uninstalling SysCleanX asks
            whether to delete this folder.
          </p>

          <h2>This website</h2>
          <p>
            This website uses no cookies, no analytics and no trackers. To show the current number of GitHub stars,
            your browser asks GitHub for it (api.github.com, under GitHub’s privacy statement, linked below) once per visit
            {hasFilm()
              ? ". The film on the home page comes from YouTube's privacy-enhanced mode (youtube-nocookie.com), under Google's privacy policy, and only once you press play"
              : ""}
            . Nothing else is loaded from other websites. If you pick an accent colour, your browser remembers it on your
            device; it is never sent anywhere.
          </p>
          <p>
            The site is hosted on Firebase Hosting by Google, which, like any web host, processes technical information such
            as your IP address to deliver the pages. Downloads come straight from GitHub, under{" "}
            <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement">
              GitHub’s privacy statement
            </a>
            .
          </p>

          <h2>Questions</h2>
          <p>
            Ask on <a href={site.discord}>Discord</a> or open an issue on <a href={site.issues}>GitHub</a>. The app’s full
            source code is public, so you can check all of this yourself.
          </p>
        </div>
      </div>
    </div>
  );
}
