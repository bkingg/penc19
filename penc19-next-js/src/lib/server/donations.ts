import "server-only";
import { writeClient } from "@/sanity/client";
import { GIVE } from "@/lib/site";
import { esc, galleryInbox, layout, rows, sendMail } from "./mail";
import { confirmInvoice } from "./paydunya";
import { captureOrder } from "./paypal";

export type Provider = "paydunya" | "paypal";
export type DonationStatus = "pending" | "completed" | "failed";

/** One document per payment, so repeated notifications never duplicate it. */
export const donationId = (provider: Provider, token: string) =>
  `inbox.donation.${provider}-${token.replace(/[^A-Za-z0-9_-]/g, "")}`;

type Donation = {
  _id: string;
  status: DonationStatus;
  amount: number;
  method: string;
  eur?: string;
  siteLanguage?: string;
  acknowledged?: boolean;
};

export const formatFcfa = (n: number, lang = "fr") =>
  `${new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-GB").format(n)} FCFA`;

export const toEur = (xof: number) => (xof / GIVE.eurPeg).toFixed(2);

/**
 * Check a payment with its provider and record the result. Safe to call any
 * number of times (return page, provider notification, "check again").
 */
export async function verifyDonation(provider: Provider, token: string) {
  const sanity = writeClient();
  const id = donationId(provider, token);
  const doc = await sanity.getDocument<Donation>(id);
  if (!doc) return { status: "failed" as DonationStatus, amount: 0, method: "" };
  if (doc.status === "completed") return { status: doc.status, amount: doc.amount, method: doc.method };

  let status: DonationStatus;
  let email: string | undefined;
  if (provider === "paydunya") {
    const r = await confirmInvoice(token);
    // Only trust the amount PayDunya reports, and only if it matches.
    status = r.status === "completed" && r.amount && r.amount !== doc.amount ? "failed" : r.status;
    email = r.email;
  } else {
    const r = await captureOrder(token);
    status = r.status;
    email = r.email;
  }

  if (status !== doc.status) {
    await sanity
      .patch(id)
      .set({ status, ...(email ? { payerEmail: email } : {}), ...(status === "completed" ? { completedAt: new Date().toISOString() } : {}) })
      .commit();
  }

  if (status === "completed") {
    // Claim the acknowledgement first (only succeeds if nobody changed the
    // document since we read it), so concurrent checks can't both send it.
    const fresh = await sanity.getDocument<Donation & { _rev: string }>(id);
    if (fresh && !fresh.acknowledged) {
      const claimed = await sanity
        .patch(id)
        .ifRevisionId(fresh._rev)
        .set({ acknowledged: true })
        .commit()
        .then(() => true)
        .catch(() => false);
      if (claimed) await acknowledge({ ...doc, status }, email);
    }
  }

  return { status, amount: doc.amount, method: doc.method };
}

async function acknowledge(doc: Donation, email?: string) {
  const fr = doc.siteLanguage !== "en";
  const amount = formatFcfa(doc.amount, doc.siteLanguage);
  const methodLabel = doc.method === "paypal" ? "PayPal" : doc.method === "wave" ? "Wave" : "Orange Money";
  await Promise.all([
    email
      ? sendMail({
          to: email,
          subject: fr ? "Merci pour votre contribution" : "Thank you for your contribution",
          html: layout(
            fr ? "Merci pour votre contribution" : "Thank you for your contribution",
            `${rows([
              [fr ? "Montant" : "Amount", doc.eur ? `${amount} (${doc.eur} €)` : amount],
              [fr ? "Moyen de paiement" : "Payment method", methodLabel],
              [fr ? "Bénéficiaire" : "Beneficiary", "Atelier Pénc 1.9"],
            ])}<p>${esc(
              fr
                ? "Votre contribution aide à faire vivre l'atelier, la galerie, la bibliothèque, les résidences d'artistes et les jardins. La visite reste gratuite."
                : "Your contribution helps keep the studio, gallery, library, artists' residencies and gardens alive. The visit stays free.",
            )}</p>`,
          ),
        })
      : Promise.resolve(false),
    sendMail({
      to: galleryInbox(),
      subject: `Contribution reçue · ${amount} · ${methodLabel}`,
      html: layout("Contribution reçue", rows([["Montant", amount], ["Euros", doc.eur], ["Moyen", methodLabel], ["E-mail", email]])),
    }),
  ]);
}
