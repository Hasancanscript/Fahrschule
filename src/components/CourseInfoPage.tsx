"use client";
import TranslatedContent from "@/components/TranslatedContent";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useOffers } from "@/lib/use-offers";
import { formatPrice } from "@/lib/pricing";
import InquiryForm from "@/components/InquiryForm";
import VkuCourses from "@/components/VkuCourses";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { Faq, type FaqItem } from "@/components/FahrstundePage";
import { MoreOffers } from "@/components/OfferExtras";
import { hasVkuCourses } from "@/lib/vku-courses";

type Topic = { title: string; text: string };

const WHATSAPP = "https://wa.me/41787778161";
const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.6 } };
const Arrow = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

/* Swiss road sign shapes used as numbers on the VKU page */
function RoadSign({ index }: { index: number }) {
  const n = index + 1;
  const text = (fill: string) => <text x="32" y="38" textAnchor="middle" fontSize="20" fontWeight="800" fill={fill} fontFamily="inherit">{n}</text>;
  const shapes = [
    <svg key="t" viewBox="0 0 64 64" className="h-16 w-16"><path d="M32 6 60 56H4Z" fill="#fff" stroke="#e30613" strokeWidth="6" strokeLinejoin="round" /><text x="32" y="48" textAnchor="middle" fontSize="18" fontWeight="800" fill="#141a17">{n}</text></svg>,
    <svg key="c" viewBox="0 0 64 64" className="h-16 w-16"><circle cx="32" cy="32" r="28" fill="#0b57a4" stroke="#fff" strokeWidth="3" />{text("#fff")}</svg>,
    <svg key="s" viewBox="0 0 64 64" className="h-16 w-16"><rect x="5" y="5" width="54" height="54" rx="6" fill="#0b57a4" stroke="#fff" strokeWidth="3" /><rect x="10" y="10" width="44" height="44" rx="3" fill="none" stroke="#fff" strokeWidth="2" />{text("#fff")}</svg>,
    <svg key="d" viewBox="0 0 64 64" className="h-16 w-16"><path d="M32 3 61 32 32 61 3 32Z" fill="#fff" stroke="#141a17" strokeWidth="2" /><path d="M32 12 52 32 32 52 12 32Z" fill="#ffc93f" />{text("#141a17")}</svg>,
    <svg key="o" viewBox="0 0 64 64" className="h-16 w-16"><path d="M21 4h22l17 17v22L43 60H21L4 43V21Z" fill="#e30613" stroke="#fff" strokeWidth="3" />{text("#fff")}</svg>,
  ];
  return <span aria-hidden="true" className="drop-shadow-md">{shapes[index % shapes.length]}</span>;
}

// Fragen zu den Kursen. Die Regeln ab 2027 stammen aus den offiziellen Angaben von ASTRA und den Kantonen,
// Gruppenkurse und Termine aus der FAQ der Startseite.
const VKU_FAQ: FaqItem[] = [
  {
    q: { de: "Wann muss ich den VKU machen?", fr: "Quand dois-je suivre l’ECR ?" },
    a: { de: "Ab dem 1. Januar 2027 musst du den VKU abgeschlossen haben, bevor du dich zur Theorieprüfung anmelden kannst.", fr: "Dès le 1er janvier 2027, tu dois avoir suivi l’ECR avant de pouvoir t’inscrire à l’examen théorique." },
  },
  {
    q: { de: "Brauche ich für den VKU einen Lernfahrausweis?", fr: "Ai-je besoin d’un permis d’élève pour l’ECR ?" },
    a: { de: "Ab dem 1. Januar 2027 nicht mehr. Du kannst den VKU dann frühestens sechs Monate vor Erreichen des Mindestalters besuchen.", fr: "Plus à partir du 1er janvier 2027. Tu pourras alors suivre l’ECR au plus tôt six mois avant d’atteindre l’âge minimum." },
  },
  {
    q: { de: "Kommt der VKU in der Theorieprüfung vor?", fr: "L’ECR fait-il partie de l’examen théorique ?" },
    a: { de: "Ja. Ab 2027 werden die Inhalte des VKU in der Theorieprüfung abgefragt. Der Kurs ist also auch eine gute Vorbereitung auf die Prüfung.", fr: "Oui. Dès 2027, le contenu de l’ECR sera évalué lors de l’examen théorique. Le cours est donc aussi une bonne préparation à l’examen." },
  },
  {
    q: { de: "Findet der VKU in einer Gruppe statt?", fr: "L’ECR se déroule-t-il en groupe ?" },
    a: { de: "Ja, der VKU findet in einer Gruppe statt. Die freien Plätze siehst du direkt bei den Terminen auf dieser Seite.", fr: "Oui, l’ECR se déroule en groupe. Tu vois les places libres directement dans les dates sur cette page." },
  },
];

const FIRSTAID_FAQ: FaqItem[] = [
  {
    q: { de: "Brauche ich den Nothelferkurs für den Lernfahrausweis?", fr: "Ai-je besoin du cours de premiers secours pour le permis d’élève ?" },
    a: { de: "Ja. Für das Gesuch um den Lernfahrausweis brauchst du im Kanton Bern eine Kopie deines Nothelferausweises, zusammen mit einem Sehtest und einem Passfoto.", fr: "Oui. Dans le canton de Berne, la demande de permis d’élève nécessite une copie de ton attestation de premiers secours, avec un test de la vue et une photo passeport." },
  },
  {
    q: { de: "Wann sollte ich den Nothelferkurs machen?", fr: "Quand devrais-je suivre le cours de premiers secours ?" },
    a: { de: "Am besten bevor du das Gesuch um den Lernfahrausweis einreichst, denn der Nothelferausweis gehört zu den Unterlagen.", fr: "Idéalement avant de déposer ta demande de permis d’élève, car l’attestation de premiers secours fait partie des documents." },
  },
  {
    q: { de: "Findet der Nothelferkurs in einer Gruppe statt?", fr: "Le cours de premiers secours se déroule-t-il en groupe ?" },
    a: { de: "Ja. Schick uns eine Anfrage und wir sagen dir den nächsten freien Termin.", fr: "Oui. Envoie-nous une demande et nous te donnons la prochaine date libre." },
  },
];

/* ---------- Patient monitor for the Nothelferkurs ---------- */

// Six beats on 1000 px, so the curves repeat seamlessly when they scroll
const BEAT = 1000 / 6;
const BEATS = [0, 1, 2, 3, 4, 5].map(k => +(20 + k * BEAT).toFixed(1));
// green: ECG with P wave, QRS spike and T wave
const ECG = "M0 50 " + BEATS.map(x => `H${x} Q${x + 10} 41 ${x + 20} 50 H${x + 30} L${x + 35} 57 L${x + 41} 6 L${x + 47} 66 L${x + 53} 50 H${x + 68} Q${x + 84} 33 ${x + 100} 50`).join(" ") + " H1000";
// red: arterial pressure curve with the small notch after each peak
const PRESSURE = "M0 62 " + BEATS.map(x => `H${x + 4} C${x + 12} 62 ${x + 18} 12 ${x + 30} 12 C${x + 42} 12 ${x + 52} 40 ${x + 62} 42 Q${x + 70} 30 ${x + 80} 37 C${x + 100} 50 ${x + 125} 60 ${x + 145} 62`).join(" ") + " H1000";
// yellow: breathing curve, slow and a bit irregular
const BREATH = "M0 45 " + Array.from({ length: 201 }, (_, i) => {
  const x = i * 5;
  const y = 45 - 20 * Math.sin((2 * Math.PI * x) / (1000 / 7)) * (0.7 + 0.3 * Math.sin((2 * Math.PI * x) / 500)) - 5 * Math.sin((2 * Math.PI * x) / (1000 / 24));
  return `L${x} ${y.toFixed(1)}`;
}).join(" ");
const SWEEP_SECONDS = 4.5;

function HeartMonitor() {
  const reduce = useReducedMotion();
  const id = useId().replace(/:/g, "");
  // Position of the drawing pen, runs from left to right again and again
  const head = useMotionValue(reduce ? 1000 : 0);
  useEffect(() => {
    if (reduce) return;
    const controls = animate(head, [0, 1000], { duration: SWEEP_SECONDS, ease: "linear", repeat: Infinity });
    return () => controls.stop();
  }, [head, reduce]);
  const traces = [
    { d: ECG, color: "#00a04a", y: 0 },
    { d: PRESSURE, color: "#e5243b", y: 95 },
    { d: BREATH, color: "#e09b00", y: 190 },
  ];
  const beat = reduce ? undefined : { scale: [1, 1.35, 1] };

  return <motion.div {...reveal} aria-hidden="true" className="mb-8 overflow-hidden rounded-[28px] bg-white shadow-[0_20px_50px_-25px_rgba(20,26,23,0.35)] ring-1 ring-ink/10">
    <div className="flex items-center justify-between bg-[#1d4ed8] px-5 py-2.5 text-sm font-semibold text-white">
      <span>Nothelferkurs</span><span className="flex items-center gap-2"><span className="h-2 w-2 animate-pulse rounded-full bg-[#7dffb0]" />Live</span>
    </div>
    <div className="grid gap-4 p-4 sm:p-6 md:grid-cols-[1fr_auto] md:gap-8" style={{ backgroundImage: "linear-gradient(rgba(229,36,59,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(229,36,59,0.07) 1px, transparent 1px), linear-gradient(rgba(229,36,59,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(229,36,59,0.035) 1px, transparent 1px)", backgroundSize: "40px 40px, 40px 40px, 8px 8px, 8px 8px" }}>
      <svg viewBox="0 0 1000 280" preserveAspectRatio="none" className="h-48 w-full sm:h-64">
        {/* dotted base lines like on the monitor */}
        <line x1="0" x2="1000" y1="95" y2="95" stroke="#141a17" strokeOpacity="0.25" strokeDasharray="2 7" vectorEffect="non-scaling-stroke" />
        <line x1="0" x2="1000" y1="190" y2="190" stroke="#141a17" strokeOpacity="0.25" strokeDasharray="2 7" vectorEffect="non-scaling-stroke" />
        <defs><clipPath id={`drawn-${id}`}><motion.rect x={0} y={0} height={280} width={head} /></clipPath></defs>
        {/* Pale curve stays in the background, the strong curve is drawn over it from left to right */}
        {traces.map(t => <g key={t.color} transform={`translate(0 ${t.y + 10})`}>
          <path d={t.d} fill="none" stroke={t.color} strokeOpacity={0.2} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d={t.d} clipPath={`url(#drawn-${id})`} style={{ filter: `drop-shadow(0 0 2px ${t.color}66)` }} fill="none" stroke={t.color} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </g>)}
      </svg>
      <div className="grid grid-cols-3 gap-4 rounded-2xl bg-white/80 p-3 backdrop-blur-sm md:grid-cols-1 md:content-between md:gap-2 md:p-4">
        <div className="text-[#00a04a]">
          <p className="flex items-center gap-2 text-sm font-semibold opacity-90"><motion.span animate={beat} transition={{ duration: 0.3, repeat: Infinity, repeatDelay: SWEEP_SECONDS / 6 - 0.3 }}>♥</motion.span>Themen</p>
          <p className="text-5xl font-bold leading-none sm:text-6xl">5</p>
        </div>
        <div className="text-[#e5243b]">
          <p className="text-sm font-semibold opacity-90">Kurstag</p>
          <p className="text-5xl font-bold leading-none sm:text-6xl">1</p>
        </div>
        <div className="text-[#e09b00]">
          <p className="text-sm font-semibold opacity-90">Gruppe</p>
          <p className="text-3xl font-bold leading-none sm:text-4xl">✓</p>
        </div>
      </div>
    </div>
  </motion.div>;
}

const AID_ICONS = [
  <path key="a" d="M12 4 21 19H3Z M12 10v4 M12 16.5v.5" />,
  <g key="b"><circle cx="6" cy="14" r="2" /><path d="M8.5 15h11.5v-2.5L13 11H9" /><path d="M3 18.5h18" /></g>,
  <path key="c" d="M12 20s-7.5-4.7-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.3 12 20 12 20z" />,
  <g key="d"><rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-35 12 12)" /><path d="M10.5 10.5v3M13.5 10.5v3" /></g>,
  <path key="e" d="M3 12h4l2-5 3 10 2.5-7 1.5 2H21" />,
];

// Kursseite (VKU, Nothelferkurs): Infos oben, unten die Kurstermine bzw. das Anfrage-Formular.
export default function CourseInfoPage({
  imageSrc,
  imageAlt,
  title,
  description,
  topics,
  duration,
  offerKey,
  sectionTitle,
}: {
  imageSrc: string;
  imageAlt: string;
  badgeText?: string;
  eyebrow?: string;
  title: string;
  description: string;
  topics: Topic[];
  duration: string;
  offerKey: "vku" | "firstaid";
  sectionEyebrow?: string;
  sectionTitle: string;
}) {
  const reduce = useReducedMotion();
  const { offers } = useOffers();
  const offer = offers[offerKey];
  const price = offer ? formatPrice(offer.discountedPriceCents) : "Auf Anfrage";
  const durationText = offer?.durationMin ? `${offer.durationMin} Min.` : duration;
  // VKU: Kursliste aus SARI, sobald die ID der Fahrschule eingetragen ist (src/lib/vku-courses.ts)
  const sariCourses = offerKey === "vku" && hasVkuCourses;
  const isVku = offerKey === "vku";
  // "VKU: Verkehrskundeunterricht" becomes a short main title with the long word on its own line
  const [titleMain, titleSub] = title.includes(": ") ? [title.split(": ")[0], title.split(": ").slice(1).join(": ")] : [title, ""];
  const theme = isVku
    ? { heroBg: "bg-[#fff8e6]", sign: "bg-[#0b57a4]", accent: "text-[#0b57a4]" }
    : { heroBg: "bg-[#ecf7f0]", sign: "bg-[#00873d]", accent: "text-[#00873d]" };

  return <TranslatedContent>{(
    <div lang="de" className="overflow-hidden bg-white pb-24 text-ink">
      {/* Hero */}
      <section className={theme.heroBg}>
        <div className="site-container grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div>
            <Link href="/#angebote" className="text-sm font-medium text-ink/60 hover:text-ink">← Zurück zu Angeboten</Link>
            <h1 className="mt-5 text-[clamp(2.5rem,5.5vw,4.75rem)] font-extrabold leading-[1] tracking-tight">
              {titleMain}
              {titleSub && <span className="mt-3 block text-[clamp(1.5rem,3vw,2.5rem)] leading-tight text-ink/75">{titleSub}</span>}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/70">{description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#termine" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 font-semibold text-white transition hover:bg-accent-hover">{sariCourses ? "Zu den Terminen" : "Termin anfragen"} <Arrow /></a>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold shadow-sm transition hover:bg-white/80"><WhatsAppIcon className="h-5 w-5 text-[#1f9d55]" />WhatsApp</a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-2">
              {[durationText, "In der Gruppe", "Biel/Bienne"].map(chip => <li key={chip} className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-ink/75 shadow-sm">{chip}</li>)}
            </ul>
          </div>
          <div className="relative">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[28px] shadow-xl">
              <Image preload src={imageSrc} alt={imageAlt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            </div>
            {/* Sign with price and duration: blue info sign for VKU, green first aid sign for the Nothelferkurs */}
            <motion.div
              initial={{ rotate: -4 }}
              animate={reduce ? undefined : { rotate: [-4, 1.5, -7, -1.5, -5, -4] }}
              transition={{ duration: 1.6, delay: 0.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 4 }}
              style={{ originX: 0.5, originY: 0 }}
              className={`absolute -bottom-8 -left-2 cursor-default rounded-xl p-1.5 shadow-xl sm:-left-6 ${theme.sign}`}>
              <div className="flex items-center gap-4 rounded-lg border-[3px] border-white px-5 py-3 text-white">
                {!isVku && <span aria-hidden="true" className="relative h-10 w-10 shrink-0"><span className="absolute left-1/2 top-0 h-10 w-3.5 -translate-x-1/2 rounded-sm bg-white" /><span className="absolute left-0 top-1/2 h-3.5 w-10 -translate-y-1/2 rounded-sm bg-white" /></span>}
                <div>
                  <p className="text-3xl font-extrabold">{price}</p>
                  <p className="text-sm font-medium text-white/85">{durationText}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Course topics */}
      <section className="site-container mt-24 sm:mt-28">
        <motion.h2 {...reveal} className="text-center text-[clamp(2rem,4vw,3.25rem)] font-extrabold tracking-tight">Das lernst du im Kurs</motion.h2>
        <div className="relative mt-14">
          {!isVku && <HeartMonitor />}
          <ol className="relative grid grid-cols-2 gap-3 hyphens-auto sm:hyphens-manual sm:gap-5 lg:grid-cols-5 [&>li:last-child:nth-child(odd)]:col-span-2 lg:[&>li:last-child:nth-child(odd)]:col-span-1">
            {topics.map((t, i) => <motion.li key={t.title} {...reveal} transition={{ duration: 0.6, delay: i * 0.1 }}
              className="group flex flex-col items-center rounded-3xl border border-ink/10 bg-white p-4 text-center shadow-sm sm:p-6 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl motion-reduce:transform-none">
              {isVku
                ? <span className="transition duration-300 group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transform-none"><RoadSign index={i} /></span>
                : <span className="relative transition duration-300 group-hover:scale-110 motion-reduce:transform-none">
<span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00873d] text-white shadow-md">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-8 w-8">{AID_ICONS[i % AID_ICONS.length]}</svg>
                      <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-extrabold text-[#00873d] shadow">{i + 1}</span>
                    </span>
                  </span>}
              <h3 className="mt-4 text-base font-bold leading-snug sm:mt-5 sm:text-lg">{t.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/65">{t.text}</p>
            </motion.li>)}
          </ol>
        </div>
      </section>

      {/* Dates or inquiry form */}
      <section id="termine" className="site-container mt-24 scroll-mt-28 sm:mt-28">
        <div className={`relative overflow-hidden rounded-[32px] px-4 py-12 sm:px-10 sm:py-16 ${theme.heroBg}`}>
          {/* .site-container überschreibt max-w, darum die Breite im inneren Rahmen */}
          <div className={`mx-auto ${sariCourses ? "max-w-4xl" : "max-w-3xl"}`}>
            <div className="mb-10 text-center">
              <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold tracking-tight">{sariCourses ? "Wähle deinen VKU-Termin" : sectionTitle}</h2>
              <p className="mx-auto mt-3 max-w-xl text-lg text-ink/65">{sariCourses ? "Wähle deinen Kurs und melde dich direkt an. Du erhältst automatisch eine Bestätigung per E-Mail." : "Schick uns eine Anfrage. Wir sagen dir den nächsten freien Kurstermin und reservieren deinen Platz."}</p>
            </div>
            {sariCourses ? <VkuCourses /> : <InquiryForm offer={offerKey} lockOffer />}
          </div>
        </div>
      </section>

      <Faq items={isVku ? VKU_FAQ : FIRSTAID_FAQ} />

      <MoreOffers current={offerKey} />
    </div>
  )}</TranslatedContent>;
}
