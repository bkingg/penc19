import type { Metadata } from "next";
import type { Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import VisitSection from "@/components/sections/VisitSection";
import SupportSection from "@/components/sections/SupportSection";

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const v = getDict(lang).visit;
  return { title: v.title, description: v.lead };
}

export default async function VisitPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const v = getDict(lang).visit;
  return (
    <>
      <VisitSection lang={lang} headingLevel={1} />
      <section className="band bx" id="questions" aria-labelledby="faq-h">
        <div className="wrap" style={{ maxWidth: 900 }}>
          <h2 id="faq-h">{v.faqTitle}</h2>
          <div className="faq">
            {v.faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <SupportSection lang={lang} />
    </>
  );
}
