import "server-only";
import nodemailer from "nodemailer";

type Mail = {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  attachments?: nodemailer.SendMailOptions["attachments"];
};

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS) return null;
  transporter ??= nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_PASS },
  });
  return transporter;
}

/** Address that receives the gallery's notifications. */
export function galleryInbox() {
  return process.env.GALLERY_EMAIL || process.env.GMAIL_USER || "";
}

/**
 * Send an email. Never throws: a failed email is logged and reported as
 * `false`, so a saved request is not lost because mail is down.
 */
export async function sendMail(mail: Mail): Promise<boolean> {
  const t = getTransporter();
  if (!t || !mail.to) {
    console.warn(`[mail] not sent (mail not configured): ${mail.subject}`);
    return false;
  }
  try {
    await t.sendMail({ from: `"Atelier Pénc 1.9" <${process.env.GMAIL_USER}>`, ...mail });
    return true;
  } catch (err) {
    console.error("[mail] failed:", mail.subject, err);
    return false;
  }
}

const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

/** Simple branded email layout. Values must already be escaped. */
export function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f4f1ea;font:16px/1.55 Arial,sans-serif;color:#121418">
<div style="max-width:560px;margin:0 auto;background:#fff">
<div style="height:10px;background:linear-gradient(90deg,#c8231b 0 25%,#f6c21c 0 50%,#0b3d91 0 75%,#121418 0)"></div>
<div style="padding:28px">
<p style="margin:0 0 4px;font-weight:900;font-size:22px">Pénc 1.9</p>
<p style="margin:0 0 24px;color:#4b525c;font-size:13px">Atelier · Île de Ngor</p>
<h1 style="font-size:22px;margin:0 0 16px">${title}</h1>
${body}
<p style="margin-top:28px;color:#4b525c;font-size:13px">Atelier Pénc 1.9 · 2ème Plage, Île de Ngor, Dakar · +221 77 550 57 25</p>
</div></div></body></html>`;
}

export function rows(items: [string, unknown][]) {
  return `<table style="border-collapse:collapse;width:100%;margin:8px 0 16px">${items
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;border-top:1px solid #d8dbe0;font-weight:700;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0;border-top:1px solid #d8dbe0">${esc(v).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("")}</table>`;
}
