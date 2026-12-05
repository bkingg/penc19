import { NextResponse } from "next/server";
import { isValidSignature, SIGNATURE_HEADER_NAME } from "@sanity/webhook";
import QRCode from "qrcode";
import { writeClient } from "@/sanity/client";
import { longDay } from "@/lib/dates";
import { eventCounterId, releasePlaces } from "@/lib/server/booking";
import { esc, layout, rows, sendMail } from "@/lib/server/mail";
import { getDict } from "@/lib/dictionaries";
import { SITE } from "@/lib/site";
import type { Lang } from "@/lib/i18n";

/**
 * Sanity calls this when staff change a visit request or event registration.
 * It emails the visitor when the status changes and gives places back when a
 * request is declined or cancelled.
 *
 * Set up in sanity.io/manage → API → Webhooks:
 *   URL: https://<site>/api/sanity/webhook   Trigger: update
 *   Filter: _type in ["visitRequest", "eventRegistration"]
 *   Projection: {_id}   Secret: same value as SANITY_WEBHOOK_SECRET
 *   Drafts and versions: off
 */

type Req = {
  _id: string;
  _rev: string;
  _type: "visitRequest" | "eventRegistration";
  reference: string;
  status: "pending" | "confirmed" | "declined" | "cancelled" | "attended";
  notifiedStatus?: string;
  placesReleased?: boolean;
  people: number;
  name: string;
  email: string;
  date: string;
  time?: string;
  eventTitle?: string;
  visitLanguage?: string;
  siteLanguage?: Lang;
  staffNote?: string;
  slot?: { _ref: string };
  event?: { _ref: string };
};

export async function POST(req: Request) {
  const secret = process.env.SANITY_WEBHOOK_SECRET;
  const body = await req.text();
  const signature = req.headers.get(SIGNATURE_HEADER_NAME) || "";
  if (!secret || !(await isValidSignature(body, signature, secret))) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }

  let id: string;
  try {
    id = JSON.parse(body)._id;
  } catch {
    return NextResponse.json({ error: "bad body" }, { status: 400 });
  }

  const sanity = writeClient();
  const doc = await sanity.getDocument<Req>(id);
  if (!doc || (doc._type !== "visitRequest" && doc._type !== "eventRegistration")) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const freed = doc.status === "declined" || doc.status === "cancelled";
  if (freed && !doc.placesReleased) {
    const targetId = doc.slot?._ref || (doc.event?._ref ? eventCounterId(doc.event._ref) : undefined);
    // Mark first (only if unchanged), so a repeated webhook can't free the places twice.
    const claimed = await sanity
      .patch(doc._id)
      .ifRevisionId(doc._rev)
      .set({ placesReleased: true })
      .commit()
      .then(() => true)
      .catch(() => false);
    if (claimed && targetId) await releasePlaces(targetId, doc.people);
    if (!claimed) return NextResponse.json({ ok: true, retry: true });
  }

  const notify = ["confirmed", "declined", "cancelled"].includes(doc.status) && doc.notifiedStatus !== doc.status;
  if (notify) {
    const fresh = await sanity.getDocument<Req>(doc._id);
    if (!fresh || fresh.notifiedStatus === fresh.status) return NextResponse.json({ ok: true });
    const claimed = await sanity
      .patch(fresh._id)
      .ifRevisionId(fresh._rev)
      .set({ notifiedStatus: fresh.status, notifiedAt: new Date().toISOString() })
      .commit()
      .then(() => true)
      .catch(() => false);
    if (claimed) await emailVisitor(fresh);
  }

  return NextResponse.json({ ok: true });
}

async function emailVisitor(doc: Req) {
  const lang: Lang = doc.siteLanguage === "en" ? "en" : "fr";
  const fr = lang === "fr";
  const d = getDict(lang);
  const isVisit = doc._type === "visitRequest";
  const what = isVisit ? (fr ? "Visite guidée" : "Guided visit") : doc.eventTitle || "";
  const when = `${longDay(lang, doc.date)}${doc.time ? ` · ${doc.time}` : ""}`;
  const visitLang = d.visit.form.langs.find(([v]) => v === doc.visitLanguage)?.[2];
  const details = rows([
    [fr ? "Référence" : "Reference", doc.reference],
    [fr ? "Quoi" : "What", what],
    [fr ? "Quand" : "When", when],
    [d.visit.form.people, doc.people],
    [d.visit.form.language, visitLang],
  ]);
  const note = doc.staffNote ? `<p style="background:#f4f1ea;padding:12px 14px">${esc(doc.staffNote).replace(/\n/g, "<br>")}</p>` : "";

  if (doc.status === "confirmed") {
    const qr = await QRCode.toBuffer(doc.reference, { width: 320, margin: 1 });
    const access = fr
      ? `<p><b>Point de rendez-vous :</b> plage de Ngor, pour la traversée en pirogue vers la 2ème Plage de l'île. Arrivez un peu en avance.</p><p>Présentez ce code à votre guide :</p>`
      : `<p><b>Meeting point:</b> Ngor beach, for the pirogue crossing to the island's 2nd Beach. Please arrive a little early.</p><p>Show this code to your guide:</p>`;
    await sendMail({
      to: doc.email,
      subject: fr ? `Confirmé · ${what} · ${when}` : `Confirmed · ${what} · ${when}`,
      html: layout(
        fr ? `Bonjour ${esc(doc.name)}, c'est confirmé.` : `Hello ${esc(doc.name)}, you're confirmed.`,
        `${details}${note}${access}<img src="cid:qr" width="200" height="200" alt="${esc(doc.reference)}"><p>${fr ? "Une question ou un empêchement ? Appelez ou écrivez-nous sur WhatsApp" : "A question, or can't make it? Call or message us on WhatsApp"} : ${SITE.phoneDisplay}.</p>`,
      ),
      attachments: [{ filename: `${doc.reference}.png`, content: qr, cid: "qr" }],
    });
    return;
  }

  const declined = doc.status === "declined";
  await sendMail({
    to: doc.email,
    subject: fr
      ? `${declined ? "Demande non confirmée" : "Annulation"} · ${what} · ${doc.reference}`
      : `${declined ? "Request not confirmed" : "Cancelled"} · ${what} · ${doc.reference}`,
    html: layout(
      fr ? `Bonjour ${esc(doc.name)},` : `Hello ${esc(doc.name)},`,
      `<p>${
        declined
          ? fr
            ? "Nous ne pouvons malheureusement pas confirmer cette demande. N'hésitez pas à choisir un autre créneau sur le site."
            : "Unfortunately we can't confirm this request. Feel free to choose another time slot on the site."
          : fr
            ? "Votre réservation est annulée."
            : "Your booking has been cancelled."
      }</p>${details}${note}`,
    ),
  });
}
