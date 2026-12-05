"use client";

import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { getDict } from "@/lib/dictionaries";
import { isEmail, postJSON } from "@/lib/client";

export default function NewsletterForm({ lang }: { lang: Lang }) {
  const f = getDict(lang).footer;
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "ok" | "invalid" | "fail">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!isEmail(email)) return setState("invalid");
    setState("sending");
    const res = await postJSON("/api/newsletter", { email, lang, website });
    setState(res.ok ? "ok" : "fail");
    if (res.ok) setEmail("");
  }

  const msg = state === "ok" ? f.newsOk : state === "invalid" ? f.newsErr : state === "fail" ? f.newsFail : "";
  return (
    <>
      <form onSubmit={submit} noValidate>
        <label htmlFor="nle" className="sr">
          {f.emailLabel}
        </label>
        <input
          id="nle"
          type="email"
          autoComplete="email"
          placeholder={f.emailLabel}
          value={email}
          aria-invalid={state === "invalid"}
          aria-describedby="nlm"
          onChange={(e) => {
            setEmail(e.target.value);
            if (state !== "sending") setState("idle");
          }}
        />
        <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} name="website" />
        <button className="btn" type="submit" disabled={state === "sending"}>
          {f.subscribe}
        </button>
      </form>
      <p className="fine" id="nlm" aria-live="polite" style={{ flexBasis: "100%", margin: 0 }}>
        {msg}
      </p>
    </>
  );
}
