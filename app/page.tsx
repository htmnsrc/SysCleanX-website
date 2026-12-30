import type { Metadata } from "next";
import { Cleans } from "@/components/home/cleans";
import { Faq, QUESTIONS } from "@/components/home/faq";
import { Essentials, Tools } from "@/components/home/features";
import { FinalCta } from "@/components/home/final-cta";
import { Hero } from "@/components/home/hero";
import { InMotion } from "@/components/home/in-motion";
import { Native } from "@/components/home/native";
import { OpenSource } from "@/components/home/open-source";
import { Safety } from "@/components/home/safety";
import { TourSection } from "@/components/home/tour-section";
import { installer, latest } from "@/lib/data";
import { formatBytes } from "@/lib/format";
import { hasFilm, site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/", types: { "application/rss+xml": "/changelog.xml" } } };

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    name: site.name,
    alternateName: ["SysCleanX Windows Cleaner", "SysCleanX PC Cleaner"],
    url: site.url,
    sameAs: [site.repo, site.discord],
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${site.url}/#software`,
    name: site.name,
    description: site.description,
    url: site.url,
    sameAs: [site.repo],
    codeRepository: site.repo,
    author: { "@type": "Person", name: site.author, url: "https://github.com/htmnsrc" },
    image: `${site.url}/opengraph-image.jpg`,
    screenshot: `${site.url}/screenshots/clean-1600.webp`,
    operatingSystem: "Windows 10, Windows 11",
    softwareRequirements: "Windows 10 or Windows 11 (64-bit)",
    applicationCategory: "UtilitiesApplication",
    softwareVersion: latest.version,
    releaseNotes: `${site.url}/changelog`,
    fileSize: formatBytes(installer.size),
    downloadUrl: installer.url,
    license: "https://opensource.org/licenses/MIT",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: QUESTIONS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  },
  ...(hasFilm()
    ? [
        {
          "@context": "https://schema.org",
          "@type": "VideoObject",
          name: "PC Cleaners Are Bloatware — So I Built One That Breaks Nothing",
          description: site.description,
          thumbnailUrl: `https://i.ytimg.com/vi/${site.film.youtube}/maxresdefault.jpg`,
          uploadDate: "2026-12-30",
          duration: "PT1M52S",
          contentUrl: `https://youtu.be/${site.film.youtube}`,
          embedUrl: `https://www.youtube-nocookie.com/embed/${site.film.youtube}`,
        },
      ]
    : []),
];

export default function Home() {
  return (
    <>
      <Hero />
      <Essentials />
      <Tools />
      <Safety />
      <InMotion />
      <TourSection />
      <Cleans />
      <Native />
      <Faq />
      <OpenSource />
      <FinalCta />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
