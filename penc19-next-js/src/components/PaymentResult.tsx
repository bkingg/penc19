"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { href, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { R } from "@/lib/routes";
import { postJSON } from "@/lib/client";

type Result = { status: "completed" | "pending" | "failed"; amount: number };

export default function PaymentResult({ lang, provider, token }: { lang: Lang; provider: "paydunya" | "paypal"; token: string }) {
  const t = getDict(lang).support.thanks;
  const [state, setState] = useState<"checking" | Result["status"] | "missing">(token ? "checking" : "missing");
  const [amount, setAmount] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const check = useCallback(async () => {
    if (!token) return;
    setState("checking");
    const res = await postJSON<Result>("/api/donations/verify", { provider, token });
    if (res.ok && res.data.status) {
      setState(res.data.status);
      setAmount(res.data.amount);
    } else {
      setState("pending");
    }
    requestAnimationFrame(() => headingRef.current?.focus());
  }, [provider, token]);

  useEffect(() => {
    check();
  }, [check]);

  const fc = `${new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-GB").format(amount)} FCFA`;

  const [title, text] =
    state === "checking"
      ? [t.title, t.checking]
      : state === "completed"
        ? [t.completed, t.completedText(fc)]
        : state === "pending"
          ? [t.pending, t.pendingText]
          : state === "failed"
            ? [t.failed, t.failedText]
            : [t.title, t.missing];

  return (
    <div className="ok" aria-live="polite">
      {state === "completed" && <p className="pend">✓</p>}
      <h1 ref={headingRef} tabIndex={-1}>
        {title}
      </h1>
      <p className="lead">{text}</p>
      <div className="row" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {state === "pending" && (
          <button type="button" className="btn" onClick={check}>
            {t.recheck}
          </button>
        )}
        {(state === "failed" || state === "missing") && (
          <Link className="btn" href={href(lang, R.give)}>
            {t.retry}
          </Link>
        )}
        <Link className="btn ghost" href={href(lang)}>
          {t.home}
        </Link>
      </div>
    </div>
  );
}
