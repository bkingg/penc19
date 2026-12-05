import "server-only";

/** PayPal Orders v2: cards and PayPal accounts, charged in euros. */
function base() {
  return process.env.PAYPAL_MODE === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
}

async function accessToken() {
  const id = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;
  if (!id || !secret) throw new Error("PayPal keys are not set");
  const res = await fetch(`${base()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`PayPal auth failed: ${res.status}`);
  return (await res.json()).access_token as string;
}

async function call(path: string, init: RequestInit & { requestId?: string } = {}) {
  const token = await accessToken();
  const res = await fetch(`${base()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init.requestId ? { "PayPal-Request-Id": init.requestId } : {}),
    },
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export async function createOrder(opts: {
  eur: string;
  description: string;
  returnUrl: string;
  cancelUrl: string;
  locale: string;
}) {
  const { ok, data } = await call("/v2/checkout/orders", {
    method: "POST",
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [{ amount: { currency_code: "EUR", value: opts.eur }, description: opts.description }],
      payment_source: {
        paypal: {
          experience_context: {
            brand_name: "Atelier Pénc 1.9",
            locale: opts.locale,
            shipping_preference: "NO_SHIPPING",
            user_action: "PAY_NOW",
            return_url: opts.returnUrl,
            cancel_url: opts.cancelUrl,
          },
        },
      },
    }),
  });
  if (!ok) throw new Error(`PayPal order failed: ${JSON.stringify(data).slice(0, 300)}`);
  const link = (data.links as { rel: string; href: string }[]).find((l) => l.rel === "payer-action" || l.rel === "approve");
  if (!link) throw new Error("PayPal order has no approval link");
  return { id: data.id as string, url: link.href };
}

/**
 * Capture an approved order, or read its status if it was already captured.
 * Idempotent: the PayPal-Request-Id stops a double capture.
 */
export async function captureOrder(id: string) {
  const path = `/v2/checkout/orders/${encodeURIComponent(id)}`;
  const current = await call(path);
  if (!current.ok) return { status: "failed" as const, email: undefined };
  let order = current.data;
  if (order.status === "APPROVED") {
    const cap = await call(`${path}/capture`, { method: "POST", requestId: `capture-${id}` });
    if (cap.ok) order = cap.data;
  }
  const capture = order.purchase_units?.[0]?.payments?.captures?.[0];
  const status =
    order.status === "COMPLETED" && capture?.status === "COMPLETED"
      ? ("completed" as const)
      : order.status === "COMPLETED" || capture?.status === "PENDING" || order.status === "CREATED" || order.status === "PAYER_ACTION_REQUIRED"
        ? ("pending" as const)
        : ("failed" as const);
  return { status, email: order.payer?.email_address as string | undefined };
}
