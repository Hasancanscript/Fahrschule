"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import PlanToggle from "@/components/PlanToggle";
import { MoreOffers } from "@/components/OfferExtras";
import { Faq, type FaqItem } from "@/components/FahrstundePage";
import { useDrivingPlan } from "@/lib/use-driving-plan";
import type { DrivingStep } from "@/lib/driving-steps";
import { useT } from "@/lib/i18n";

// Ratgeber: Weg zum Führerausweis Kategorie B. Schritte und Regeln kommen aus driving-steps.ts
// (bis Ende 2026 der bisherige Ablauf, ab 1. Januar 2027 automatisch der neue).

const WHATSAPP = "https://wa.me/41787778161?text=Hallo%20H%C3%BCseyin%2C%20ich%20m%C3%B6chte%20den%20F%C3%BChrerausweis%20machen";
const LFA_URL = "https://www.svsa.sid.be.ch/de/start/lernfahrer/lernfahrausweis/";
const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.6 } };
const Arrow = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

/* ---------- Road sign for each step ---------- */
type SignKind = "eye" | "aid" | "form" | "vku" | "theory" | "learner" | "lesson" | "exam" | "probe";
function signKind(step: DrivingStep): SignKind {
  const title = step.title.de;
  if (title.includes("Sehtest")) return "eye";
  if (title.includes("Nothelfer")) return "aid";
  if (title.includes("Gesuch")) return "form";
  if (title.includes("VKU")) return "vku";
  if (title.includes("Theorie")) return "theory";
  if (title.includes("Lernfahrausweis")) return "learner";
  if (title.includes("Fahrstunden")) return "lesson";
  if (title.includes("Praktische")) return "exam";
  return "probe";
}
const ICONS: Record<Exclude<SignKind, "aid" | "learner">, React.ReactNode> = {
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  form: <><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5M10 13h6M10 17h6" /></>,
  vku: <path d="M12 4v3M12 10.5v3M12 17v3M4 21L9 3M20 21L15 3" />,
  theory: <><path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z" /><path d="M4 20a2 2 0 0 0 2 1h13v-3M9 7.5h6M9 11h4" /></>,
  lesson: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2.5" /><path d="M3.5 10.5h6M14.5 10.5h6M12 14.5V21" /></>,
  exam: <path d="M6 21V4M6 4h11l-2.5 4L17 12H6" />,
  probe: <><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" /><path d="M9 12l2 2 4-4" /></>,
};
function StepSign({ step, size = "sm" }: { step: DrivingStep; size?: "sm" | "lg" }) {
  const kind = signKind(step);
  const big = size === "lg";
  const box = big ? "h-36 w-36 rounded-2xl p-2" : "h-14 w-14 rounded-xl p-1";
  const inner = `flex h-full w-full items-center justify-center border-white text-white ${big ? "rounded-xl border-4" : "rounded-lg border-2"}`;
  const color = kind === "aid" ? "bg-[#0f8a3c]" : "bg-[#0b57a4]";
  return <span className={`flex shrink-0 shadow-lg ${box} ${color}`} aria-hidden="true">
    <span className={inner}>
      {kind === "aid" ? <span className={`relative ${big ? "h-16 w-16" : "h-7 w-7"}`}><span className="absolute left-1/2 top-0 h-full w-[34%] -translate-x-1/2 rounded-sm bg-white" /><span className="absolute left-0 top-1/2 h-[34%] w-full -translate-y-1/2 rounded-sm bg-white" /></span>
        : kind === "learner" ? <span className={`font-black leading-none ${big ? "text-7xl" : "text-3xl"}`}>L</span>
          : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={big ? 1.6 : 2} strokeLinecap="round" strokeLinejoin="round" className={big ? "h-20 w-20" : "h-8 w-8"}>{ICONS[kind]}</svg>}
    </span>
  </span>;
}

/* ---------- One step card; tells the page when it is in the middle of the screen ---------- */
function StepCard({ step, index, active, onActive }: { step: DrivingStep; index: number; active: boolean; onActive: (i: number) => void }) {
  const t = useT();
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: "-45% 0px -50% 0px" });
  useEffect(() => { if (inView) onActive(index); }, [inView, index, onActive]);
  return <li ref={ref}>
    <motion.article {...reveal}
      className={`rounded-3xl border p-5 transition duration-500 sm:p-8 ${active ? "border-accent/30 bg-white shadow-xl" : "border-ink/10 bg-white/70 shadow-sm"}`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
        <span className="lg:hidden"><StepSign step={step} /></span>
        <div className="min-w-0 flex-1">
          <p className={`text-sm font-bold transition ${active ? "text-accent" : "text-ink/45"}`}>{t({ de: `Schritt ${index + 1}`, fr: `Étape ${index + 1}` })}</p>
          <h3 className="mt-1 text-xl font-bold sm:text-2xl">{t(step.title)}</h3>
          {step.banner && <p className="mt-3 inline-flex rounded-full bg-[#fff4cc] px-3 py-1 text-sm font-semibold text-[#7a5a00]">{t(step.banner)}</p>}
          <p className="mt-3 leading-relaxed text-ink/70">{t(step.text)}</p>
          {step.links && <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            {step.links.map(link => {
              const external = link.href.startsWith("http");
              const cls = "inline-flex items-center gap-1.5 font-semibold text-accent-dark hover:underline";
              return external
                ? <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className={cls}>{t(link.label)} <span aria-hidden="true">↗</span></a>
                : <Link key={link.href} href={link.href} className={cls}>{t(link.label)} <Arrow /></Link>;
            })}
          </div>}
        </div>
      </div>
    </motion.article>
  </li>;
}

/* ---------- The steps with a sticky sign panel on large screens ---------- */
function StepGuide() {
  const t = useT();
  const reduce = useReducedMotion();
  const { plan, setPlan, canChoose, steps, rules, sourceUrl } = useDrivingPlan();
  const [active, setActive] = useState(0);
  const current = steps[Math.min(active, steps.length - 1)];

  return <section id="schritte" className="scroll-mt-24 bg-[#f3f8f5] py-20 sm:py-24">
    <div className="site-container">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <motion.div {...reveal}>
          <h2 className="text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-tight tracking-tight">{t({ de: `In ${steps.length} Schritten zum Ausweis`, fr: `Le permis en ${steps.length} étapes` })}</h2>
          <p className="mt-3 max-w-xl text-lg text-ink/65">{t({ de: "So läuft es im Kanton Bern ab. Scroll einfach durch, Schritt für Schritt.", fr: "Voici comment cela se passe dans le canton de Berne. Fais défiler, étape par étape." })}</p>
        </motion.div>
        {canChoose && <PlanToggle plan={plan} onChange={p => { setPlan(p); setActive(0); }} />}
      </div>

      <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[360px_1fr] lg:gap-14">
        {/* sticky panel */}
        <div className="hidden lg:block">
          <div className="sticky top-28 rounded-[28px] bg-[#0b1116] p-8 text-white shadow-2xl">
            <div className="flex justify-center py-4">
              <motion.div animate={reduce ? undefined : { rotate: [-3, 1.5, -5, -1, -3] }} transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 4 }} style={{ originY: 0 }}>
                <AnimatePresence mode="wait">
                  <motion.div key={`${plan}-${active}`} initial={reduce ? false : { rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={reduce ? undefined : { rotateY: -90, opacity: 0 }} transition={{ duration: 0.25 }}>
                    <StepSign step={current} size="lg" />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </div>
            <p className="mt-6 text-center text-sm font-semibold text-white/55">{t({ de: `Schritt ${active + 1} von ${steps.length}`, fr: `Étape ${active + 1} sur ${steps.length}` })}</p>
            <AnimatePresence mode="wait">
              <motion.p key={`${plan}-${active}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
                className="mt-2 min-h-[3.5rem] text-center text-xl font-bold leading-snug">{t(current.title)}</motion.p>
            </AnimatePresence>
            <div className="mt-6 flex gap-1.5">
              {steps.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i <= active ? "bg-[linear-gradient(90deg,#1d6ff2,#3ddc84)]" : "bg-white/12"}`} />)}
            </div>
            <Link href="/booking?offer=single" className="mt-8 flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent font-semibold text-white transition hover:bg-accent-hover">{t({ de: "Fahrstunde anfragen", fr: "Demander une leçon" })} <Arrow /></Link>
          </div>
        </div>

        {/* step list */}
        <div>
          {/* phones and tablets: small progress bar that stays at the top while scrolling through the steps */}
          <div className="sticky top-[76px] z-20 mb-5 lg:hidden">
            <div className="flex items-center gap-3 rounded-2xl bg-[#0b1116] p-3 pr-4 text-white shadow-xl">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-base font-extrabold">{active + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white/55">{t({ de: `Schritt ${active + 1} von ${steps.length}`, fr: `Étape ${active + 1} sur ${steps.length}` })}</p>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p key={`${plan}-${active}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}
                    className="truncate text-sm font-bold">{t(current.title)}</motion.p>
                </AnimatePresence>
                <div className="mt-2 flex gap-1">
                  {steps.map((_, i) => <span key={i} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i <= active ? "bg-[linear-gradient(90deg,#1d6ff2,#3ddc84)]" : "bg-white/15"}`} />)}
                </div>
              </div>
            </div>
          </div>
          <AnimatePresence mode="wait">
            <motion.ol key={plan} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="space-y-4 sm:space-y-5">
              {steps.map((step, i) => <StepCard key={step.title.de} step={step} index={i} active={i === active} onActive={setActive} />)}
            </motion.ol>
          </AnimatePresence>
          <motion.div {...reveal} className="mt-8 rounded-3xl border border-[#f2d675] bg-[#fffaeb] p-6 sm:p-8">
            <h3 className="text-xl font-bold">{t(rules.title)}</h3>
            <p className="mt-2 leading-relaxed text-ink/70">{t(rules.text)}</p>
            <p className="mt-3 text-sm text-ink/60">{t({ de: "Wenn du schon einen Führerausweis besitzt, können einzelne Schritte entfallen.", fr: "Si tu possèdes déjà un permis, certaines étapes peuvent être supprimées." })}</p>
            <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex text-sm font-semibold text-accent-dark hover:underline">{t(rules.sourceLabel)} <span aria-hidden="true" className="ml-1">↗</span></a>
          </motion.div>
        </div>
      </div>
    </div>
  </section>;
}

/* ---------- Key numbers ---------- */
function KeyNumbers() {
  const t = useT();
  const items = [
    { value: "17", unit: { de: "Jahre", fr: "ans" }, text: { de: "Ab diesem Alter gibt es den Lernfahrausweis für Kategorie B.", fr: "Dès cet âge, tu peux obtenir le permis d’élève de catégorie B." } },
    { value: "24", unit: { de: "Monate", fr: "mois" }, text: { de: "So lange ist der Lernfahrausweis gültig.", fr: "C’est la durée de validité du permis d’élève." } },
    { value: "12", unit: { de: "Monate", fr: "mois" }, text: { de: "Lernphase bis zur Prüfung, wenn du den Lernfahrausweis vor 20 erhältst.", fr: "Phase d’apprentissage avant l’examen si tu obtiens le permis d’élève avant 20 ans." } },
    { value: "3", unit: { de: "Jahre", fr: "ans" }, text: { de: "Probezeit nach der bestandenen Prüfung.", fr: "Période d’essai après la réussite de l’examen." } },
  ];
  return <section className="site-container mt-20 sm:mt-24">
    <motion.h2 {...reveal} className="text-center text-[clamp(2rem,4vw,3.25rem)] font-extrabold tracking-tight">{t({ de: "Die wichtigsten Zahlen", fr: "Les chiffres clés" })}</motion.h2>
    <div className="mt-10 grid grid-cols-2 gap-3 hyphens-auto sm:hyphens-manual sm:gap-5 lg:grid-cols-4">
      {items.map((it, i) => <motion.div key={it.value + it.unit.de} {...reveal} transition={{ duration: 0.6, delay: i * 0.1 }}
        className="rounded-3xl border border-ink/10 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl motion-reduce:transform-none sm:p-7">
        <p className="flex flex-wrap items-baseline gap-x-2"><span className="bg-[linear-gradient(90deg,#0848cc,#14b3a0)] bg-clip-text text-5xl sm:text-6xl font-extrabold tracking-tight text-transparent">{it.value}</span><span className="text-lg font-bold text-ink/70 sm:text-xl">{t(it.unit)}</span></p>
        <p className="mt-2 text-sm leading-relaxed text-ink/65 sm:mt-3 sm:text-base">{t(it.text)}</p>
      </motion.div>)}
    </div>
  </section>;
}

/* ---------- Checklist for the learner permit application ---------- */
function Checklist() {
  const t = useT();
  const items = [
    { de: "Sehtest, höchstens 24 Monate alt", fr: "Test de vue de moins de 24 mois" },
    { de: "Aktuelles Passfoto", fr: "Photo passeport récente" },
    { de: "Nachweis Nothelferkurs", fr: "Attestation du cours de premiers secours" },
    { de: "Pass oder ID für die Identitätsprüfung", fr: "Passeport ou carte d’identité pour vérifier ton identité" },
    { de: "Gesuch ausgefüllt", fr: "Demande remplie" },
  ];
  const [done, setDone] = useState<boolean[]>(() => items.map(() => false));
  const count = done.filter(Boolean).length;
  const all = count === items.length;
  const circle = 2 * Math.PI * 42;
  return <section className="site-container mt-20 sm:mt-24">
    <motion.div {...reveal} className="relative overflow-hidden rounded-[32px] bg-[#0b1116] px-6 py-12 text-white sm:px-12 sm:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#1d6ff2]/20 blur-3xl" />
      <div className="relative grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-16">
        <div>
          <h2 className="text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-tight tracking-tight">{t({ de: "Bereit für dein Gesuch?", fr: "Prêt pour ta demande ?" })}</h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-white/70">{t({ de: "Hak ab, was du schon hast. Wenn alles bereit ist, reichst du das Gesuch für den Lernfahrausweis persönlich ein.", fr: "Coche ce que tu as déjà. Quand tout est prêt, tu déposes personnellement la demande de permis d’élève." })}</p>
          <div className="mt-8 flex items-center gap-5">
            <svg viewBox="0 0 100 100" className="h-24 w-24 -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="9" />
              <motion.circle cx="50" cy="50" r="42" fill="none" stroke="url(#check-grad)" strokeWidth="9" strokeLinecap="round" strokeDasharray={circle}
                animate={{ strokeDashoffset: circle * (1 - count / items.length) }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
              <defs><linearGradient id="check-grad" x1="0" x2="1"><stop offset="0" stopColor="#1d6ff2" /><stop offset="1" stopColor="#3ddc84" /></linearGradient></defs>
            </svg>
            <div aria-live="polite">
              <p className="text-3xl font-extrabold tabular-nums">{count} / {items.length}</p>
              <p className="text-white/65">{all ? t({ de: "Alles bereit, super!", fr: "Tout est prêt, super !" }) : t({ de: "bereit", fr: "prêt" })}</p>
            </div>
          </div>
          <AnimatePresence>
            {all && <motion.a initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} href={LFA_URL} target="_blank" rel="noopener noreferrer"
              className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-ink transition hover:bg-white/90">{t({ de: "So reichst du das Gesuch ein", fr: "Comment déposer la demande" })} <span aria-hidden="true">↗</span></motion.a>}
          </AnimatePresence>
        </div>
        <ul className="space-y-3">
          {items.map((it, i) => <li key={it.de}>
            <button type="button" aria-pressed={done[i]} onClick={() => setDone(d => d.map((v, j) => (j === i ? !v : v)))}
              className={`flex min-h-16 w-full items-center gap-4 rounded-2xl px-5 py-4 text-left text-lg font-semibold transition duration-300 ${done[i] ? "bg-accent text-white" : "bg-white/[0.07] text-white/85 ring-1 ring-white/10 hover:bg-white/[0.12]"}`}>
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition ${done[i] ? "border-white bg-white text-accent" : "border-white/40"}`}>
                <AnimatePresence>{done[i] && <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4"><path d="M5 12.5l4.5 4.5L19 7.5" /></motion.svg>}</AnimatePresence>
              </span>
              {t(it)}
            </button>
          </li>)}
        </ul>
      </div>
    </motion.div>
  </section>;
}

const FAQ: FaqItem[] = [
  { q: { de: "Ab wann kann ich anfangen?", fr: "Quand puis-je commencer ?" }, a: { de: "Den Lernfahrausweis für die Kategorie B gibt es ab 17 Jahren. Sehtest und Nothelferkurs kannst du schon vorher erledigen.", fr: "Le permis d’élève de catégorie B est possible dès 17 ans. Tu peux faire le test de vue et le cours de premiers secours avant." } },
  { q: { de: "Darf ich auch privat üben?", fr: "Puis-je aussi m’exercer en privé ?" }, a: { de: "Ja, mit dem Lernfahrausweis und einer Begleitperson. Sie muss mindestens 23 Jahre alt sein, seit mindestens 3 Jahren den Führerausweis Kategorie B haben und darf nicht mehr auf Probe sein. Das blaue L-Schild muss gut sichtbar am Auto sein.", fr: "Oui, avec le permis d’élève et une personne accompagnante. Elle doit avoir au moins 23 ans, posséder le permis catégorie B depuis au moins 3 ans et ne plus être en période d’essai. Le panneau bleu L doit être bien visible sur la voiture." } },
  { q: { de: "Muss ich ein Jahr bis zur Prüfung warten?", fr: "Dois-je attendre un an avant l’examen ?" }, a: { de: "Nur wenn du den Lernfahrausweis vor deinem 20. Geburtstag erhältst. Dann gilt eine Lernphase von zwölf Monaten. Ab 20 kannst du die Prüfung machen, sobald du bereit bist.", fr: "Seulement si tu obtiens le permis d’élève avant tes 20 ans. Une phase d’apprentissage de douze mois s’applique alors. Dès 20 ans, tu peux passer l’examen dès que tu es prêt." } },
  { q: { de: "Was ändert sich ab 2027?", fr: "Qu’est-ce qui change dès 2027 ?" }, a: { de: "Ab 1. Januar 2027 machst du den VKU vor der Theorieprüfung. Die Theorieprüfung hat dann 55 Fragen und enthält auch Inhalte aus dem VKU.", fr: "Dès le 1er janvier 2027, tu suis l’ECR avant l’examen théorique. L’examen comptera alors 55 questions, y compris des contenus de l’ECR." } },
  { q: { de: "Wie viele Fahrstunden brauche ich?", fr: "De combien de leçons ai-je besoin ?" }, a: { de: "Das ist bei allen anders. Nach den ersten Lektionen sagt dir Hüseyin ehrlich, wo du stehst und wie viele Stunden noch sinnvoll sind.", fr: "C’est différent pour chacun. Après les premières leçons, Hüseyin te dit honnêtement où tu en es et combien de leçons sont encore utiles." } },
];

export default function AutoPage() {
  const t = useT();
  const reduce = useReducedMotion();
  const { steps } = useDrivingPlan();
  return <div className="overflow-x-clip bg-white pb-24 text-ink">
    {/* hero */}
    <section className="bg-[linear-gradient(180deg,#eef6f1,#ffffff)]">
      <div className="site-container grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1fr_1.15fr] lg:py-20">
        <div>
          <Link href="/#angebote" className="text-sm font-medium text-ink/60 hover:text-ink">{t({ de: "← Zurück zu Angeboten", fr: "← Retour aux offres" })}</Link>
          <h1 className="mt-5 text-[clamp(2.5rem,5.5vw,4.75rem)] font-extrabold leading-[1] tracking-tight">{t({ de: "Dein Weg zum", fr: "Ton chemin vers le" })}
            <span className="mt-2 block text-accent-dark">{t({ de: "Führerausweis", fr: "permis de conduire" })}</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/70">{t({ de: "Vom Sehtest bis zur bestandenen Prüfung: Hier siehst du alle Schritte für die Kategorie B im Kanton Bern, einfach erklärt.", fr: "Du test de vue à la réussite de l’examen : voici toutes les étapes pour la catégorie B dans le canton de Berne, expliquées simplement." })}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#schritte" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 font-semibold text-white shadow-lg shadow-accent/25 transition hover:bg-accent-hover">{t({ de: "Zu den Schritten", fr: "Voir les étapes" })} <span aria-hidden="true">↓</span></a>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold shadow-sm ring-1 ring-ink/10 transition hover:bg-[#f6f8f7]"><WhatsAppIcon className="h-5 w-5 text-[#1f9d55]" />{t({ de: "Frage stellen", fr: "Poser une question" })}</a>
          </div>
          <ul className="mt-8 flex flex-wrap gap-2">
            {[{ de: "Kategorie B", fr: "Catégorie B" }, { de: "Deutsch / Französisch", fr: "Allemand / français" }, { de: "Biel/Bienne", fr: "Bienne" }].map(chip => <li key={chip.de} className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-ink/75 shadow-sm ring-1 ring-ink/5">{t(chip)}</li>)}
          </ul>
        </div>

        <motion.div initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }} className="relative">
          <div className="relative aspect-[1672/941] overflow-hidden rounded-[28px] shadow-2xl shadow-ink/15">
            <Image src="/5er-abo-bmw-regen-nacht.png?v=20261206" alt={t({ de: "Fahrschulauto und drei Personen vor alpiner Bergkulisse", fr: "Voiture d’auto-école et trois personnes devant les montagnes" })} fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
          </div>
          {/* Swiss-style blue information sign, same as on the other offer pages */}
          <motion.div
            initial={{ rotate: -4 }}
            animate={reduce ? undefined : { rotate: [-4, 1.5, -7, -1.5, -5, -4] }}
            transition={{ duration: 1.6, delay: 0.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 4 }}
            style={{ originX: 0.5, originY: 0 }}
            className="absolute -bottom-8 -left-2 cursor-default rounded-xl bg-[#0b57a4] p-1.5 shadow-xl sm:-left-6">
            <div className="rounded-lg border-[3px] border-white px-5 py-3 text-white">
              <p className="text-sm font-semibold text-white/85">{t({ de: "Kategorie B", fr: "Catégorie B" })}</p>
              <p className="text-3xl font-extrabold">{t({ de: `${steps.length} Schritte`, fr: `${steps.length} étapes` })}</p>
              <p className="text-sm font-medium">{t({ de: "bis zum Führerausweis", fr: "jusqu’au permis" })}</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>

    <KeyNumbers />
    <div className="mt-20 sm:mt-24"><StepGuide /></div>
    <Checklist />
    <Faq items={FAQ} />
    <MoreOffers />
  </div>;
}
