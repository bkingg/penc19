import { NextResponse } from "next/server";
import { z } from "zod";
import { longDay, todayInDakar } from "@/lib/dates";
import { eventCounterId, privateId, reference, reserveAndCreate } from "@/lib/server/booking";
import { esc, galleryInbox, layout, rows, sendMail } from "@/lib/server/mail";
import { fail, parse, zEmail, zHoneypot, zLang, zName, zPhone, zText } from "@/lib/server/validate";
import { getDict } from "@/lib/dictionaries";

const schema = z.object({
  eventId: z.string().min(1).max(100),
  people: z.coerce.number().int().min(1).max(20),
  name: zName,
  email: zEmail,
  phone: zPhone,
  message: zText(2000),
  lang: zLang,
  website: zHoneypot,
});

export async function POST(req: Request) {
  const { data, error } = await parse(req, schema);
  if (error) return error;
  const d = getDict(data.lang);
  const today = todayInDakar();
  let ev = { title: "", date: "", time: "", access: "free" };
  let ref = "";

  const result = await reserveAndCreate({
    targetId: data.eventId,
    counterId: eventCounterId(data.eventId),
    people: data.people,
    unlimitedWithoutCapacity: true,
    check: (t) => {
      if (t._type !== "event" || String(t._id).startsWith("drafts.")) return "not_found";
      if (String(t.startDate) < today) return "closed";
      return null;
    },
    doc: (t) => {
      ev = { title: String(t.title), date: String(t.startDate), time: String(t.time ?? ""), access: String(t.access ?? "free") };
      ref = reference("EVT", ev.date);
      return {
        _id: privateId("eventRegistration"),
        _type: "eventRegistration",
        reference: ref,
        event: { _type: "reference", _ref: data.eventId },
        eventTitle: ev.title,
        date: ev.date,
        access: ev.access,
        people: data.people,
        name: data.name,
        email: data.email,
        phone: data.phone,
        message: data.message,
        siteLanguage: data.lang,
        status: "pending",
        notifiedStatus: "pending",
        submittedAt: new Date().toISOString(),
      };
    },
  }).catch((err) => {
    console.error("[event registration]", err);
    return { error: "server" };
  });

  if (result.error === "full") return fail("full", 409);
  if (result.error === "closed" || result.error === "not_found") return fail("closed", 409);
  if (result.error) return fail("server", 500);

  const when = `${longDay(data.lang, ev.date)}${ev.time ? ` · ${ev.time}` : ""}`;
  const access = ev.access as "free" | "paid" | "premium";

  await Promise.all([
    sendMail({
      to: data.email,
      subject: `${d.programme.detail.okTitle} · ${ev.title} · ${ref}`,
      html: layout(
        esc(d.programme.detail.okTitle),
        `${rows([
          [data.lang === "fr" ? "Référence" : "Reference", ref],
          [d.programme.detail.when, `${ev.title}, ${when}`],
          [d.visit.form.people, data.people],
        ])}<p>${esc(d.programme.detail.formNote[access] ?? "")}</p>`,
      ),
    }),
    sendMail({
      to: galleryInbox(),
      replyTo: data.email,
      subject: `Inscription · ${ev.title} · ${ref}`,
      html: layout(
        "Nouvelle inscription à un événement",
        `${rows([
          ["Référence", ref],
          ["Événement", `${ev.title}, ${when}`],
          ["Accès", access],
          ["Personnes", data.people],
          ["Nom", data.name],
          ["E-mail", data.email],
          ["Téléphone", data.phone],
          ["Message", data.message],
        ])}<p>Confirmez ou refusez l'inscription dans le Studio, rubrique « Inscriptions ».</p>`,
      ),
    }),
  ]);

  return NextResponse.json({ ref });
}
