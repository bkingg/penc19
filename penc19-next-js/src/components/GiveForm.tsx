"use client";

import { useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { GIVE } from "@/lib/site";
import { postJSON } from "@/lib/client";

type Method = "wave" | "orange-money" | "paypal";
const METHOD_LABEL: Record<Method, string> = { wave: "Wave", "orange-money": "Orange Money", paypal: "PayPal" };

/** Contribution form: amount → method → review → redirect to the payment service. */
export default function GiveForm({ lang, cancelled = false }: { lang: Lang; cancelled?: boolean }) {
  const t = getDict(lang).support.form;
  const nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-GB");
  const fc = (v: number) => `${nf.format(v)} FCFA`;
  const eur = (v: number) => new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-GB", { style: "currency", currency: "EUR" }).format(v / GIVE.eurPeg);

  const [amt, setAmt] = useState<number>(GIVE.defaultAmount);
  const [custom, setCustom] = useState("");
  const [method, setMethod] = useState<Method>("wave");
  const [err, setErr] = useState("");
  const [review, setReview] = useState(false);
  const [sending, setSending] = useState(false);
  const [serverErr, setServerErr] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const okRef = useRef<HTMLDivElement>(null);

  const isPP = method === "paypal";
  const label = METHOD_LABEL[method];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (amt < GIVE.min) {
      setErr(t.errMin);
      return inputRef.current?.focus();
    }
    if (amt > GIVE.max) {
      setErr(t.errMax);
      return inputRef.current?.focus();
    }
    setServerErr("");
    setReview(true);
    requestAnimationFrame(() => okRef.current?.focus());
  }

  async function pay() {
    setSending(true);
    setServerErr("");
    const res = await postJSON<{ url?: string }>("/api/donations/start", { amount: amt, method, lang });
    if (res.ok && res.data.url) {
      window.location.assign(res.data.url);
      return;
    }
    setSending(false);
    setServerErr(t.errServer);
  }

  if (review) {
    return (
      <div className="give" id="contribuer">
        <div className="ok" ref={okRef} tabIndex={-1}>
          <p className="pend">{t.next}</p>
          <h3>{t.check}</h3>
          <p>{isPP ? t.leavingPP(eur(amt), fc(amt)) : t.leaving(fc(amt), label)}</p>
          <dl className="mini">
            <div>
              <dt>{t.beneficiary}</dt>
              <dd>{t.beneficiaryValue}</dd>
            </div>
            <div>
              <dt>{t.allocation}</dt>
              <dd>{t.allocationValue}</dd>
            </div>
            <div>
              <dt>{t.after}</dt>
              <dd>{isPP ? t.afterPP : t.afterValue}</dd>
            </div>
          </dl>
          {serverErr && (
            <p className="alert" role="alert">
              {serverErr}
            </p>
          )}
          <button type="button" className="btn wide" onClick={pay} disabled={sending}>
            {sending ? t.redirecting : `${t.pay} · ${isPP ? `${eur(amt)}` : fc(amt)}`}
          </button>
          <button type="button" className="btn ghost" onClick={() => setReview(false)} disabled={sending}>
            {t.back}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="give" id="contribuer" noValidate aria-labelledby="gi-h" onSubmit={submit}>
      <div className="gf">
        <h3 id="gi-h">{t.title}</h3>
        {cancelled && (
          <p className="alert" role="status">
            {t.cancelled}
          </p>
        )}
        <p className="step" id="a-l">
          {t.amount}
        </p>
        <div className="amts" role="group" aria-labelledby="a-l">
          {GIVE.presets.map((a) => (
            <button
              key={a}
              type="button"
              className="amt"
              aria-pressed={!custom && amt === a}
              onClick={() => {
                setAmt(a);
                setCustom("");
                setErr("");
              }}
            >
              {nf.format(a)}
            </button>
          ))}
        </div>
        <label htmlFor="ga">
          {t.other}
          <input
            id="ga"
            ref={inputRef}
            inputMode="numeric"
            placeholder={t.otherPh}
            aria-describedby="gae"
            aria-invalid={!!err}
            value={custom}
            onChange={(e) => {
              setCustom(e.target.value);
              const v = parseInt(e.target.value.replace(/\D/g, ""), 10);
              setAmt(isNaN(v) ? 0 : v);
              setErr("");
            }}
          />
        </label>
        <span className="err" id="gae" aria-live="polite">
          {err}
        </span>
        <fieldset style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 8 }}>
          <legend className="step" style={{ marginBottom: 8 }}>
            {t.method}
          </legend>
          <div className="meths">
            {(["wave", "orange-money"] as const).map((m) => (
              <label className="meth" key={m}>
                <input type="radio" name="gm" value={m} checked={method === m} onChange={() => setMethod(m)} />
                {METHOD_LABEL[m]}
              </label>
            ))}
            <label className="meth intl">
              <input type="radio" name="gm" value="paypal" checked={isPP} onChange={() => setMethod("paypal")} />
              <span className="mt">
                {t.paypal}
                <small>{t.paypalSub}</small>
              </span>
            </label>
          </div>
          {isPP && <p className="fine">{t.peg}</p>}
        </fieldset>
        <button className="btn wide" type="submit">
          {t.continueWith(label)}
          {amt ? ` · ${fc(amt)}${isPP ? ` (${eur(amt)})` : ""}` : ""}
        </button>
        <p className="fine">{t.fine}</p>
      </div>
    </form>
  );
}
