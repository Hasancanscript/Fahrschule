"use client";
import TranslatedContent from "@/components/TranslatedContent";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useInView, useMotionTemplate, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { dict, useT } from "@/lib/i18n";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import BrandWordmark from "@/components/BrandWordmark";
import { GiftTeaser, InstructorTeaser } from "@/components/OfferExtras";
import { useOffers } from "@/lib/use-offers";
import { formatPrice } from "@/lib/pricing";

/* Content for the two offer pages that share this layout */
const WHATSAPP = "https://wa.me/41787778161?text=Hallo%20H%C3%BCseyin%2C%20ich%20interessiere%20mich%20f%C3%BCr%20eine%20Fahrstunde";
const PHONE = "tel:+41787778161";

type Topic = { title: string; text: string; image: string; pos: string };
type PageConfig = {
  offer: "single" | "pack5";
  booking: string;
  cta: string;
  title: string;
  description: string;
  heroImage: string;
  heroAlt: string;
  heroPos: string;
  signLabel: string;
  routeTitle: string;
  topics: Topic[];
  ctaTitle: string;
};

const START = [
  { title: "Anfrage senden", text: "Per Formular, WhatsApp oder Telefon mit deinen Wunschterminen." },
  { title: "Termin abmachen", text: "Sobald deine Anfrage ankommt, meldet sich Hüseyin so schnell wie möglich. Den Treffpunkt machen wir individuell mit dir ab." },
  { title: "Losfahren", text: "Lernfahrausweis Kategorie B mitnehmen und los geht's." },
];

const SINGLE: PageConfig = {
  offer: "single",
  booking: "/booking?offer=single",
  cta: "Fahrstunde anfragen",
  title: "Deine Fahrstunde in Biel/Bienne",
  description: "Bei Hüseyin lernst du sicher und selbstständig Auto fahren. Der Unterricht findet auf Deutsch oder Französisch statt, im modernen Automatikfahrzeug und angepasst an dein eigenes Lerntempo.",
  heroImage: "/winterliche-seepromenade-mit-bmw.png?v=20261206",
  heroAlt: "Winterliche Seepromenade mit BMW",
  heroPos: "center",
  signLabel: "pro Lektion",
  routeTitle: "Deine Route zum Führerausweis",
  topics: [
    { title: "Deine erste Fahrstunde", text: "Wir lernen uns kennen, besprechen deine Ziele und machen dich in Ruhe mit dem Automatikfahrzeug vertraut.", image: "/homepage-fahrstunde.png", pos: "center 60%" },
    { title: "Sicher im Strassenverkehr", text: "Blicktechnik, Vortritt, Kreuzungen und Kreisel. Schritt für Schritt, in deinem Tempo.", image: "/winterliche-seepromenade-mit-bmw.png?v=20261206", pos: "center 70%" },
    { title: "Manöver", text: "Parkieren, Rückwärtsfahren und anspruchsvollere Strecken, passend zu deinem Fortschritt.", image: "/auto-fahren-lernen-bergkulisse.png", pos: "40% center" },
    { title: "Bereit für die Prüfung", text: "Mit ehrlichem Feedback weisst du, was schon klappt. Gemeinsam planen wir den Weg zur Prüfung.", image: "/5er-abo-bmw-regen-nacht.png?v=20261206", pos: "center 60%" },
  ],
  ctaTitle: "Bereit für den Start?",
};

const PACK5: PageConfig = {
  offer: "pack5",
  booking: "/booking?offer=pack5",
  cta: "5er-Abo anfragen",
  title: "5er-Abo: gemeinsam weiterkommen",
  description: "Bleib dran und plane deine nächsten Fahrstunden mit einem Abo. Persönlicher Unterricht, ein modernes Automatikfahrzeug und klare Rückmeldungen begleiten dich auf deinem Weg zum Führerausweis.",
  heroImage: "/5er-abo-bmw-regen-nacht.png?v=20261206",
  heroAlt: "BMW-Fahrschulauto bei Regen und Nacht",
  heroPos: "center 65%",
  signLabel: "5 Lektionen",
  routeTitle: "So funktioniert dein 5er-Abo",
  topics: [
    { title: "Mehrere Lektionen, ein Abo", text: "Das 5er-Abo bündelt deine Fahrstunden zu einem günstigeren Paketpreis.", image: "/homepage-5er-abo.png", pos: "center 60%" },
    { title: "Termine einzeln abmachen", text: "Jede Fahrstunde machen wir passend zu deinem Alltag ab. Wie viele Lektionen du noch hast, behält Hüseyin für dich im Blick.", image: "/homepage-fahrstunde.png", pos: "center 60%" },
    { title: "Kontinuierlich Fortschritte machen", text: "Wir bauen jede Lektion auf deinem Lernstand auf und üben die Themen, die du für sicheres Fahren noch festigen möchtest.", image: "/auto-fahren-lernen-bergkulisse.png", pos: "40% center" },
    { title: "Persönlich abgemacht", text: "Termine und Bezahlung vereinbaren wir persönlich. Schick einfach eine Anfrage, ruf an oder schreib per WhatsApp.", image: "/winterliche-seepromenade-mit-bmw.png?v=20261206", pos: "center 70%" },
  ],
  ctaTitle: "Bereit für dein 5er-Abo?",
};

function usePrice(offer: PageConfig["offer"]) {
  const { offers } = useOffers();
  const single = offers.single;
  const pack = offers.pack5;
  if (offer === "pack5") {
    const lessons = pack?.lessonsTotal ?? 5;
    const saving = pack && single ? single.discountedPriceCents * lessons - pack.discountedPriceCents : 0;
    return {
      price: pack ? formatPrice(pack.discountedPriceCents) : "Auf Anfrage",
      detail: saving > 0 ? ["Du sparst", ` ${formatPrice(saving)}`] : [`${lessons} Lektionen`, ""],
      unit: "/ 5er-Abo",
    };
  }
  const minutes = single?.durationMin ?? 45;
  return { price: single ? formatPrice(single.discountedPriceCents) : "Auf Anfrage", detail: [`${minutes} Min.`, ", Automatik"], unit: "/ Lektion" };
}

const Arrow = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.6 } };

/* Top view of the driving school car with the blue "L" sign, pointing down the road */
function Car() {
  return <svg viewBox="0 0 28 48" className="h-12 w-7 drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]" aria-hidden="true">
    <rect x="2" y="2" width="24" height="44" rx="8" fill="#ffffff" />
    <rect x="5" y="29" width="18" height="9" rx="3" fill="#2b3136" />
    <rect x="5" y="8" width="18" height="6" rx="2.5" fill="#2b3136" />
    <rect x="9.5" y="17.5" width="9" height="8" rx="1.5" fill="#0848cc" />
    <path d="M12.3 19.3v4.4h3.6" stroke="#fff" strokeWidth="1.4" fill="none" />
    <rect x="4" y="42" width="5" height="2.5" rx="1" fill="#ffd34d" />
    <rect x="19" y="42" width="5" height="2.5" rx="1" fill="#ffd34d" />
  </svg>;
}

function Route({ topics }: { topics: Topic[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 });
  const carTop = useTransform(progress, v => `calc(${Math.min(Math.max(v, 0), 1) * 100}% - ${Math.min(Math.max(v, 0), 1) * 48}px)`);
  const trail = useTransform(progress, v => `${Math.min(Math.max(v, 0), 1) * 100}%`);

  return <TranslatedContent>{<div ref={ref} lang="de" className="relative mx-auto mt-14 max-w-5xl">
    {/* road */}
    <div aria-hidden="true" className="absolute bottom-0 left-5 top-0 w-10 -translate-x-1/2 rounded-full bg-[#3b4045] md:left-1/2">
      <div className="absolute inset-y-6 left-1/2 w-0 -translate-x-1/2 border-l-[3px] border-dashed border-white/80" />
      {!reduce && <>
        <motion.div style={{ height: trail }} className="absolute left-1/2 top-0 w-[5px] -translate-x-1/2 rounded-full bg-[#3ddc84] shadow-[0_0_12px_#3ddc84]" />
        <motion.div style={{ top: carTop }} className="absolute left-1/2 z-20 -translate-x-1/2"><Car /></motion.div>
      </>}
    </div>
    <ol className="relative space-y-12 md:space-y-4">
      {topics.map((t, i) => <motion.li key={t.title}
        // cards glide in alternately from the left and the right, on every screen size
        initial={{ opacity: 0 }}
        whileInView={reduce ? { opacity: 1 } : { opacity: [0, 1], x: [i % 2 ? 180 : -180, 0], rotate: [i % 2 ? 4 : -4, 0] }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ type: "spring", stiffness: 70, damping: 16, mass: 0.9, opacity: { duration: 0.5 } }}
        className={`relative flex pl-16 md:w-1/2 md:pl-0 ${i % 2 ? "md:ml-auto md:pl-14" : "md:pr-14"}`}>
        <motion.span initial={{ scale: 0.4, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true, margin: "-120px" }} transition={{ type: "spring", stiffness: 380, damping: 16, delay: 0.2 }}
          className={`absolute left-5 top-6 z-10 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border-4 border-white bg-accent text-lg font-bold text-white shadow ${i % 2 ? "md:-left-0" : "md:left-auto md:-right-12"}`}>{i + 1}</motion.span>
        <article className="group w-full overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl motion-reduce:transform-none">
          <div className="relative aspect-[16/9] overflow-hidden"><Image src={t.image} alt={t.title} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105 motion-reduce:transform-none" style={{ objectPosition: t.pos }} /></div>
          <div className="p-6"><h3 className="text-xl font-bold transition group-hover:text-accent">{t.title}</h3><p className="mt-2 leading-relaxed text-ink/65">{t.text}</p></div>
        </article>
      </motion.li>)}
    </ol>
  </div>}</TranslatedContent>;
}

export function OfferRoutePage({ config }: { config: PageConfig }) {
  const { price, detail, unit } = usePrice(config.offer);
  const BOOKING = config.booking;
  const reduce = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const heroVisible = useInView(heroRef, { initial: true });
  const ctaVisible = useInView(ctaRef, { amount: 0.6 });
  // The booking bar shows only between the hero and the closing CTA, so it never covers the footer
  const { scrollY } = useScroll();
  const [reachedCta, setReachedCta] = useState(false);
  useMotionValueEvent(scrollY, "change", () => {
    const top = ctaRef.current?.getBoundingClientRect().top;
    setReachedCta(top !== undefined && top < window.innerHeight);
  });
  const light = useTrafficLight(ctaVisible, !!reduce);

  return <TranslatedContent>{<div lang="de" className="overflow-hidden bg-white pb-24 text-ink">
    {config.offer === "pack5" ? <>
      <PackHero config={config} price={price} sectionRef={heroRef} />
      <PackCompare />
      <PackSteps title={config.routeTitle} topics={config.topics} />
    </> : <>
    <section ref={heroRef} className="bg-[#eaf4fb]">
      <div className="site-container grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:py-20">
        <div>
          <Link href="/#angebote" className="text-sm font-medium text-ink/60 hover:text-ink">← Zurück zu Angeboten</Link>
          <h1 className="mt-5 text-[clamp(2.5rem,5.5vw,4.75rem)] font-extrabold leading-[1] tracking-tight">{config.title}</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/70">{config.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={BOOKING} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 font-semibold text-white transition hover:bg-accent-hover">{config.cta} <Arrow /></Link>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold shadow-sm transition hover:bg-white/80"><WhatsAppIcon className="h-5 w-5 text-[#1f9d55]" />WhatsApp</a>
          </div>
        </div>
        <div className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] shadow-xl">
            <Image preload src={config.heroImage} alt={config.heroAlt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" style={{ objectPosition: config.heroPos }} />
          </div>
          {/* Swiss-style blue information sign */}
          <motion.div
            initial={{ rotate: -4 }}
            animate={reduce ? undefined : { rotate: [-4, 1.5, -7, -1.5, -5, -4] }}
            transition={{ duration: 1.6, delay: 0.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 4 }}
            style={{ originX: 0.5, originY: 0 }}
            className="absolute -bottom-8 -left-2 cursor-default rounded-xl bg-[#0b57a4] p-1.5 shadow-xl sm:-left-6">
            <div className="rounded-lg border-[3px] border-white px-5 py-3 text-white">
              <p className="text-sm font-semibold text-white/85">{config.signLabel}</p>
              <p className="text-3xl font-extrabold">{price}</p>
              <p className="text-sm font-medium">{detail[0]}{detail[1]}</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>

    <section className="site-container mt-24 sm:mt-28">
      <motion.h2 {...reveal} className="text-center text-[clamp(2rem,4vw,3.25rem)] font-extrabold tracking-tight">{config.routeTitle}</motion.h2>
      <Route topics={config.topics} />
    </section>
    </>}

    {config.offer === "pack5" ? <GiftTeaser /> : <InstructorTeaser />}

    <Faq />

    <section className="site-container mt-24 sm:mt-28">
      <motion.div ref={ctaRef} {...reveal} className="relative overflow-hidden rounded-[32px] bg-accent px-6 pb-12 pt-16 text-white sm:px-12">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-6 bg-[length:24px_24px] bg-[linear-gradient(45deg,#fff_25%,transparent_25%,transparent_75%,#fff_75%),linear-gradient(45deg,#fff_25%,transparent_25%,transparent_75%,#fff_75%)] bg-[position:0_0,12px_12px] opacity-90" />
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div className="flex gap-6">
            <TrafficLight step={light} />
            <div>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{config.ctaTitle}</h2>
            <p className="mt-3 text-lg text-white/85">Schick uns deine Wunschtermine. Hüseyin meldet sich so schnell wie möglich persönlich bei dir.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              {/* On green: soft glow (sharp box-shadow, no scaling), a light streak and an arrow that nudges forward */}
              <motion.span key={light === 2 ? "go" : "wait"} className="inline-flex rounded-full"
                animate={light === 2 && !reduce ? { boxShadow: ["0 0 0 0px rgba(255,255,255,0.6)", "0 0 0 12px rgba(255,255,255,0)", "0 0 0 0px rgba(255,255,255,0.6)", "0 0 0 12px rgba(255,255,255,0)"] } : undefined}
                transition={{ duration: 2.4, ease: "easeOut" }}>
                <Link href={BOOKING} className="group relative inline-flex min-h-12 items-center gap-2 overflow-hidden rounded-full bg-white px-6 font-semibold text-accent transition duration-300 hover:shadow-[0_10px_30px_-8px_rgba(0,0,0,0.35)]">
                  <span aria-hidden="true" className={`pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(8,122,50,0.16),transparent)] transition-[left] duration-700 ease-out group-hover:left-[130%] motion-reduce:hidden ${light === 2 ? "animate-[cta-shine_1.1s_ease-out_0.2s_1_both]" : ""}`} />
                  <span className="relative">{config.cta}</span>
                  <motion.span className="relative transition-transform duration-300 group-hover:translate-x-1"
                    animate={light === 2 && !reduce ? { x: [0, 5, 0, 5, 0, 5, 0] } : { x: 0 }} transition={{ duration: 1.6, ease: "easeInOut", delay: 0.3 }}>
                    <Arrow />
                  </motion.span>
                </Link>
              </motion.span>
              <a href={PHONE} className="inline-flex min-h-12 items-center rounded-full px-6 font-semibold ring-1 ring-white/40 hover:bg-white/10">078 777 81 61</a>
            </div>
            </div>
          </div>
          <ol className="grid gap-4 sm:grid-cols-3">
            {START.map((s, i) => <li key={s.title} className="rounded-2xl bg-white/10 p-5 ring-1 ring-white/15 transition duration-300 hover:-translate-y-1 hover:bg-white/20 hover:shadow-xl hover:ring-white/40 motion-reduce:transform-none">
              <span className="text-sm font-bold text-white/70">{i + 1}</span>
              <h3 className="mt-1 font-bold">{s.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-white/80">{s.text}</p>
            </li>)}
          </ol>
        </div>
      </motion.div>
    </section>

    {/* Mobile booking bar, visible once the hero has scrolled away */}
    <AnimatePresence>
      {!heroVisible && !reachedCta && <motion.div
        initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }} transition={{ duration: 0.3 }}
        className="fixed bottom-4 left-4 right-[5.5rem] z-40 flex items-center justify-between gap-3 rounded-full bg-ink py-2 pl-5 pr-2 text-white shadow-2xl lg:hidden">
        <span className="truncate whitespace-nowrap text-sm"><span className="font-bold">{price}</span> <span className="text-white/60">{unit}</span></span>
        <Link href={BOOKING} className="inline-flex min-h-11 items-center rounded-full bg-accent px-4 text-sm font-semibold">Anfragen</Link>
      </motion.div>}
    </AnimatePresence>
  </div>}</TranslatedContent>;
}

/* Traffic light that switches red, yellow, green each time the CTA comes into view */
function useTrafficLight(start: boolean, reduce: boolean) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!start) { const t = setTimeout(() => setStep(reduce ? 2 : 0), 0); return () => clearTimeout(t); }
    if (reduce) { const t = setTimeout(() => setStep(2), 0); return () => clearTimeout(t); }
    const t0 = setTimeout(() => setStep(0), 0);
    const t1 = setTimeout(() => setStep(1), 700);
    const t2 = setTimeout(() => setStep(2), 1400);
    return () => { clearTimeout(t0); clearTimeout(t1); clearTimeout(t2); };
  }, [start, reduce]);
  return step;
}

function TrafficLight({ step }: { step: number }) {
  const lamps = [
    { on: step === 0, color: "#ff4d4d" },
    { on: step === 1, color: "#ffc93f" },
    { on: step === 2, color: "#3ddc84" },
  ];
  return <div aria-hidden="true" className="hidden shrink-0 flex-col items-center sm:flex">
    <div className="flex flex-col gap-2 rounded-2xl bg-[#1b1f22] p-2.5 shadow-lg ring-1 ring-white/10">
      {lamps.map((l, i) => <span key={i} className="h-9 w-9 rounded-full transition-all duration-300"
        style={{ backgroundColor: l.on ? l.color : "#3a3f44", boxShadow: l.on ? `0 0 18px 4px ${l.color}99` : "inset 0 2px 4px rgba(0,0,0,0.5)" }} />)}
    </div>
    <span className="h-8 w-2 bg-[#1b1f22]" />
  </div>;
}

export default function FahrstundePage() {
  return <OfferRoutePage config={SINGLE} />;
}

export function FuenferAboPage() {
  return <OfferRoutePage config={PACK5} />;
}

/* ---------- 5er-Abo specific sections ---------- */

function usePackNumbers() {
  const { offers } = useOffers();
  const single = offers.single?.discountedPriceCents ?? 0;
  const pack = offers.pack5?.discountedPriceCents ?? 0;
  const lessons = offers.pack5?.lessonsTotal ?? 5;
  return { single, pack, lessons, separate: single * lessons, saving: single * lessons - pack, perLesson: Math.round(pack / lessons) };
}

function PackHero({ config, price, sectionRef }: { config: PageConfig; price: string; sectionRef: React.RefObject<HTMLElement | null> }) {
  const reduce = useReducedMotion();
  const { lessons, saving } = usePackNumbers();
  const [flipped, setFlipped] = useState(false);
  // 3D tilt that follows the mouse, with a soft light reflection
  const mx = useMotionValue(0.5), my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 200, damping: 20 }), sy = useSpring(my, { stiffness: 200, damping: 20 });
  const rotateY = useTransform(sx, [0, 1], [-12, 12]);
  const rotateX = useTransform(sy, [0, 1], [10, -10]);
  const glare = useMotionTemplate`radial-gradient(circle at ${useTransform(sx, v => v * 100)}% ${useTransform(sy, v => v * 100)}%, rgba(255,255,255,0.55), transparent 55%)`;
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => { if (e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(); mx.set((e.clientX - r.left) / r.width); my.set((e.clientY - r.top) / r.height); };
  const onLeave = () => { mx.set(0.5); my.set(0.5); };
  return <TranslatedContent>{<section ref={sectionRef} lang="de" className="relative isolate overflow-hidden bg-[#0b1116] text-white">
    <Image preload src={config.heroImage} alt={config.heroAlt} fill sizes="100vw" className="-z-10 object-cover object-[65%_center] opacity-70" />
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0b1116] via-[#0b1116]/85 to-[#0b1116]/10" />
    <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[#0b1116]/80 to-transparent" />
    <div className="site-container grid items-center gap-14 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:py-28">
      <div>
        <Link href="/#angebote" className="text-sm font-medium text-white/60 hover:text-white">← Zurück zu Angeboten</Link>
        <p className="mt-6 flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold ring-1 ring-white/20 backdrop-blur"><span className="h-2 w-2 rounded-full bg-[#3ddc84]" />Am beliebtesten</p>
        <h1 className="mt-5 text-[clamp(2.5rem,5.5vw,4.75rem)] font-extrabold leading-[1] tracking-tight">{config.title}</h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">{config.description}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={config.booking} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 font-semibold text-white transition hover:bg-accent-hover">{config.cta} <Arrow /></Link>
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white/10 px-6 font-semibold ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20"><WhatsAppIcon className="h-5 w-5" />WhatsApp</a>
        </div>
      </div>

      {/* Abo ticket with five lesson stamps */}
      <div className="mx-auto w-full max-w-md">
      <motion.div initial={{ opacity: 0, y: 30, rotate: 4 }} animate={{ opacity: 1, y: 0, rotate: 2.5 }} whileHover={reduce ? undefined : { rotate: 0, scale: 1.03 }} transition={{ duration: 0.7, delay: 0.2 }}
        onPointerMove={reduce ? undefined : onMove} onPointerLeave={reduce ? undefined : onLeave}
        role="button" tabIndex={0} aria-pressed={flipped} aria-label="Karte umdrehen"
        onClick={() => setFlipped(f => !f)}
        onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFlipped(f => !f); } }}
        style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 900, transformStyle: "preserve-3d" }}
        className="group/ticket relative w-full cursor-pointer rounded-[28px] outline-none focus-visible:ring-4 focus-visible:ring-[#ffc93f]">
        <motion.div animate={{ rotateY: flipped ? 180 : 0 }} transition={reduce ? { duration: 0 } : { duration: 0.8, ease: [0.3, 0.7, 0.2, 1] }} style={{ transformStyle: "preserve-3d" }} className="relative">
        {/* front */}
        <div className="relative rounded-[28px] bg-white text-ink shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] [backface-visibility:hidden]">
        {!reduce && <motion.div aria-hidden="true" style={{ background: glare }} className="pointer-events-none absolute inset-0 z-10 rounded-[28px] opacity-0 mix-blend-soft-light transition-opacity duration-300 group-hover/ticket:opacity-100" />}
        <div className="p-7 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-ink/50">Fahrschule fürs Leben</p>
              <p className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">5er-Abo</p>
            </div>
            <div className="text-right">
              <p className="whitespace-nowrap text-2xl font-extrabold tracking-tight sm:text-3xl">{price}</p>
              <div className="mt-2 flex justify-end gap-1.5">
                <span className="rounded-full bg-[#f1f3f2] px-2.5 py-1 text-xs font-semibold text-ink/70">Automatik</span>
                <span className="rounded-full bg-[#f1f3f2] px-2.5 py-1 text-xs font-semibold text-ink/70">DE / FR</span>
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="relative border-t-2 border-dashed border-ink/15">
          <span className="absolute -left-4 -top-4 h-8 w-8 rounded-full bg-[#0b1116]" />
          <span className="absolute -right-4 -top-4 h-8 w-8 rounded-full bg-[#0b1116]" />
        </div>
        <div className="p-7 sm:p-8">
          <p className="text-sm font-semibold text-ink/60">{lessons} Lektionen inklusive</p>
          <div className="mt-4 flex justify-between gap-2">
            {Array.from({ length: lessons }, (_, i) => <span key={i} className="relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-dashed border-ink/20 sm:h-14 sm:w-14">
              <motion.span initial={reduce ? false : { scale: 2.4, opacity: 0, rotate: -35 }} animate={{ scale: 1, opacity: 1, rotate: -10 }} transition={{ type: "spring", stiffness: 420, damping: 18, delay: 0.9 + i * 0.3 }}
                className="absolute inset-0.5 flex items-center justify-center rounded-full bg-accent text-sm font-extrabold text-white shadow-[0_4px_10px_rgba(8,122,50,0.45)]">{i + 1}</motion.span>
            </span>)}
          </div>
          {saving > 0 && <motion.p initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 + lessons * 0.3 + 0.1 }}
            className="mt-6 inline-flex rounded-full bg-[#ffc93f] px-4 py-1.5 text-sm font-bold">Du sparst {formatPrice(saving)}</motion.p>}
        </div>
        </div>
        {/* back with the company logo */}
        <div aria-hidden={!flipped} className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-[28px] bg-[#0f1a22] p-8 text-center text-white ring-1 ring-white/10 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <div aria-hidden="true" className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-action-blue/40 blur-2xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-accent/40 blur-2xl" />
          <span className="relative flex h-28 w-28 items-center justify-center rounded-full bg-white shadow-xl sm:h-32 sm:w-32">
            <Image src="/logo.png" alt="Logo Fahrschule fürs Leben" width={256} height={256} className="h-20 w-20 sm:h-24 sm:w-24" />
          </span>
          <BrandWordmark className="relative mt-6 justify-center text-2xl font-extrabold" />
          <p className="relative mt-3 text-sm font-semibold text-white/85">Biel/Bienne</p>
          <p className="relative mt-1 text-sm text-white/65">Deutsch / Französisch</p>
        </div>
        </motion.div>
      </motion.div>
      <p className="mt-5 text-center text-sm text-white/55"><span aria-hidden="true">↻ </span>{flipped ? "Zurückdrehen" : "Karte umdrehen"}</p>
      </div>
    </div>
  </section>}</TranslatedContent>;
}

function PackCompare() {
  const { separate, pack, lessons, saving, perLesson, single } = usePackNumbers();
  if (!separate || !pack) return null;
  const rows = [
    { label: "Einzellektionen", count: `${lessons} `, value: separate, width: 100, bar: "bg-ink/15", text: "text-ink/60" },
    { label: "5er-Abo", count: "", value: pack, width: Math.round((pack / separate) * 100), bar: "bg-accent", text: "text-ink" },
  ];
  return <TranslatedContent>{<section lang="de" className="site-container mt-24 sm:mt-28">
    <div className="grid items-center gap-10 rounded-[32px] bg-[#f3f6f4] p-7 sm:p-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
      <motion.div {...reveal}>
        <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-tight tracking-tight">Rechne selbst</h2>
        <p className="mt-4 text-lg leading-relaxed text-ink/65">Mit dem 5er-Abo zahlst du {formatPrice(perLesson)} pro Lektion statt {formatPrice(single)}. Dein Guthaben verfällt nicht.</p>
      </motion.div>
      <div className="space-y-6">
        {rows.map((r, i) => <motion.div key={r.label} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }}>
          <div className="flex items-baseline justify-between gap-4">
            <span className={`font-semibold ${r.text}`}>{r.count}{r.label}</span>
            <span className={`text-xl font-extrabold ${r.text}`}><PriceCount cents={r.value} delay={i * 0.25} /></span>
          </div>
          <div className="mt-2 h-4 overflow-hidden rounded-full bg-white">
            {/* the row starts the fill, because a bar with zero width is never seen as "in view" */}
            <motion.div variants={{ hidden: { width: 0 }, show: { width: `${r.width}%`, transition: { duration: 1.1, delay: i * 0.25, ease: [0.2, 0.7, 0.2, 1] } } }} className={`h-full rounded-full ${r.bar}`} />
          </div>
        </motion.div>)}
        <motion.div initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: "-80px" }} transition={{ type: "spring", stiffness: 300, damping: 16, delay: 1.2 }}
          className="flex items-center justify-between gap-3 rounded-2xl bg-[#ffc93f] px-5 py-4 sm:gap-4 sm:px-6 text-ink shadow-[0_10px_24px_-12px_rgba(255,201,63,0.9)]">
          <span className="flex items-center gap-2 whitespace-nowrap font-bold">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-5 w-5"><path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.4 1.4 0 0 1 0 2l-6.7 6.7a1.4 1.4 0 0 1-2 0z" /><circle cx="8" cy="8" r="1.4" fill="currentColor" /></svg>
            Du sparst
          </span>
          <span className="whitespace-nowrap text-xl font-extrabold sm:text-2xl"><PriceCount cents={saving} delay={1.2} /></span>
        </motion.div>
      </div>
    </div>
  </section>}</TranslatedContent>;
}

/* Counts a CHF amount up from zero once it scrolls into view */
function PriceCount({ cents, delay = 0 }: { cents: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce ? cents : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, cents, { duration: 1.1, delay, ease: [0.2, 0.7, 0.2, 1], onUpdate: v => setValue(Math.round(v / 5) * 5) });
    return () => controls.stop();
  }, [inView, reduce, cents, delay]);
  return <span ref={ref} className="tabular-nums">{formatPrice(reduce ? cents : value)}</span>;
}

const STEP_ICONS = [
  <path key="a" d="M4 8.5 12 4l8 4.5-8 4.5zM4 12.5 12 17l8-4.5M4 16.5 12 21l8-4.5" />,
  <g key="b"><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" /></g>,
  <path key="c" d="M3.5 18.5 9 13l4 4 7.5-8.5M15 8.5h5.5V14" />,
  <g key="d"><path d="M5 5.5h14v10H10l-4 3.5v-3.5H5z" /><path d="M9 10.5l2 2 4-4" /></g>,
];

function PackSteps({ title, topics }: { title: string; topics: Topic[] }) {
  // The line follows the mouse smoothly, forwards and back.
  // Stamps light up one after the other as the line passes them.
  const segments = topics.length - 1;
  const reduce = useReducedMotion();
  const target = useMotionValue(0);
  const progress = useSpring(target, { stiffness: 90, damping: 22, mass: 0.6 });
  const width = useTransform(progress, v => `${Math.min(Math.max(v, 0), 1) * 75}%`);
  const [reached, setReached] = useState(reduce ? segments : -1); // last stamp the line has passed
  const [active, setActive] = useState(!!reduce);
  useMotionValueEvent(progress, "change", v => {
    setActive(v > 0.005);
    const next = v > 0.005 ? Math.min(segments, Math.floor(v * segments + 0.08)) : -1;
    setReached(prev => (prev === next ? prev : next));
  });
  // Phones and tablets have no mouse: there the line runs down through the stamps while scrolling
  const listRef = useRef<HTMLOListElement>(null);
  const lastRef = useRef<HTMLLIElement>(null);
  const [lastHeight, setLastHeight] = useState(0);
  useEffect(() => {
    const el = lastRef.current;
    if (!el) return;
    const measure = () => setLastHeight(el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 75%", "end 60%"] });
  useMotionValueEvent(scrollYProgress, "change", v => {
    if (reduce || window.innerWidth >= 1024) return;
    target.set(Math.min(Math.max(v, 0), 1));
  });
  const height = useTransform(progress, v => `${Math.min(Math.max(v, 0), 1) * 100}%`);
  const follow = (e: React.PointerEvent<HTMLOListElement>) => {
    if (e.pointerType !== "mouse" || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const frac = Math.min(Math.max((e.clientX - (r.left + r.width * 0.125)) / (r.width * 0.75), 0), 1);
    target.set(Math.max(frac, 0.01)); // on step 1 the first stamp is lit
  };
  return <TranslatedContent>{<section lang="de" className="site-container mt-24 sm:mt-28">
    <div className="relative overflow-hidden rounded-[32px] bg-[#0b1116] px-5 py-10 text-white sm:px-12 sm:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/25 blur-3xl" />
      <motion.h2 {...reveal} className="relative text-center text-[clamp(2rem,4vw,3.25rem)] font-extrabold tracking-tight">{title}</motion.h2>
      <ol ref={listRef} onPointerMove={follow} className="relative mt-10 space-y-7 lg:mt-14 lg:grid lg:grid-cols-4 lg:gap-6 lg:space-y-0">
        {/* phones: vertical track from the first to the last stamp, filled while scrolling */}
        <span aria-hidden="true" className="absolute left-[27px] top-7 w-[3px] rounded-full bg-[repeating-linear-gradient(180deg,rgba(255,255,255,0.28)_0_10px,transparent_10px_20px)] lg:hidden" style={{ bottom: Math.max(lastHeight - 28, 0) }}>
          <motion.span style={{ height: reduce ? "100%" : height }} className="absolute -left-[1.5px] top-0 block w-[6px] rounded-full bg-[linear-gradient(180deg,#1d6ff2,#14b3a0_55%,#3ddc84)] shadow-[0_0_14px_rgba(61,220,132,0.55)]">
            {active && <span className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-white shadow-[0_0_0_4px_rgba(61,220,132,0.35),0_0_20px_6px_rgba(61,220,132,0.7)]" />}
          </motion.span>
        </span>
        {/* Track: softly moving dashes, then a logo-colour line that loads step by step */}
        <motion.span aria-hidden="true"
          animate={reduce ? undefined : { backgroundPositionX: ["0px", "-24px"] }} transition={{ duration: 1.2, ease: "linear", repeat: Infinity }}
          className="absolute left-[12.5%] right-[12.5%] top-[38px] hidden h-[3px] rounded-full bg-[length:24px_3px] bg-[linear-gradient(90deg,rgba(255,255,255,0.28)_0_12px,transparent_12px_24px)] lg:block" />
        <motion.span aria-hidden="true" style={{ width: reduce ? "75%" : width }}
          className="absolute left-[12.5%] top-[37px] hidden h-[6px] overflow-visible rounded-full bg-[linear-gradient(90deg,#1d6ff2,#14b3a0_55%,#3ddc84)] shadow-[0_0_18px_rgba(61,220,132,0.55)] lg:block">
          {/* light running along the loaded part */}
          {!reduce && active && <span className="absolute inset-0 overflow-hidden rounded-full">
            <motion.span animate={{ x: ["-120%", "320%"] }} transition={{ duration: 1.8, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.6 }}
              className="absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.85),transparent)]" />
          </span>}
          {/* glowing tip */}
          {active && <span className="absolute -right-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_4px_rgba(61,220,132,0.35),0_0_20px_6px_rgba(61,220,132,0.7)]" />}
        </motion.span>
        {topics.map((t, i) => <motion.li key={t.title} ref={i === topics.length - 1 ? lastRef : undefined} {...reveal} transition={{ duration: 0.6, delay: i * 0.12 }} className="group relative flex items-start gap-4 text-left lg:block lg:text-center">
          <span className={`relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 lg:mx-auto lg:h-20 lg:w-20 text-white transition duration-500 group-hover:scale-110 motion-reduce:transform-none ${i <= reached ? "rotate-0 border-solid border-accent bg-accent" : i === reached + 1 && active ? "rotate-0 border-solid border-[#3ddc84] bg-[#0b1116]" : "-rotate-6 border-dashed border-white/40 bg-[#0b1116]"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-6 w-6 lg:h-8 lg:w-8">{STEP_ICONS[i % STEP_ICONS.length]}</svg>
            <span className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#ffc93f] text-xs font-extrabold text-ink lg:-right-1 lg:-top-1 lg:h-7 lg:w-7 lg:text-sm">{i + 1}</span>
            {/* ripple when the line has arrived at this stamp */}
            {!reduce && i === reached && <motion.span aria-hidden="true" key={`ripple-${reached}`}
              initial={{ scale: 1, opacity: 0.7 }} animate={{ scale: 1.7, opacity: 0 }} transition={{ duration: 1.1, ease: "easeOut" }}
              className="absolute inset-0 rounded-full ring-2 ring-[#3ddc84]" />}
          </span>
          <div className="min-w-0 pt-1 lg:pt-0">
            <h3 className={`text-lg font-bold transition-colors duration-500 lg:mt-6 ${i <= reached ? "text-white" : "text-white/80 lg:text-white"}`}>{t.title}</h3>
            <p className="mt-1 max-w-xs text-sm leading-relaxed text-white/65 lg:mx-auto lg:mt-2">{t.text}</p>
          </div>
        </motion.li>)}
      </ol>
    </div>
  </section>}</TranslatedContent>;
}

/* Questions and answers from the homepage FAQ that fit lessons and the subscription */
export type FaqItem = { q: { de: string; fr: string }; a: { de: string; fr: string } };

export function Faq({ items = dict.faq.items.slice(0, 5) }: { items?: FaqItem[] }) {
  const t = useT();
  const [open, setOpen] = useState<number | null>(null);
  return <section className="site-container mt-24 sm:mt-28">
    <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
      <motion.div {...reveal} className="lg:sticky lg:top-28 lg:self-start">
        <h2 className="text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-tight tracking-tight">{t(dict.faq.title)}</h2>
        <p className="mt-4 text-lg leading-relaxed text-ink/65">{t(dict.faq.sub)}</p>
        <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#eaf4fb] px-6 font-semibold transition hover:bg-[#d9ecf8]"><WhatsAppIcon className="h-5 w-5 text-[#1f9d55]" />{t({ de: "Frage per WhatsApp stellen", fr: "Poser une question sur WhatsApp" })}</a>
      </motion.div>
      <ul className="space-y-3">
        {items.map((item, i) => {
          const isOpen = open === i;
          return <motion.li key={i} {...reveal} transition={{ duration: 0.5, delay: i * 0.06 }}
            className={`overflow-hidden rounded-2xl border transition-colors duration-300 ${isOpen ? "border-accent/30 bg-[#f3f8f5]" : "border-ink/10 bg-white hover:border-ink/20"}`}>
            <h3>
              <button type="button" aria-expanded={isOpen} aria-controls={`faq-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(isOpen ? null : i)}
                className="flex min-h-16 w-full items-center gap-4 px-5 py-4 text-left text-lg font-bold sm:px-6">
                <span className="flex-1">{t(item.q)}</span>
                <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl transition duration-300 ${isOpen ? "rotate-45 bg-accent text-white" : "bg-[#f1f3f2]"}`}>+</span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && <motion.div id={`faq-${i}`} role="region" aria-labelledby={`faq-q-${i}`}
                initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
                <p className="px-5 pb-5 leading-relaxed text-ink/70 sm:px-6">{t(item.a)}</p>
              </motion.div>}
            </AnimatePresence>
          </motion.li>;
        })}
      </ul>
    </div>
  </section>;
}

