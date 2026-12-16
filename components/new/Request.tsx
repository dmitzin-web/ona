"use client";

import { useState } from "react";
import { HomeIcon } from "./HomeIcons";

// The homepage's request card. It does not post anywhere: a form whose
// submissions land in a log nobody reads loses the lead. It writes the
// visitor's message for them and hands it to their phone's Messages app —
// the same number a person answers — with email as the fallback.
// Words come from content/pages/new.json → request.

type T = {
  title: string; text: string; what: string; kinds: { id: string; label: string; message: string }[];
  city: string; send: string; email: string; smsLead: string; smsIn: string; smsTail: string; emailSubject: string;
};

export function Request({ t, phone, phoneDisplay, email }: { t: T; phone: string; phoneDisplay: string; email: string }) {
  const [kind, setKind] = useState(t.kinds[0]?.id ?? "");
  const [city, setCity] = useState("");
  const message = t.kinds.find((k) => k.id === kind)?.message ?? "";
  const body = `${t.smsLead} ${message}${city.trim() ? ` ${t.smsIn} ${city.trim()}` : ""}. ${t.smsTail} `;
  const sms = `sms:${phone}?&body=${encodeURIComponent(body)}`;
  const mail = `mailto:${email}?subject=${encodeURIComponent(t.emailSubject)}&body=${encodeURIComponent(body)}`;

  return (
    <div className="rounded-[16px] bg-white p-6 text-ivory shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)] sm:p-7">
      <h2 className="text-[26px] font-bold leading-tight tracking-[-0.02em]">{t.title}</h2>
      <p className="mt-1.5 text-[15px] text-warm-gray">{t.text}</p>
      <fieldset className="mt-5">
        <legend className="eyebrow text-warm-gray">{t.what}</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {t.kinds.map((k) => (
            <label key={k.id} className={`flex cursor-pointer flex-col items-center gap-1 rounded-[8px] border-[1.5px] px-1 py-2.5 text-[14px] font-bold transition ${kind === k.id ? "border-coral bg-coral/10" : "border-line hover:border-ivory/40"}`}>
              <input type="radio" name="what" value={k.id} checked={kind === k.id} onChange={() => setKind(k.id)} className="sr-only" />
              <HomeIcon name={k.id} className="h-6 w-6 text-coral" />
              <span>{k.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label htmlFor="req-city" className="eyebrow mt-4 block text-warm-gray">{t.city}</label>
      <input id="req-city" value={city} onChange={(e) => setCity(e.target.value)} autoComplete="postal-code" className="mt-2 h-12 w-full rounded-[8px] border-[1.5px] border-line bg-charcoal-soft/60 px-3.5 text-[17px] font-medium outline-none focus:border-coral" />
      <a href={sms} className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-[10px] bg-coral text-[18px] font-bold text-white transition hover:bg-coral-deep">
        <HomeIcon name="chat" className="h-5 w-5" />
        <span>{t.send}</span>
      </a>
      <p className="mt-3 text-center text-[14px] text-warm-gray">
        <a href={mail} className="font-bold text-ivory underline underline-offset-2">{t.email}</a>
        <span> · </span>
        <a href={`tel:${phone}`} className="font-bold text-ivory">{phoneDisplay}</a>
      </p>
    </div>
  );
}
