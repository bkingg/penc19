import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { isValidSignature, SIGNATURE_HEADER_NAME } from "@sanity/webhook";

/**
 * Sanity webhook: refreshes the site as soon as content is published,
 * instead of within the minute.
 *
 * Set up in sanity.io/manage → API → Webhooks:
 *   URL:     https://<site>/api/sanity/revalidate
 *   Trigger: create, update, delete
 *   Filter:  _type in ["event", "mediaItem", "textPage", "page", "settings", "homePage", "worksPage", "visitPage", "galleryPage", "supportPage", "collabPage"]
 *   Projection: {_type}
 *   Secret:  the same SANITY_WEBHOOK_SECRET
 */
const TAGS: Record<string, string> = {
  event: "event",
  mediaItem: "mediaItem",
  textPage: "textPage",
  page: "page",
  settings: "siteContent",
  homePage: "siteContent",
  worksPage: "siteContent",
  visitPage: "siteContent",
  galleryPage: "siteContent",
  supportPage: "siteContent",
  collabPage: "siteContent",
};

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get(SIGNATURE_HEADER_NAME) || "";
  const secret = process.env.SANITY_WEBHOOK_SECRET;
  if (!secret || !(await isValidSignature(body, signature, secret))) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }
  let type: string | undefined;
  try {
    type = (JSON.parse(body) as { _type?: string })._type;
  } catch {
    return NextResponse.json({ error: "bad body" }, { status: 400 });
  }
  const tag = type && TAGS[type];
  if (!tag) return NextResponse.json({ ok: true, skipped: true });
  revalidateTag(tag);
  return NextResponse.json({ ok: true, revalidated: tag });
}
