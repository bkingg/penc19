import { NextResponse } from "next/server";
import { z } from "zod";
import { GIVE, siteUrl } from "@/lib/site";
import { writeClient } from "@/sanity/client";
import { createInvoice } from "@/lib/server/paydunya";
import { createOrder } from "@/lib/server/paypal";
import { donationId, toEur } from "@/lib/server/donations";
import { fail, parse, zLang } from "@/lib/server/validate";

const schema = z.object({
  amount: z.coerce.number().int().min(GIVE.min).max(GIVE.max),
  method: z.enum(["wave", "orange-money", "paypal"]),
  lang: zLang,
});

/** Start a contribution: create the payment with the provider, record it as pending, return the payment page URL. */
export async function POST(req: Request) {
  const { data, error } = await parse(req, schema);
  if (error) return error;

  const base = siteUrl();
  const returnBase = `${base}/${data.lang}/soutenir/merci`;
  const cancelUrl = `${base}/${data.lang}/soutenir?annule=1#contribuer`;
  const description = data.lang === "fr" ? "Contribution à Atelier Pénc 1.9" : "Contribution to Atelier Pénc 1.9";

  try {
    let provider: "paydunya" | "paypal";
    let token: string;
    let url: string;
    let eur: string | undefined;

    if (data.method === "paypal") {
      provider = "paypal";
      eur = toEur(data.amount);
      const order = await createOrder({
        eur,
        description,
        returnUrl: `${returnBase}?provider=paypal`,
        cancelUrl,
        locale: data.lang === "fr" ? "fr-FR" : "en-GB",
      });
      token = order.id;
      url = order.url;
    } else {
      provider = "paydunya";
      const invoice = await createInvoice({
        amount: data.amount,
        description,
        channel: data.method,
        returnUrl: `${returnBase}?provider=paydunya`,
        cancelUrl,
        callbackUrl: `${base}/api/paydunya/ipn`,
      });
      token = invoice.token;
      url = invoice.url;
    }

    await writeClient().createIfNotExists({
      _id: donationId(provider, token),
      _type: "donation",
      provider,
      providerToken: token,
      method: data.method,
      amount: data.amount,
      eur,
      currency: "XOF",
      status: "pending",
      siteLanguage: data.lang,
      startedAt: new Date().toISOString(),
    });

    return NextResponse.json({ url });
  } catch (err) {
    console.error("[donation start]", err);
    return fail("server", 502);
  }
}
