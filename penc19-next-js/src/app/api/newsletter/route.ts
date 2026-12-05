import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { z } from "zod";
import { writeClient } from "@/sanity/client";
import { fail, parse, zEmail, zHoneypot, zLang } from "@/lib/server/validate";

const schema = z.object({ email: zEmail, lang: zLang, website: zHoneypot });

/** Newsletter sign-up. One document per address, so signing up twice changes nothing. */
export async function POST(req: Request) {
  const { data, error } = await parse(req, schema);
  if (error) return error;
  const id = `inbox.newsletter.${createHash("sha256").update(data.email).digest("hex").slice(0, 32)}`;
  try {
    await writeClient().createIfNotExists({
      _id: id,
      _type: "newsletterSubscriber",
      email: data.email,
      siteLanguage: data.lang,
      subscribedAt: new Date().toISOString(),
      status: "subscribed",
    });
  } catch (err) {
    console.error("[newsletter]", err);
    return fail("server", 500);
  }
  return NextResponse.json({ ok: true });
}
