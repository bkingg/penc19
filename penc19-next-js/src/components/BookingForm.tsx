"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { addDays, cap1, fmt, longDay, ymdToDate } from "@/lib/dates";
import { VISIT } from "@/lib/site";
import { isEmail, postJSON } from "@/lib/client";
import type { SlotDTO } from "@/app/api/visits/slots/route";

type Day = { date: string; st: "open" | "closed" | "none"; slots: SlotDTO[] };

/** "Request a guided visit": date → slot → people/language → contact details. */
export default function BookingForm({ lang }: { lang: Lang }) {
  const t = getDict(lang).visit.form;
  const [days, setDays] = useState<Day[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [sd, setSd] = useState(0);
  const [ss, setSs] = useState(-1);
  const [ppl, setPpl] = useState(2);
  const [vl, setVl] = useState(lang === "en" ? "en" : "fr");
  const [form, setForm] = useState({ name: "", email: "", phone: "", website: "" });
  const [errs, setErrs] = useState<{ name?: string; email?: string; form?: string }>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ ref: string; summary: string } | null>(null);
  const okRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async (keep?: { date: string; slotId?: string }) => {
    setLoadError(false);
    try {
      const res = await fetch("/api/visits/slots", { cache: "no-store" });
      if (!res.ok) throw new Error();
      const data: { from: string; days: number; closedWeekdays: number[]; slots: SlotDTO[] } = await res.json();
      const list: Day[] = Array.from({ length: data.days }, (_, i) => {
        const date = addDays(data.from, i);
        const wd = ymdToDate(date).getUTCDay();
        const slots = data.slots.filter((s) => s.date === date);
        const st = slots.length ? "open" : data.closedWeekdays.includes(wd) ? "closed" : "none";
        return { date, st, slots };
      });
      setDays(list);
      const keepIdx = keep ? list.findIndex((d) => d.date === keep.date && d.slots.some((s) => s.left > 0)) : -1;
      const first = keepIdx >= 0 ? keepIdx : Math.max(0, list.findIndex((d) => d.slots.some((s) => s.left > 0)));
      setSd(first);
      setSs(list[first]?.slots.findIndex((s) => s.left > 0) ?? -1);
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const day = days?.[sd];
  const slot = day?.slots[ss];
  const maxP = slot ? Math.min(VISIT.maxGroup, slot.left) : 1;
  useEffect(() => setPpl((p) => Math.max(1, Math.min(p, maxP))), [maxP]);

  const langLabel = t.langs.find(([v]) => v === vl)?.[2] ?? vl;
  const summary = useMemo(
    () => (day && slot ? `${longDay(lang, day.date)} · ${slot.time} · ${t.person(ppl)} · ${t.visitIn(langLabel)}` : t.noSlot),
    [day, slot, ppl, langLabel, lang, t],
  );
  const anyOpen = days?.some((d) => d.slots.some((s) => s.left > 0));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: typeof errs = {};
    if (form.name.trim().length < 2) next.name = t.errName;
    if (!isEmail(form.email)) next.email = t.errEmail;
    if (!slot) next.form = t.errSlot;
    setErrs(next);
    if (next.name) return nameRef.current?.focus();
    if (next.email) return emailRef.current?.focus();
    if (!slot || !day) return;

    setSending(true);
    const res = await postJSON<{ ref?: string }>("/api/visits/request", {
      slotId: slot.id,
      people: ppl,
      visitLanguage: vl,
      ...form,
      lang,
    });
    setSending(false);
    if (res.ok && res.data.ref) {
      setDone({ ref: res.data.ref, summary });
      requestAnimationFrame(() => okRef.current?.focus());
      return;
    }
    if (res.status === 409) {
      setErrs({ form: t.errTaken });
      await load({ date: day.date });
      return;
    }
    setErrs({ form: t.errServer });
  }

  if (done) {
    return (
      <div className="book" id="reserver">
        <div className="ok" ref={okRef} tabIndex={-1}>
          <p className="pend">{t.pending}</p>
          <h3>{t.okTitle}</h3>
          <p className="sum">{done.summary}</p>
          <p>
            {t.ref} <b>{done.ref}</b>
          </p>
          <p>{t.okText}</p>
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              setDone(null);
              load();
            }}
          >
            {t.again}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="book" id="reserver" noValidate aria-labelledby="bk-h" onSubmit={submit}>
      <div className="bf">
        <h3 id="bk-h">{t.title}</h3>
        <p className="step" id="d-l">
          {t.step1}
        </p>
        {!days && !loadError && <p className="loading">{t.loading}</p>}
        {loadError && (
          <p className="alert">
            {t.loadError}{" "}
            <button type="button" className="more" style={{ background: "none", border: 0, font: "inherit", cursor: "pointer", color: "inherit" }} onClick={() => load()}>
              {t.retry}
            </button>
          </p>
        )}
        {days && (
          <div className="days" role="group" aria-labelledby="d-l">
            {days.map((x, i) => (
              <button
                key={x.date}
                type="button"
                className="day"
                aria-pressed={i === sd}
                disabled={x.st !== "open"}
                aria-label={`${fmt(lang, x.date, { weekday: "long", day: "numeric", month: "long" })}${x.st === "closed" ? `, ${t.closedLabel}` : x.st === "none" ? `, ${t.notOpenLabel}` : ""}`}
                onClick={() => {
                  setSd(i);
                  setSs(x.slots.findIndex((s) => s.left > 0));
                }}
              >
                <small>{fmt(lang, x.date, { weekday: "short" })}</small>
                <b>{ymdToDate(x.date).getUTCDate()}</b>
                <small>{x.st === "closed" ? t.closed : x.st === "none" ? t.notOpen : fmt(lang, x.date, { month: "short" })}</small>
              </button>
            ))}
          </div>
        )}
        {days && !anyOpen && <p className="alert">{t.noneOpen}</p>}

        <p className="step" id="s-l">
          {t.step2}
        </p>
        {day && day.slots.length > 0 && (
          <div className="slots" role="group" aria-labelledby="s-l">
            {day.slots.map((s, j) => (
              <button key={s.id} type="button" className="slot" aria-pressed={j === ss} disabled={!s.left} onClick={() => setSs(j)}>
                <b>{s.time}</b>
                <small>{s.left ? t.place(s.left) : t.full}</small>
              </button>
            ))}
          </div>
        )}

        <div className="row2">
          <div className="lb">
            <span id="p-l">{t.people}</span>
            <div className="stp" role="group" aria-labelledby="p-l">
              <button type="button" aria-label={t.remove} disabled={ppl <= 1} onClick={() => setPpl((p) => Math.max(1, p - 1))}>
                −
              </button>
              <output aria-live="polite">{ppl}</output>
              <button type="button" aria-label={t.add} disabled={ppl >= maxP} onClick={() => setPpl((p) => Math.min(maxP, p + 1))}>
                +
              </button>
            </div>
          </div>
          <label htmlFor="lang">
            {t.language}
            <select id="lang" value={vl} onChange={(e) => setVl(e.target.value)}>
              {t.langs.map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label htmlFor="bn">
          {t.name}
          <input
            id="bn"
            ref={nameRef}
            autoComplete="name"
            aria-describedby="bne"
            aria-invalid={!!errs.name}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>
        <span className="err" id="bne" aria-live="polite">
          {errs.name}
        </span>
        <label htmlFor="be">
          {t.email}
          <input
            id="be"
            ref={emailRef}
            type="email"
            autoComplete="email"
            aria-describedby="bee"
            aria-invalid={!!errs.email}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>
        <span className="err" id="bee" aria-live="polite">
          {errs.email}
        </span>
        <label htmlFor="bp">
          {t.phone}
          <input id="bp" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </label>
        <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
        <p className="sum" aria-live="polite">
          {cap1(summary)}
        </p>
        {errs.form && (
          <p className="alert" role="alert">
            {errs.form}
          </p>
        )}
        <button className="btn wide" type="submit" disabled={sending || !slot}>
          {sending ? t.sending : t.submit}
        </button>
        <p className="fine">{t.fine}</p>
      </div>
    </form>
  );
}
