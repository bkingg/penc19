import { NextResponse } from "next/server";
import { validIpnHash } from "@/lib/server/paydunya";
import { verifyDonation } from "@/lib/server/donations";

/**
 * PayDunya's server-to-server notification (IPN). It is checked against the
 * master-key hash, then the invoice status is fetched from PayDunya itself.
 */
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const hash = form?.get("data[hash]")?.toString();
  const token = form?.get("data[invoice][token]")?.toString();

  if (!validIpnHash(hash) || !token) {
    return NextResponse.json({ error: "invalid" }, { status: 401 });
  }
  try {
    await verifyDonation("paydunya", token);
  } catch (err) {
    console.error("[paydunya ipn]", err);
    return NextResponse.json({ error: "retry" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
