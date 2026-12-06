"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { MoreOffers } from "@/components/OfferExtras";
import { Faq, type FaqItem } from "@/components/FahrstundePage";
import { useT } from "@/lib/i18n";

// Kategorie BE (Anhänger). Regeln: SVSA Bern (Merkblatt 2019 zur Prüfungskombination) und
// Strassenverkehrsamt Aargau (Merkblatt Kategorie BE). Preis noch offen, darum "Auf Anfrage".

const BOOKING = "/booking?offer=be";
const PHOTO = "/BMW-Fahrschulgespann im Parcours.png";
const WHATSAPP = "https://wa.me/41787778161?text=Hallo%20H%C3%BCseyin%2C%20ich%20interessiere%20mich%20f%C3%BCr%20Fahrstunden%20mit%20Anh%C3%A4nger%20(BE)";
const LIMIT = 3500;
const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.6 } };
const Arrow = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
const kg = (n: number) => `${n.toLocaleString("de-CH").replace(/[’']/g, "’")} kg`;

const FAQ: FaqItem[] = [
  { q: { de: "Brauche ich für BE nochmals eine Theorieprüfung?", fr: "Dois-je repasser un examen théorique pour BE ?" }, a: { de: "Nein. Für die Kategorie BE gibt es keine Theorieprüfung und keinen Nothelferkurs. Du brauchst den Führerausweis Kategorie B und einen Lernfahrausweis BE.", fr: "Non. Pour la catégorie BE, il n’y a ni examen théorique ni cours de premiers secours. Il te faut le permis catégorie B et un permis d’élève BE." } },
  { q: { de: "Wie viele Fahrstunden brauche ich?", fr: "De combien de leçons ai-je besoin ?" }, a: { de: "Das hängt von deiner Erfahrung ab. Nach der ersten Stunde sagt dir Hüseyin ehrlich, wie viele Lektionen für dich sinnvoll sind.", fr: "Cela dépend de ton expérience. Après la première leçon, Hüseyin te dit honnêtement combien de leçons sont utiles pour toi." } },
  { q: { de: "Mit welchem Gespann mache ich die Prüfung?", fr: "Avec quel ensemble est-ce que je passe l’examen ?" }, a: { de: "Die Prüfung legst du mit einer Kombination aus Auto und Anhänger ab, deren Gesamtgewicht zusammen über 3500 kg liegt.", fr: "Tu passes l’examen avec un ensemble voiture et remorque dont le poids total dépasse 3500 kg." } },
  { q: { de: "Wo finde ich die Gewichte von Auto und Anhänger?", fr: "Où trouver les poids de la voiture et de la remorque ?" }, a: { de: "Im Fahrzeugausweis. Massgebend ist das Gesamtgewicht, nicht das Leergewicht. Schick Hüseyin ein Foto davon, er schaut es gerne mit dir an.", fr: "Dans le permis de circulation. Ce qui compte, c’est le poids total, pas le poids à vide. Envoie une photo à Hüseyin, il regarde volontiers avec toi." } },
];

/* Small calculator: do I need BE? */
function WeightCheck() {
  const t = useT();
  const [car, setCar] = useState(2000);
  const [trailer, setTrailer] = useState(1800);
  const total = car + trailer;
  const needsBE = trailer > 750 && total > LIMIT;
  const maxScale = 7000;
  const over = total - LIMIT;
  const room = LIMIT - total;
  const fact = trailer <= 750
    ? { de: "Anhänger bis 750 kg darfst du immer mit Kategorie B ziehen.", fr: "Une remorque jusqu’à 750 kg est toujours permise avec la catégorie B." }
    : needsBE
      ? { de: `${kg(over)} über der Grenze von 3500 kg`, fr: `${kg(over)} au-dessus de la limite de 3500 kg` }
      : { de: `Noch ${kg(room)} Luft bis 3500 kg`, fr: `Encore ${kg(room)} de marge jusqu’à 3500 kg` };

  const slider = (label: { de: string; fr: string }, value: number, set: (n: number) => void, min: number, max: number) => <label className="block">
    <span className="flex items-baseline justify-between gap-3">
      <span className="font-semibold text-white/80">{t(label)}</span>
      <span className="text-xl font-extrabold tabular-nums">{kg(value)}</span>
    </span>
    <input type="range" min={min} max={max} step={50} value={value} onChange={e => set(Number(e.target.value))}
      className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#3ddc84]" />
  </label>;

  return <section className="site-container mt-24 sm:mt-28">
    <motion.div {...reveal} className="relative overflow-hidden rounded-[32px] bg-[#0b1116] px-6 py-12 text-white sm:px-12 sm:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#1d6ff2]/20 blur-3xl" />
      <div className="relative grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div>
          <h2 className="text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-tight tracking-tight">{t({ de: "Brauche ich die Kategorie BE?", fr: "Ai-je besoin de la catégorie BE ?" })}</h2>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-white/70">{t({ de: "Schieb die Regler auf die Gesamtgewichte aus deinem Fahrzeugausweis und du siehst sofort, welche Kategorie du brauchst.", fr: "Règle les curseurs sur les poids totaux de ton permis de circulation et tu vois tout de suite quelle catégorie il te faut." })}</p>
          <div className="mt-8 space-y-7">
            {slider({ de: "Auto (Gesamtgewicht)", fr: "Voiture (poids total)" }, car, setCar, 1000, 3500)}
            {slider({ de: "Anhänger (Gesamtgewicht)", fr: "Remorque (poids total)" }, trailer, setTrailer, 300, 3500)}
          </div>
        </div>

        <div className="rounded-3xl bg-white/[0.06] p-6 ring-1 ring-white/10 sm:p-8">
          {/* weight bar with the 3500 kg line */}
          <div className="flex items-baseline justify-between text-sm text-white/60">
            <span>{t({ de: "Zusammen", fr: "Au total" })}</span>
            <span className="text-2xl font-extrabold tabular-nums text-white">{kg(total)}</span>
          </div>
          <div className="relative mt-4 h-4 rounded-full bg-white/10">
            <motion.div animate={{ width: `${Math.min(total / maxScale, 1) * 100}%` }} transition={{ type: "spring", stiffness: 160, damping: 22 }}
              className={`h-full rounded-full ${needsBE ? "bg-[linear-gradient(90deg,#1d6ff2,#14b3a0,#3ddc84)]" : "bg-[linear-gradient(90deg,#1d6ff2,#5aa2ff)]"}`} />
            <span className="absolute -top-2 bottom-[-8px] w-0.5 rounded-full bg-[#ffc93f]" style={{ left: `${(LIMIT / maxScale) * 100}%` }} />
          </div>
          <p className="mt-3 text-sm text-[#ffc93f]" style={{ paddingLeft: `calc(${(LIMIT / maxScale) * 100}% - 2.5rem)` }}>3500 kg</p>

          <AnimatePresence mode="wait">
            <motion.div key={needsBE ? "be" : "b"} initial={{ opacity: 0, y: 12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}
              className={`relative mt-6 overflow-hidden rounded-2xl p-5 sm:p-6 ${needsBE ? "bg-[linear-gradient(135deg,#0a8f3c,#066b2c)]" : "bg-[linear-gradient(135deg,#2f7cf6,#1557c9)]"}`}>
              <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10" />
              <div className="relative flex items-center gap-4">
                {/* category sign: pictogram like on the driving licence */}
                <motion.span initial={{ rotate: -8, scale: 0.8 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 320, damping: 14 }}
                  className="flex h-[4.5rem] w-[4.5rem] shrink-0 flex-col items-center justify-center rounded-xl bg-white text-ink shadow-lg">
                  <svg viewBox="0 0 64 24" className="h-5 w-14" aria-hidden="true">
                    {needsBE && <><rect x="1" y="5" width="24" height="12" rx="2" fill="currentColor" /><path d="M25 14h6" stroke="currentColor" strokeWidth="2" /><circle cx="13" cy="19" r="3" fill="currentColor" /></>}
                    <path d={needsBE ? "M31 18v-6l4-1 5-5h10l5 5 4 1v6z" : "M18 18v-6l4-1 5-5h10l5 5 4 1v6z"} fill="currentColor" />
                    <circle cx={needsBE ? 37 : 24} cy="19" r="3" fill="currentColor" /><circle cx={needsBE ? 53 : 40} cy="19" r="3" fill="currentColor" />
                  </svg>
                  <span className="mt-1 text-xl font-black leading-none">{needsBE ? "BE" : "B"}</span>
                </motion.span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white/75">{t({ de: "Dein Ergebnis", fr: "Ton résultat" })}</p>
                  <p className="text-xl font-extrabold leading-tight sm:text-2xl">{needsBE ? t({ de: "Kategorie BE nötig", fr: "Catégorie BE nécessaire" }) : t({ de: "Kategorie B reicht", fr: "La catégorie B suffit" })}</p>
                </div>
              </div>
              <p className="relative mt-4 inline-flex items-center gap-2 rounded-2xl bg-white/15 px-3.5 py-2 text-sm font-semibold sm:rounded-full sm:py-1.5">
                <span aria-hidden="true">{needsBE ? "↑" : "✓"}</span>{t(fact)}
              </p>
              {needsBE && <Link href={BOOKING} className="relative mt-5 flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-5 font-semibold text-ink transition hover:bg-white/90">
                <span className="sm:hidden">{t({ de: "Jetzt anfragen", fr: "Demander maintenant" })}</span>
                <span className="hidden sm:inline">{t({ de: "Fahrstunde mit Anhänger anfragen", fr: "Demander une leçon avec remorque" })}</span> <Arrow />
              </Link>}
            </motion.div>
          </AnimatePresence>
          <p className="mt-5 text-xs leading-relaxed text-white/50">{t({ de: "Vereinfachte Übersicht. Zusätzlich darf die erlaubte Anhängelast deines Autos nicht überschritten werden.", fr: "Aperçu simplifié. La charge remorquable autorisée de ta voiture ne doit pas non plus être dépassée." })}</p>
        </div>
      </div>
    </motion.div>
  </section>;
}

const LEARN = [
  { title: { de: "Ankuppeln und Kontrolle", fr: "Atteler et contrôler" }, text: { de: "Anhänger sicher ankuppeln, Licht, Bremsen und Ladung prüfen.", fr: "Atteler la remorque en sécurité, vérifier feux, freins et chargement." }, icon: <><circle cx="7" cy="16" r="3" /><path d="M10 16h6M16 16l3-3M19 13V9" /></> },
  { title: { de: "Rückwärtsfahren", fr: "Marche arrière" }, text: { de: "Der Anhänger lenkt anders. Mit ein paar Tricks klappt es entspannt.", fr: "La remorque tourne autrement. Avec quelques astuces, ça devient facile." }, icon: <path d="M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3" /> },
  { title: { de: "Manövrieren", fr: "Manœuvrer" }, text: { de: "Parkieren, wenden und enge Stellen im Parcours meistern.", fr: "Parquer, faire demi-tour et maîtriser les passages étroits." }, icon: <path d="M4 20c4-8 12-8 16-16M4 20h5M4 20v-5" /> },
  { title: { de: "Länge und Gewicht", fr: "Longueur et poids" }, text: { de: "Längerer Bremsweg, grössere Kurven, mehr Abstand: so fährst du vorausschauend.", fr: "Freinage plus long, virages plus larges, plus de distance : conduire avec anticipation." }, icon: <path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4" /> },
];

export default function AnhaengerPage() {
  const t = useT();
  const reduce = useReducedMotion();
  const needs = [
    { de: "Du hast den Führerausweis Kategorie B.", fr: "Tu as le permis de conduire catégorie B." },
    { de: "Du brauchst einen Lernfahrausweis der Kategorie BE.", fr: "Il te faut un permis d’élève de catégorie BE." },
    { de: "Nothelferkurs und Theorieprüfung entfallen für die Kategorie BE.", fr: "Le cours de premiers secours et l’examen théorique ne sont pas nécessaires pour la catégorie BE." },
  ];
  const steps = [
    { title: { de: "Lernfahrausweis BE beantragen", fr: "Demander le permis d’élève BE" }, text: { de: "Mit deinem Führerausweis Kategorie B beantragst du beim Strassenverkehrsamt den Lernfahrausweis für die Kategorie BE.", fr: "Avec ton permis catégorie B, tu demandes le permis d’élève pour la catégorie BE auprès de l’office de la circulation routière." } },
    { title: { de: "Fahrstunden mit Anhänger", fr: "Leçons avec remorque" }, text: { de: "Ankuppeln, sicher fahren mit mehr Länge und Gewicht, Rückwärtsfahren und Manövrieren: Wir üben in deinem Tempo, bis du dich sicher fühlst.", fr: "Atteler, conduire en sécurité avec plus de longueur et de poids, reculer et manœuvrer : nous nous exerçons à ton rythme jusqu’à ce que tu te sentes sûr." } },
    { title: { de: "Praktische Prüfung", fr: "Examen pratique" }, text: { de: "Die Prüfung legst du mit einer Fahrzeugkombination ab, deren Gesamtgewicht über 3500 kg liegt.", fr: "Tu passes l’examen avec un ensemble de véhicules dont le poids total dépasse 3500 kg." } },
  ];
  return <div className="overflow-hidden bg-white pb-24 text-ink">
    {/* hero */}
    <section className="bg-[linear-gradient(180deg,#eef6f1,#ffffff)]">
      <div className="site-container grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1fr_1.15fr] lg:py-20">
        <div>
          <Link href="/#angebote" className="text-sm font-medium text-ink/60 hover:text-ink">{t({ de: "← Zurück zu Angeboten", fr: "← Retour aux offres" })}</Link>
          <h1 className="mt-5 text-[clamp(2.5rem,5.5vw,4.75rem)] font-extrabold leading-[1] tracking-tight">{t({ de: "Anhänger", fr: "Remorque" })}
            <span className="mt-3 block text-[clamp(1.5rem,3vw,2.5rem)] leading-tight text-accent-dark">{t({ de: "Kategorie BE", fr: "Catégorie BE" })}</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/70">{t({ de: "Wohnwagen, Pferdeanhänger oder Transportanhänger: Mit der Kategorie BE ziehst du auch grössere Anhänger sicher. Hüseyin begleitet dich bis zur Prüfung, auf Deutsch oder Französisch.", fr: "Caravane, remorque pour chevaux ou remorque de transport : avec la catégorie BE, tu tractes aussi de plus grandes remorques en toute sécurité. Hüseyin t’accompagne jusqu’à l’examen, en allemand ou en français." })}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={BOOKING} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 font-semibold text-white shadow-lg shadow-accent/25 transition hover:bg-accent-hover">{t({ de: "Fahrstunde anfragen", fr: "Demander une leçon" })} <Arrow /></Link>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold shadow-sm ring-1 ring-ink/10 transition hover:bg-[#f6f8f7]"><WhatsAppIcon className="h-5 w-5 text-[#1f9d55]" />WhatsApp</a>
          </div>
          <ul className="mt-8 flex flex-wrap gap-2">
            {[{ de: "Preis auf Anfrage", fr: "Prix sur demande" }, { de: "Deutsch / Französisch", fr: "Allemand / français" }, { de: "Biel/Bienne", fr: "Bienne" }].map(chip => <li key={chip.de} className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-ink/75 shadow-sm ring-1 ring-ink/5">{t(chip)}</li>)}
          </ul>
        </div>

        <motion.div initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }} className="relative">
          <div className="relative aspect-[1448/1086] overflow-hidden rounded-[28px] shadow-2xl shadow-ink/15">
            <Image src={PHOTO} alt={t({ de: "Fahrschulauto mit Anhänger im Parcours", fr: "Voiture d’auto-école avec remorque sur le parcours" })} fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
          </div>
          {/* Swiss-style blue information sign, same as on the other offer pages */}
          <motion.div
            initial={{ rotate: -4 }}
            animate={reduce ? undefined : { rotate: [-4, 1.5, -7, -1.5, -5, -4] }}
            transition={{ duration: 1.6, delay: 0.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 4 }}
            style={{ originX: 0.5, originY: 0 }}
            className="absolute -bottom-8 -left-2 cursor-default rounded-xl bg-[#0b57a4] p-1.5 shadow-xl sm:-left-6">
            <div className="rounded-lg border-[3px] border-white px-5 py-3 text-white">
              <p className="text-sm font-semibold text-white/85">{t({ de: "Anhänger", fr: "Remorque" })}</p>
              <p className="text-3xl font-extrabold">{t({ de: "Kategorie BE", fr: "Catégorie BE" })}</p>
              <p className="text-sm font-medium">{t({ de: "über 3500 kg zusammen", fr: "plus de 3500 kg au total" })}</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>

    <WeightCheck />

    {/* what you learn */}
    <section className="site-container mt-24 sm:mt-28">
      <motion.h2 {...reveal} className="text-center text-[clamp(2rem,4vw,3.25rem)] font-extrabold tracking-tight">{t({ de: "Das üben wir zusammen", fr: "Ce que nous travaillons ensemble" })}</motion.h2>
      <div className="mt-12 grid grid-cols-2 gap-3 hyphens-auto sm:hyphens-manual sm:gap-5 lg:grid-cols-4">
        {LEARN.map((l, i) => <motion.div key={l.title.de} {...reveal} transition={{ duration: 0.6, delay: i * 0.1 }}
          className="group rounded-3xl bg-[#f3f8f5] p-4 transition sm:p-7 duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-xl motion-reduce:transform-none">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-accent shadow-sm sm:h-14 sm:w-14 transition duration-300 group-hover:bg-accent group-hover:text-white">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-7 w-7">{l.icon}</svg>
          </span>
          <h3 className="mt-4 text-base font-bold leading-snug sm:mt-5 sm:text-xl">{t(l.title)}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink/65 sm:text-base">{t(l.text)}</p>
        </motion.div>)}
      </div>
    </section>

    {/* needs + process */}
    <section className="site-container mt-24 sm:mt-28">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <motion.div {...reveal} className="rounded-[28px] border border-ink/10 bg-white p-7 shadow-sm sm:p-10 lg:self-start">
          <h2 className="text-[clamp(1.75rem,3.2vw,2.5rem)] font-extrabold leading-tight tracking-tight">{t({ de: "Das brauchst du", fr: "Ce qu’il te faut" })}</h2>
          <ul className="mt-6 space-y-4">
            {needs.map(n => <li key={n.de} className="flex items-start gap-3 leading-relaxed">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#eef6f1] text-accent"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-3.5 w-3.5"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
              {t(n)}
            </li>)}
          </ul>
        </motion.div>
        <div>
          <motion.h2 {...reveal} className="text-[clamp(1.75rem,3.2vw,2.5rem)] font-extrabold leading-tight tracking-tight">{t({ de: "So kommst du zur Kategorie BE", fr: "Ton chemin vers la catégorie BE" })}</motion.h2>
          <ol className="relative mt-8 space-y-8 before:absolute before:bottom-6 before:left-[21px] before:top-6 before:w-0.5 before:bg-[linear-gradient(180deg,#1d6ff2,#14b3a0,#3ddc84)]">
            {steps.map((s, i) => <motion.li key={s.title.de} {...reveal} transition={{ duration: 0.6, delay: i * 0.12 }} className="relative flex gap-5">
              <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-lg font-bold text-white ring-4 ring-white">{i + 1}</span>
              <div className="pt-1.5">
                <h3 className="text-xl font-bold">{t(s.title)}</h3>
                <p className="mt-2 leading-relaxed text-ink/65">{t(s.text)}</p>
              </div>
            </motion.li>)}
          </ol>
          <p className="mt-8 text-sm text-ink/55">{t({ de: "Quellen: Strassenverkehrsamt Kanton Bern und Kanton Aargau. Stand: Dezember 2026.", fr: "Sources : offices de la circulation routière des cantons de Berne et d’Argovie. État : décembre 2026." })}</p>
        </div>
      </div>
    </section>

    <Faq items={FAQ} />

    {/* closing call to action */}
    <section className="site-container mt-24 sm:mt-28">
      <motion.div {...reveal} className="relative overflow-hidden rounded-[32px] bg-accent px-6 py-12 text-center text-white sm:px-12 sm:py-16">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <h2 className="relative text-[clamp(2rem,4vw,3rem)] font-extrabold leading-tight tracking-tight">{t({ de: "Bereit für mehr Gewicht?", fr: "Prêt pour plus de poids ?" })}</h2>
        <p className="relative mx-auto mt-4 max-w-xl text-lg leading-relaxed text-white/85">{t({ de: "Schick eine Anfrage. Sobald sie ankommt, meldet sich Hüseyin so schnell wie möglich persönlich bei dir.", fr: "Envoie une demande. Dès qu’elle arrive, Hüseyin te répond personnellement le plus vite possible." })}</p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Link href={BOOKING} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-ink transition hover:bg-white/90">{t({ de: "Anfrage senden", fr: "Envoyer une demande" })} <Arrow /></Link>
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white/15 px-6 font-semibold ring-1 ring-white/30 transition hover:bg-white/25"><WhatsAppIcon className="h-5 w-5" />WhatsApp</a>
        </div>
      </motion.div>
    </section>

    <MoreOffers current="be" />
  </div>;
}
