import type { Metadata } from "next";
import Link from "next/link";
import { href, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { R } from "@/lib/routes";
import { getContent } from "@/lib/content";
import PageIntro from "@/components/PageIntro";
import InquiryForm from "@/components/InquiryForm";

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const c = getDict(lang).contact;
  return { title: c.title, description: c.intro };
}

export default async function ContactPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const c = d.contact;
  const { site: SITE } = await getContent(lang);
  return (
    <>
      <PageIntro lang={lang} title={c.title} text={c.intro} />
      <section className="band bx">
        <div className="wrap two">
          <div style={{ display: "grid", gap: 20, alignContent: "start" }}>
            <h2>{c.reach}</h2>
            <dl className="contact-list">
              <div>
                <dt>{c.address}</dt>
                <dd>
                  {SITE.address[0]}
                  <br />
                  {SITE.address[1]}
                </dd>
              </div>
              <div>
                <dt>{c.phone}</dt>
                <dd>
                  <a className="more" href={`tel:${SITE.phoneTel}`}>
                    {SITE.phoneDisplay}
                  </a>
                  <br />
                  <a href={SITE.whatsapp} target="_blank" rel="noopener">
                    {c.whatsapp}
                  </a>
                </dd>
              </div>
              {SITE.email && (
                <div>
                  <dt>E-mail</dt>
                  <dd>
                    <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
                  </dd>
                </div>
              )}
              <div>
                <dt>{c.instagram}</dt>
                <dd>
                  <a href={SITE.instagramUrl} target="_blank" rel="noopener">
                    {SITE.instagramHandle}
                  </a>
                </dd>
              </div>
            </dl>
            <p className="note">
              {c.visitNote} <Link href={href(lang, R.book)}>{d.cta.book}</Link>
            </p>
          </div>
          <InquiryForm lang={lang} kind="contact" id="ecrire" title={c.formTitle} />
        </div>
      </section>
    </>
  );
}
