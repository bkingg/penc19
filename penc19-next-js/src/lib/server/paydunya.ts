import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

/**
 * PayDunya checkout (Wave, Orange Money). Keeps the environment variable names
 * the project already used.
 */
function config() {
  const prod = process.env.PAYDUNYA_MODE === "production";
  return {
    baseUrl:
      (prod ? process.env.PAYDUNYA_PROD_URL : process.env.PAYDUNYA_SANDBOX_URL) ||
      (prod ? "https://app.paydunya.com/api/v1" : "https://app.paydunya.com/sandbox-api/v1"),
    masterKey: process.env.PAYDUNYA_MASTER_KEY || "",
    privateKey: (prod ? process.env.PAYDUNYA_PROD_PRIVATE_KEY : process.env.PAYDUNYA_SANDBOX_PRIVATE_KEY) || "",
    token: (prod ? process.env.PAYDUNYA_PROD_TOKEN : process.env.PAYDUNYA_SANDBOX_TOKEN) || "",
  };
}

function headers() {
  const c = config();
  if (!c.masterKey || !c.privateKey || !c.token) throw new Error("PayDunya keys are not set");
  return {
    "Content-Type": "application/json",
    "PAYDUNYA-MASTER-KEY": c.masterKey,
    "PAYDUNYA-PRIVATE-KEY": c.privateKey,
    "PAYDUNYA-TOKEN": c.token,
  };
}

/** PayDunya channel names for the methods offered on the site. */
export const PAYDUNYA_CHANNELS = {
  wave: "wave-senegal",
  "orange-money": "orange-money-senegal",
} as const;

export async function createInvoice(opts: {
  amount: number;
  description: string;
  channel: keyof typeof PAYDUNYA_CHANNELS;
  returnUrl: string;
  cancelUrl: string;
  callbackUrl: string;
}) {
  const res = await fetch(`${config().baseUrl}/checkout-invoice/create`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      invoice: { total_amount: opts.amount, description: opts.description, channels: [PAYDUNYA_CHANNELS[opts.channel]] },
      store: { name: "Atelier Pénc 1.9", tagline: "Île de Ngor, Dakar", website_url: process.env.NEXT_PUBLIC_SITE_URL },
      actions: { cancel_url: opts.cancelUrl, return_url: opts.returnUrl, callback_url: opts.callbackUrl },
    }),
    cache: "no-store",
  });
  const data = await res.json();
  if (data.response_code !== "00") throw new Error(`PayDunya: ${data.response_text || res.status}`);
  return { url: data.response_text as string, token: data.token as string };
}

export type InvoiceStatus = "completed" | "pending" | "failed";

/** Ask PayDunya for the real status of an invoice (never trust the browser). */
export async function confirmInvoice(token: string) {
  const res = await fetch(`${config().baseUrl}/checkout-invoice/confirm/${encodeURIComponent(token)}`, {
    headers: headers(),
    cache: "no-store",
  });
  const data = await res.json();
  const raw = String(data.status || "").toLowerCase();
  const status: InvoiceStatus = raw === "completed" ? "completed" : raw === "pending" ? "pending" : "failed";
  return {
    status,
    amount: Number(data.invoice?.total_amount ?? data.total_amount ?? 0),
    email: (data.customer?.email as string | undefined) || undefined,
    name: (data.customer?.name as string | undefined) || undefined,
  };
}

/** PayDunya signs its notifications with SHA-512 of the master key. */
export function validIpnHash(hash: string | null | undefined) {
  const key = config().masterKey;
  if (!hash || !key) return false;
  const expected = Buffer.from(createHash("sha512").update(key).digest("hex"));
  const given = Buffer.from(hash.toLowerCase());
  return expected.length === given.length && timingSafeEqual(expected, given);
}
