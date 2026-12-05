import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { isValidLanguage, languages, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { siteUrl } from "@/lib/site";
import { getContent } from "@/lib/content";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MobileBar from "@/components/MobileBar";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });

export function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isValidLanguage(lang)) return {};
  const d = getDict(lang);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: d.meta.title, template: "%s · Pénc 1.9" },
    description: d.meta.description,
    alternates: { languages: { fr: "/fr", en: "/en" } },
    openGraph: {
      siteName: "Atelier Pénc 1.9",
      locale: lang === "fr" ? "fr_SN" : "en_GB",
      type: "website",
      images: [{ url: "/img/artiste-boubou-bleu.jpg", width: 1290, height: 860 }],
    },
    icons: { icon: [{ url: "/favicon.ico" }], apple: "/apple-touch-icon.png" },
    manifest: "/site.webmanifest",
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLanguage(lang)) notFound();
  const d = getDict(lang as Lang);
  const { site } = await getContent(lang as Lang);

  return (
    <html lang={lang} className={archivo.variable}>
      <body id="top">
        <a className="skip" href="#main">
          {d.skip}
        </a>
        <SiteHeader lang={lang} site={site} />
        <main id="main">{children}</main>
        <SiteFooter lang={lang} />
        <MobileBar lang={lang} />
        <script
          type="application/ld+json"
          // Structured data for search engines: the gallery and its location.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ArtGallery",
              name: "Atelier Pénc 1.9",
              url: siteUrl(),
              telephone: site.phoneTel,
              isAccessibleForFree: true,
              address: { "@type": "PostalAddress", streetAddress: "2ème Plage, Île de Ngor", addressLocality: "Dakar", addressCountry: "SN" },
            }),
          }}
        />
      </body>
    </html>
  );
}
