import type { Metadata } from "next";
import type { Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import PaymentResult from "@/components/PaymentResult";

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDict(lang).support.thanks.title, robots: { index: false } };
}

/** Return page after PayDunya or PayPal. The status is checked with the provider, not taken from the address. */
export default async function ThanksPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Lang }>;
  searchParams: Promise<{ provider?: string; token?: string }>;
}) {
  const { lang } = await params;
  const { provider, token } = await searchParams;
  return (
    <section className="band bx">
      <div className="wrap thanks">
        <PaymentResult lang={lang} provider={provider === "paypal" ? "paypal" : "paydunya"} token={token || ""} />
      </div>
    </section>
  );
}
