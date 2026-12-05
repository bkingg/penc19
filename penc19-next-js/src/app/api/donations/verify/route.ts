import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyDonation } from "@/lib/server/donations";
import { fail, parse } from "@/lib/server/validate";

const schema = z.object({
  provider: z.enum(["paydunya", "paypal"]),
  token: z.string().min(4).max(120),
});

/** Called by the thank-you page. The provider is asked directly; the browser's word is never taken. */
export async function POST(req: Request) {
  const { data, error } = await parse(req, schema);
  if (error) return error;
  try {
    const r = await verifyDonation(data.provider, data.token);
    return NextResponse.json(r, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[donation verify]", err);
    return fail("server", 502);
  }
}
