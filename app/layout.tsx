import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { RevealObserver } from "@/components/reveal-observer";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { repo } from "@/lib/data";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.author }],
  keywords: [
    "SysCleanX",
    "SysCleanX Windows",
    "PC cleaner",
    "Windows cleaner",
    "junk file cleaner",
    "Windows services manager",
    "Windows debloater",
    "uninstaller",
    "debloat Windows",
    "startup manager",
    "disk usage",
    "duplicate finder",
    "CCleaner alternative",
    "open source",
    "Windows 11",
    "Windows 10",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: { type: "website", siteName: site.name, title: site.title, description: site.description, locale: "en_US" },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
  formatDetection: { telephone: false, email: false, address: false },
  // Proves to Google Search Console that this site is ours. Keep it, or Search Console loses access.
  verification: { google: "FVIfvcnZYLY8nTYuMhpj1VEY-99YNjcGpHXxGRoYfsw" },
};

export const viewport: Viewport = {
  themeColor: "#0a0b0e",
  colorScheme: "dark",
};

// Runs before the first paint so scroll reveals never flash and non-Windows
// platform notices occupy their exact height before hydration (0 CLS).
const bootScript = `(()=>{var d=document.documentElement;d.classList.add('js');var s=((navigator.userAgentData&&navigator.userAgentData.platform)||navigator.userAgent||'').toLowerCase();var p=/iphone|ipad|ipod/.test(s)?'ios':/android/.test(s)?'android':/cros|chrome os/.test(s)?'chromeos':/mac/.test(s)?'macos':/win/.test(s)?'':/linux|x11/.test(s)?'linux':'';if(p)d.dataset.nonwin=p;})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-control focus:bg-white focus:px-4 focus:py-2 focus:text-ink"
        >
          Skip to content
        </a>
        <SiteNav stars={repo.stars} />
        <main id="main">{children}</main>
        <SiteFooter />
        <RevealObserver />
      </body>
    </html>
  );
}
