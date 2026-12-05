"use client";

import { useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { isEmail, postJSON } from "@/lib/client";
import type { EventAccess } from "@/sanity/queries";

export default function EventRegistrationForm({ lang, eventId, access, max }: { lang: Lang; eventId: string; access: EventAccess; max: number }) {
  const d = getDict(lang);
  const t = d.programme.detail;
  const f = d.visit.form;
  const [v, setV] = useState({ name: "", email: "", phone: "", message: "", website: "" });
  const [ppl, setPpl] = useState(1);
  const [errs, setErrs] = useState<{ name?: string; email?: string; form?: string }>({});
  const [sending, setSending] = useState(false);
  const [ref, setRef] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  const okRef = useRef<HTMLDivElement>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: typeof errs = {};
    if (v.name.trim().length < 2) next.name = f.errName;
    if (!isEmail(v.email)) next.email = f.errEmail;
    setErrs(next);
    if (next.name) return (e.currentTarget.querySelector("#er-name") as HTMLElement)?.focus();
    if (next.email) return (e.currentTarget.querySelector("#er-email") as HTMLElement)?.focus();
    setSending(true);
    const res = await postJSON<{ ref?: string }>("/api/events/register", { eventId, people: ppl, ...v, lang });
    setSending(false);
    if (res.ok && res.data.ref) {
      setRef(res.data.ref);
      requestAnimationFrame(() => okRef.current?.focus());
    } else if (res.status === 409) {
      setFull(true);
    } else {
      setErrs({ form: f.errServer });
    }
  }

  if (full) return <p className="alert">{t.fullText}</p>;

  if (ref) {
    return (
      <div className="inq" id="inscription">
        <div className="ok" ref={okRef} tabIndex={-1}>
          <p className="pend">{f.pending}</p>
          <h3>{t.okTitle}</h3>
          <p>
            {t.okText} <b>{ref}</b>
          </p>
        </div>
      </div>
    );
  }

  return (
    <form className="inq" id="inscription" noValidate onSubmit={submit} aria-labelledby="er-h" style={{ border: "1px solid var(--line)" }}>
      <h3 id="er-h">{t.formTitle[access]}</h3>
      <div className="lb">
        <span id="er-p">{f.people}</span>
        <div className="stp" role="group" aria-labelledby="er-p">
          <button type="button" aria-label={f.remove} disabled={ppl <= 1} onClick={() => setPpl(ppl - 1)}>
            −
          </button>
          <output aria-live="polite">{ppl}</output>
          <button type="button" aria-label={f.add} disabled={ppl >= max} onClick={() => setPpl(ppl + 1)}>
            +
          </button>
        </div>
      </div>
      <label htmlFor="er-name">
        {f.name}
        <input id="er-name" autoComplete="name" value={v.name} aria-invalid={!!errs.name || undefined} onChange={(e) => setV({ ...v, name: e.target.value })} />
      </label>
      {errs.name && <span className="err">{errs.name}</span>}
      <label htmlFor="er-email">
        {f.email}
        <input id="er-email" type="email" autoComplete="email" value={v.email} aria-invalid={!!errs.email || undefined} onChange={(e) => setV({ ...v, email: e.target.value })} />
      </label>
      {errs.email && <span className="err">{errs.email}</span>}
      <label htmlFor="er-phone">
        {f.phone}
        <input id="er-phone" type="tel" autoComplete="tel" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} />
      </label>
      {access !== "free" && (
        <label htmlFor="er-msg">
          {t.message}
          <textarea id="er-msg" value={v.message} onChange={(e) => setV({ ...v, message: e.target.value })} style={{ minHeight: 100 }} />
        </label>
      )}
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={v.website} onChange={(e) => setV({ ...v, website: e.target.value })} />
      {errs.form && (
        <p className="alert" role="alert">
          {errs.form}
        </p>
      )}
      <button className="btn wide" type="submit" disabled={sending}>
        {sending ? f.sending : t.formTitle[access]}
      </button>
      <p className="fine">{t.formNote[access]}</p>
    </form>
  );
}
