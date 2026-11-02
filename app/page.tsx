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
import { site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/", types: { "application/rss+xml": "/changelog.xml" } } };

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: site.name,
    description: site.description,
    url: site.url,
    operatingSystem: "Windows 10, Windows 11",
    applicationCategory: "UtilitiesApplication",
    softwareVersion: latest.version,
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
