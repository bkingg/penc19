import type { Metadata } from "next";
import type { Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import CollabSection from "@/components/sections/CollabSection";
import InquiryForm from "@/components/InquiryForm";
import WorksSection from "@/components/sections/WorksSection";
import { mediaItems } from "@/lib/data";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const c = getDict(lang).collab;
  return { title: c.title, description: c.text };
}

export default async function CollaboratePage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const c = getDict(lang).collab;
  const media = await mediaItems(lang);
  return (
    <>
      <CollabSection lang={lang} withForm />
      <section className="band bx soft">
        <div className="wrap" style={{ maxWidth: 760 }}>
          <InquiryForm lang={lang} kind="collaboration" id="proposer" title={c.formTitle} />
        </div>
      </section>
      <WorksSection lang={lang} media={media} />
    </>
  );
}
