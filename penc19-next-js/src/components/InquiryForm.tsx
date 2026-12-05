"use client";

import { useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { isEmail, postJSON } from "@/lib/client";

type Kind = "contact" | "collaboration";
const EMPTY = { name: "", email: "", phone: "", organisation: "", format: "", date: "", audience: "", budget: "", message: "", website: "" };

/** Contact message or collaboration proposal. */
export default function InquiryForm({
  lang,
  kind,
  id,
  title,
  formats = [],
}: {
  lang: Lang;
  kind: Kind;
  id: string;
  title: string;
  /** Collaboration types offered in the list. */
  formats?: string[];
}) {
  const d = getDict(lang);
  const t = d.inquiry;
  const [v, setV] = useState(EMPTY);
  const [errs, setErrs] = useState<Partial<Record<keyof typeof EMPTY | "form", string>>>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const okRef = useRef<HTMLDivElement>(null);
  const isCollab = kind === "collaboration";
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setV({ ...v, [k]: e.target.value });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: typeof errs = {};
    if (v.name.trim().length < 2) next.name = t.errName;
    if (!isEmail(v.email)) next.email = t.errEmail;
    if (isCollab && !v.format) next.format = t.errFormat;
    if (v.message.trim().length < 2) next.message = t.errMessage;
    setErrs(next);
    const first = (["name", "email", "format", "message"] as const).find((k) => next[k]);
    if (first) return (e.currentTarget.querySelector(`#${id}-${first}`) as HTMLElement | null)?.focus();

    setSending(true);
    const res = await postJSON("/api/inquiries", { kind, ...v, lang });
    setSending(false);
    if (!res.ok) return setErrs({ form: t.errServer });
    setDone(true);
    setV(EMPTY);
    requestAnimationFrame(() => okRef.current?.focus());
  }

  if (done) {
    return (
      <div className="inq" id={id}>
        <div className="ok" ref={okRef} tabIndex={-1}>
          <h3>{t.okTitle}</h3>
          <p>{t.okText}</p>
          <button type="button" className="btn ghost" onClick={() => setDone(false)}>
            {t.again}
          </button>
        </div>
      </div>
    );
  }

  const field = (k: "name" | "email" | "phone" | "organisation" | "date" | "audience" | "budget", label: string, type = "text", auto?: string) => (
    <>
      <label htmlFor={`${id}-${k}`}>
        {label}
        <input
          id={`${id}-${k}`}
          type={type}
          autoComplete={auto}
          value={v[k]}
          onChange={set(k)}
          aria-invalid={!!errs[k] || undefined}
          aria-describedby={errs[k] ? `${id}-${k}-e` : undefined}
        />
      </label>
      {errs[k] && (
        <span className="err" id={`${id}-${k}-e`}>
          {errs[k]}
        </span>
      )}
    </>
  );

  return (
    <form className="inq" id={id} noValidate onSubmit={submit} aria-labelledby={`${id}-h`}>
      <h3 id={`${id}-h`}>{title}</h3>
      <div className="row2">
        <div style={{ display: "grid", gap: 6 }}>{field("name", t.name, "text", "name")}</div>
        <div style={{ display: "grid", gap: 6 }}>{field("email", t.email, "email", "email")}</div>
      </div>
      {isCollab ? (
        <div className="row2">
          <div style={{ display: "grid", gap: 6 }}>{field("organisation", t.organisation, "text", "organization")}</div>
          <div style={{ display: "grid", gap: 6 }}>{field("phone", t.phone, "tel", "tel")}</div>
        </div>
      ) : (
        field("phone", t.phone, "tel", "tel")
      )}
      {isCollab && (
        <>
          <label htmlFor={`${id}-format`}>
            {t.format}
            <select id={`${id}-format`} value={v.format} onChange={set("format")} aria-invalid={!!errs.format || undefined}>
              <option value="">{t.formatPick}</option>
              {(formats.length ? formats : d.collab.formats.map(([b]) => b)).map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>
          {errs.format && <span className="err">{errs.format}</span>}
          <div className="row2">
            <div style={{ display: "grid", gap: 6 }}>{field("date", t.date)}</div>
            <div style={{ display: "grid", gap: 6 }}>{field("audience", t.audience)}</div>
          </div>
          {field("budget", t.budget)}
        </>
      )}
      <label htmlFor={`${id}-message`}>
        {isCollab ? t.collabMessage : t.message}
        <textarea id={`${id}-message`} value={v.message} onChange={set("message")} aria-invalid={!!errs.message || undefined} />
      </label>
      {errs.message && <span className="err">{errs.message}</span>}
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={v.website} onChange={set("website")} />
      {errs.form && (
        <p className="alert" role="alert">
          {errs.form}
        </p>
      )}
      <button className="btn wide" type="submit" disabled={sending}>
        {sending ? t.sending : t.submit}
      </button>
      <p className="fine">{isCollab ? `${d.collab.fine} ${t.privacy}` : t.privacy}</p>
    </form>
  );
}
