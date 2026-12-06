"use client";

import { useState } from "react";
import { FieldError, INVALID_INPUT, focusFirstError } from "@/components/FieldError";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import { INQUIRY_OFFERS, OFFER_LABELS, type InquiryOffer } from "@/lib/inquiry";
import { GIFT_BUTTON, GIFT_INPUT } from "@/components/gifts/GiftCommon";

/**
 * Anfrage-Formular für Fahrstunde, 5er-Abo, VKU und Nothelferkurs.
 * Die Anfrage geht per E-Mail an die Fahrschule, die Kundin / der Kunde bekommt eine Kopie.
 * Texte stehen hier direkt auf Deutsch und Französisch (translate="no" verhindert doppeltes Übersetzen).
 */
export default function InquiryForm({ offer: initialOffer = "single", lockOffer = false }: { offer?: InquiryOffer; lockOffer?: boolean }) {
  const { lang } = useLanguage();
  const t = (de: string, fr: string) => (lang === "fr" ? fr : de);
  const [offer, setOffer] = useState<InquiryOffer>(initialOffer);
  const [form, setForm] = useState({ name: "", phone: "", email: "", preferredTimes: "", message: "", learnerPermit: "unknown", website: "" });
  const [accepted, setAccepted] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  // Eigene Hinweise unter den Feldern statt der Browser-Sprechblase
  const [errors, setErrors] = useState<Partial<Record<"name" | "phone" | "email" | "accepted", string>>>({});
  const clear = (key: keyof typeof errors) => setErrors(prev => (prev[key] ? { ...prev, [key]: undefined } : prev));
  const inputClass = (key: keyof typeof errors) => errors[key] ? `${GIFT_INPUT} ${INVALID_INPUT}` : GIFT_INPUT;
  const fieldError = (key: keyof typeof errors) => <FieldError id={`err-${key}`} message={errors[key]} />;
  const driving = offer === "single" || offer === "pack5" || offer === "be";
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm({ ...form, [key]: e.target.value });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const el = e.currentTarget;
    const next: typeof errors = {};
    if (form.name.trim().length < 2) next.name = t("Bitte gib deinen Vor- und Nachnamen ein.", "Merci d’indiquer ton prénom et ton nom.");
    if (!form.phone.trim()) next.phone = t("Bitte gib deine Telefonnummer ein.", "Merci d’indiquer ton numéro de téléphone.");
    else if (!/^[+()\d\s.-]{7,40}$/.test(form.phone.trim())) next.phone = t("Diese Telefonnummer sieht nicht richtig aus.", "Ce numéro de téléphone ne semble pas correct.");
    if (!form.email.trim()) next.email = t("Bitte gib deine E-Mail-Adresse ein.", "Merci d’indiquer ton adresse e-mail.");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = t("Diese E-Mail-Adresse sieht nicht richtig aus.", "Cette adresse e-mail ne semble pas correcte.");
    if (!accepted) next.accepted = t("Bitte bestätige den Datenschutz-Hinweis.", "Merci de confirmer la note sur la protection des données.");
    setErrors(next);
    const first = (["name", "phone", "email", "accepted"] as const).find(k => next[k]);
    if (first) {
      const target = el.querySelector<HTMLElement>(first === "accepted" ? "input[type=checkbox]" : `[name="${first}"]`);
      focusFirstError(target);
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/anfrage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, learnerPermit: driving ? form.learnerPermit : undefined, offer, lang, accepted }),
      });
      if (!res.ok) {
        throw new Error(
          res.status === 429
            ? t("Zu viele Anfragen. Bitte ruf uns an: 078 777 81 61.", "Trop de demandes. Appelle-nous : 078 777 81 61.")
            : res.status === 400
              ? t("Bitte prüfe deine Angaben.", "Vérifie tes données.")
              : t("Das hat leider nicht geklappt. Bitte ruf uns an oder schreib per WhatsApp: 078 777 81 61.", "Cela n’a malheureusement pas fonctionné. Appelle-nous ou écris sur WhatsApp : 078 777 81 61."),
        );
      }
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setError(err instanceof TypeError ? t("Die Verbindung ist unterbrochen. Bitte versuche es erneut.", "La connexion est interrompue. Réessaie.") : err instanceof Error ? err.message : "");
    }
  }

  if (status === "sent") {
    return (
      <div translate="no" role="status" className="rounded-3xl border border-ink/10 bg-card p-8 text-center shadow-sm sm:p-10">
        <p className="font-jakarta text-2xl font-extrabold text-ink">{t("Danke für deine Anfrage!", "Merci pour ta demande !")}</p>
        <p className="mx-auto mt-3 max-w-md text-ink/70">
          {t(
            "Wir melden uns so schnell wie möglich, um mit dir einen Termin abzumachen. Du bekommst eine Kopie per E-Mail.",
            "Nous te contactons dès que possible pour convenir d’un rendez-vous. Tu reçois une copie par e-mail.",
          )}
        </p>
        <button type="button" onClick={() => { setStatus("idle"); setForm({ ...form, preferredTimes: "", message: "" }); }} className="mt-6 text-sm font-semibold text-accent-dark underline">
          {t("Weitere Anfrage senden", "Envoyer une autre demande")}
        </button>
      </div>
    );
  }

  return (
    <form translate="no" noValidate onSubmit={submit} className="rounded-3xl border border-ink/10 bg-card p-6 shadow-sm sm:p-10">
      <fieldset disabled={status === "sending"} className="grid gap-5 sm:grid-cols-2">
        <legend className="sr-only">{t("Anfrage", "Demande")}</legend>
        {!lockOffer && (
          <label className="text-sm font-semibold sm:col-span-2">
            {t("Was möchtest du anfragen?", "Que souhaites-tu demander ?")}
            <select name="offer" value={offer} onChange={(e) => setOffer(e.target.value as InquiryOffer)} className={GIFT_INPUT}>
              {INQUIRY_OFFERS.map((key) => (
                <option key={key} value={key}>{OFFER_LABELS[key][lang]}</option>
              ))}
            </select>
          </label>
        )}
        <label className="text-sm font-semibold sm:col-span-2">
          {t("Vor- und Nachname", "Prénom et nom")}
          <input name="name" required minLength={2} maxLength={100} autoComplete="name" value={form.name} onChange={e => { set("name")(e); clear("name"); }} aria-invalid={!!errors.name} aria-describedby={errors.name ? "err-name" : undefined} className={inputClass("name")} />
          {fieldError("name")}
        </label>
        <label className="text-sm font-semibold">
          {t("Telefon", "Téléphone")}
          <input name="phone" type="tel" required maxLength={40} autoComplete="tel" inputMode="tel" value={form.phone} onChange={e => { set("phone")(e); clear("phone"); }} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "err-phone" : undefined} className={inputClass("phone")} />
          {fieldError("phone")}
        </label>
        <label className="text-sm font-semibold">
          {t("E-Mail", "E-mail")}
          <input name="email" type="email" required maxLength={254} autoComplete="email" value={form.email} onChange={e => { set("email")(e); clear("email"); }} aria-invalid={!!errors.email} aria-describedby={errors.email ? "err-email" : undefined} className={inputClass("email")} />
          {fieldError("email")}
        </label>
        {driving && (
          <label className="text-sm font-semibold sm:col-span-2">
            {t("Hast du schon einen Lernfahrausweis?", "As-tu déjà un permis d’élève conducteur ?")}
            <select name="learnerPermit" value={form.learnerPermit} onChange={set("learnerPermit")} className={GIFT_INPUT}>
              <option value="yes">{t("Ja", "Oui")}</option>
              <option value="no">{t("Nein, noch nicht", "Non, pas encore")}</option>
              <option value="unknown">{t("Weiss nicht", "Je ne sais pas")}</option>
            </select>
          </label>
        )}
        <label className="text-sm font-semibold sm:col-span-2">
          {t("Wunschtermine", "Dates souhaitées")}
          <span className="block font-normal text-ink/60">{t("Zum Beispiel: Dienstag oder Donnerstag ab 17 Uhr, Samstag vormittags", "Par exemple : mardi ou jeudi dès 17h, samedi matin")}</span>
          <textarea name="preferredTimes" rows={3} maxLength={1000} value={form.preferredTimes} onChange={set("preferredTimes")} className={GIFT_INPUT} />
        </label>
        <label className="text-sm font-semibold sm:col-span-2">
          {t("Nachricht (optional)", "Message (facultatif)")}
          <textarea name="message" rows={3} maxLength={2000} value={form.message} onChange={set("message")} className={GIFT_INPUT} />
        </label>

        {/* Für Menschen unsichtbar: Spam-Schutz */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} /></label>
        </div>

        <div className="sm:col-span-2">
        <label className={`flex items-start gap-3 rounded-xl text-sm leading-relaxed transition ${errors.accepted ? "-m-3 bg-red-50 p-3 ring-1 ring-red-300" : ""}`}>
          <input required type="checkbox" checked={accepted} onChange={(e) => { setAccepted(e.target.checked); clear("accepted"); }} aria-invalid={!!errors.accepted} aria-describedby={errors.accepted ? "err-accepted" : undefined} className="mt-1 h-4 w-4 accent-[var(--accent)]" />
          <span>
            {t("Ich bin einverstanden, dass meine Angaben zur Bearbeitung meiner Anfrage per E-Mail verwendet werden. Mehr dazu im", "J’accepte que mes données soient utilisées par e-mail pour traiter ma demande. Plus d’informations dans la")}{" "}
            <Link href="/datenschutz" target="_blank" className="text-accent-dark underline">{t("Datenschutz", "déclaration de confidentialité")}</Link>.
          </span>
        </label>
        <div className={errors.accepted ? "pt-2" : ""}>{fieldError("accepted")}</div>
        </div>

        {status === "error" && error && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800 sm:col-span-2">{error}</p>
        )}

        <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink/60">{t("Die Anfrage ist unverbindlich. Wir bestätigen deinen Termin persönlich.", "La demande est sans engagement. Nous confirmons ton rendez-vous personnellement.")}</p>
          <button className={`${GIFT_BUTTON} px-8 text-base`}>{status === "sending" ? t("Wird gesendet …", "Envoi …") : t("Anfrage senden", "Envoyer la demande")}</button>
        </div>
      </fieldset>
    </form>
  );
}
