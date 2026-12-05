import { NextResponse } from "next/server";
import { z } from "zod";
import { addDays, longDay, todayInDakar } from "@/lib/dates";
import { VISIT } from "@/lib/site";
import { privateId, reference, reserveAndCreate } from "@/lib/server/booking";
import { esc, galleryInbox, layout, rows, sendMail } from "@/lib/server/mail";
import { fail, parse, zEmail, zHoneypot, zLang, zName, zPhone } from "@/lib/server/validate";
import { getDict } from "@/lib/dictionaries";

const schema = z.object({
  slotId: z.string().min(1).max(100),
  people: z.coerce.number().int().min(1).max(VISIT.maxGroup),
  visitLanguage: z.enum(["fr", "wo", "en"]),
  name: zName,
  email: zEmail,
  phone: zPhone,
  lang: zLang,
  website: zHoneypot,
});

export async function POST(req: Request) {
  const { data, error } = await parse(req, schema);
  if (error) return error;
  const d = getDict(data.lang);

  const today = todayInDakar();
  let slot = { date: "", time: "" };
  let ref = "";

  const result = await reserveAndCreate({
    targetId: data.slotId,
    people: data.people,
    check: (t) => {
      if (t._type !== "visitSlot") return "not_found";
      if (t.status !== "open") return "closed";
      const date = String(t.date);
      if (date <= today || date > addDays(today, 60)) return "closed";
      return null;
    },
    doc: (t) => {
      slot = { date: String(t.date), time: String(t.time) };
      ref = reference("DMD", slot.date);
      return {
        _id: privateId("visitRequest"),
        _type: "visitRequest",
        reference: ref,
        slot: { _type: "reference", _ref: data.slotId },
        date: slot.date,
        time: slot.time,
        people: data.people,
        visitLanguage: data.visitLanguage,
        name: data.name,
        email: data.email,
        phone: data.phone,
        siteLanguage: data.lang,
        status: "pending",
        notifiedStatus: "pending",
        submittedAt: new Date().toISOString(),
      };
    },
  }).catch((err) => {
    console.error("[visit request]", err);
    return { error: "server" };
  });

  if (result.error === "full") return fail("full", 409);
  if (result.error === "closed" || result.error === "not_found") return fail("closed", 409);
  if (result.error) return fail("server", 500);

  const when = `${longDay(data.lang, slot.date)} · ${slot.time}`;
  const visitLang = d.visit.form.langs.find(([v]) => v === data.visitLanguage)?.[2] ?? data.visitLanguage;
  const summary: [string, unknown][] = [
    [data.lang === "fr" ? "Référence" : "Reference", ref],
    [data.lang === "fr" ? "Date" : "Date", when],
    [d.visit.form.people, data.people],
    [d.visit.form.language, visitLang],
  ];

  // Acknowledgement to the visitor, and a notice to the gallery.
  await Promise.all([
    sendMail({
      to: data.email,
      subject: data.lang === "fr" ? `Demande de visite reçue · ${ref}` : `Visit request received · ${ref}`,
      html: layout(
        esc(d.visit.form.okTitle),
        `<p style="display:inline-block;background:#f6c21c;padding:4px 10px;font-weight:700">${esc(d.visit.form.pending)}</p>${rows(summary)}<p>${esc(d.visit.form.okText)}</p>`,
      ),
    }),
    sendMail({
      to: galleryInbox(),
      replyTo: data.email,
      subject: `Nouvelle demande de visite · ${ref} · ${when}`,
      html: layout(
        "Nouvelle demande de visite",
        `${rows([
          ["Référence", ref],
          ["Créneau", when],
          ["Personnes", data.people],
          ["Langue", visitLang],
          ["Nom", data.name],
          ["E-mail", data.email],
          ["Téléphone", data.phone],
        ])}<p>Confirmez ou refusez la demande dans le Studio, rubrique « Visites ».</p>`,
      ),
    }),
  ]);

  return NextResponse.json({ ref });
}
