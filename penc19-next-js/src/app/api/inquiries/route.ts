import { NextResponse } from "next/server";
import { z } from "zod";
import { writeClient } from "@/sanity/client";
import { privateId } from "@/lib/server/booking";
import { galleryInbox, layout, rows, sendMail } from "@/lib/server/mail";
import { fail, parse, zEmail, zHoneypot, zLang, zName, zPhone, zText } from "@/lib/server/validate";

const schema = z.object({
  kind: z.enum(["contact", "collaboration"]),
  name: zName,
  email: zEmail,
  phone: zPhone,
  organisation: zText(160),
  format: zText(120),
  date: zText(120),
  audience: zText(160),
  budget: zText(120),
  message: z.string().trim().min(2).max(5000),
  lang: zLang,
  website: zHoneypot,
});

/** Contact and collaboration messages: saved for follow-up, then emailed to the gallery. */
export async function POST(req: Request) {
  const { data, error } = await parse(req, schema);
  if (error) return error;
  if (data.kind === "collaboration" && !data.format) return fail("invalid");

  try {
    await writeClient().create({
      _id: privateId("inquiry"),
      _type: "inquiry",
      kind: data.kind,
      status: "received",
      name: data.name,
      email: data.email,
      phone: data.phone,
      organisation: data.organisation,
      format: data.format,
      proposedDate: data.date,
      audience: data.audience,
      budget: data.budget,
      message: data.message,
      siteLanguage: data.lang,
      submittedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[inquiry]", err);
    return fail("server", 500);
  }

  const title = data.kind === "collaboration" ? "Nouvelle proposition de collaboration" : "Nouveau message";
  await sendMail({
    to: galleryInbox(),
    replyTo: data.email,
    subject: `${title} · ${data.organisation || data.name}`,
    html: layout(
      title,
      rows([
        ["Nom", data.name],
        ["E-mail", data.email],
        ["Téléphone", data.phone],
        ["Organisation", data.organisation],
        ["Collaboration", data.format],
        ["Date envisagée", data.date],
        ["Public", data.audience],
        ["Budget", data.budget],
        ["Message", data.message],
      ]),
    ),
  });

  return NextResponse.json({ ok: true });
}
