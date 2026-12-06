"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import BrandText from "@/components/BrandText";
import { dict, useLanguage, useT } from "@/lib/i18n";
import { giftImage, GIFT_SETTINGS, money } from "@/lib/gift-shared";
import { useOffers } from "@/lib/use-offers";
import { formatPrice } from "@/lib/pricing";

// Abschnitte, die auf den Angebotsseiten statt der Bewertungen stehen.
// Alle Texte stammen aus den bestehenden Inhalten der Website (i18n.tsx, Preise, Gutscheine).

const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.6 } };
const Arrow = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

/* ---------- Fahrstunde: Hüseyin vorstellen ---------- */
export function InstructorTeaser() {
  const t = useT();
  const d = dict.instructor;
  return <section className="site-container mt-24 sm:mt-28">
    <motion.div {...reveal} className="grid overflow-hidden rounded-[32px] bg-[#eaf4fb] md:grid-cols-[minmax(0,380px)_1fr] lg:grid-cols-[minmax(0,440px)_1fr]">
      <div className="relative aspect-[4/5] md:aspect-auto md:min-h-[520px]">
        <Image src="/instructor.jpg" alt={t(d.name)} fill sizes="(min-width: 1024px) 440px, (min-width: 768px) 380px, 100vw" className="object-cover object-[center_20%]" />
      </div>
      <div className="flex flex-col justify-center p-7 sm:p-12">
        <p className="text-base font-bold text-accent-dark">{t(d.eyebrow)}</p>
        <h2 className="mt-2 text-[clamp(2rem,4vw,3rem)] font-extrabold leading-tight tracking-tight">{t(d.title)}</h2>
        <p className="mt-5 text-lg font-semibold italic leading-relaxed text-ink">{t(d.quote)}</p>
        <p className="mt-4 leading-relaxed text-ink/70"><BrandText text={t(d.p2)} /></p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {d.tags.map(tag => <li key={tag.de} className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-ink/75 shadow-sm">{t(tag)}</li>)}
        </ul>
        <Link href="/ueber-mich" className="mt-8 inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-white px-6 font-semibold text-ink shadow-sm transition hover:shadow-md">{t({ de: "Mehr über Hüseyin", fr: "En savoir plus sur Hüseyin" })} <Arrow /></Link>
      </div>
    </motion.div>
  </section>;
}

/* ---------- 5er-Abo: Fahrstunden verschenken ---------- */
export function GiftTeaser() {
  const t = useT();
  const { lang } = useLanguage();
  return <section className="site-container mt-24 sm:mt-28">
    <motion.div {...reveal} className="grid items-center gap-10 overflow-hidden rounded-[32px] bg-[#fff8e6] p-7 sm:p-12 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-tight tracking-tight">{t({ de: "Fahrstunden verschenken", fr: "Offrir des leçons de conduite" })}</h2>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink/70">{t({ de: "Zum Geburtstag, zur bestandenen Theorieprüfung oder einfach als Unterstützung: Mit einem Gutschein schenkst du einen Beitrag zum Führerausweis.", fr: "Pour un anniversaire, la réussite de l’examen théorique ou simplement pour soutenir : avec un bon, tu offres une contribution au permis de conduire." })}</p>
        <ul className="mt-6 space-y-2 text-ink/80">
          <li>✓ {t({ de: "Einlösbar für Fahrstunden, VKU oder Kurse", fr: "Valable pour des leçons de conduite, l’ECR ou des cours" })}</li>
          <li>✓ {t({ de: `Betrag frei wählbar, von ${money(GIFT_SETTINGS.minCents)} bis ${money(GIFT_SETTINGS.maxCents)}`, fr: `Montant au choix, de ${money(GIFT_SETTINGS.minCents)} à ${money(GIFT_SETTINGS.maxCents)}` })}</li>
          <li>✓ {t({ de: "Mit persönlichem Namen und Nachricht", fr: "Avec un nom et un message personnels" })}</li>
        </ul>
        <Link href="/gutscheine" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 font-semibold text-white transition hover:bg-accent-hover">{t({ de: "Gutschein auswählen", fr: "Choisir un bon" })} <Arrow /></Link>
      </div>
      <Link href="/gutscheine" className="group block">
        <Image src={giftImage(lang)} alt={t({ de: "Gutschein Fahrschule fürs Leben", fr: "Bon Fahrschule fürs Leben" })} width={1491} height={1055} sizes="(min-width: 1024px) 40vw, 100vw" className="h-auto w-full -rotate-2 rounded-2xl shadow-xl transition duration-300 group-hover:rotate-0 group-hover:scale-[1.02]" />
      </Link>
    </motion.div>
  </section>;
}

/* ---------- VKU / Nothelferkurs: Wie geht es weiter? ---------- */
type OfferKey = "single" | "pack5" | "vku" | "firstaid" | "be";
export function MoreOffers({ current }: { current?: OfferKey }) {
  const t = useT();
  const { offers } = useOffers();
  const all: { key: OfferKey; href: string; title: { de: string; fr: string }; text: { de: string; fr: string }; image: string }[] = [
    { key: "firstaid", href: "/nothelferkurs", title: { de: "Nothelferkurs", fr: "Premiers secours" }, text: dict.offers.firstaid.text, image: "/offer-nothilfe.png" },
    { key: "vku", href: "/vku", title: { de: "VKU", fr: "ECR" }, text: dict.offers.vku.text, image: "/offer-vku.png" },
    { key: "single", href: "/fahrstunde", title: { de: "Fahrstunde", fr: "Leçon de conduite" }, text: dict.offers.single.text, image: "/homepage-fahrstunde.png" },
    { key: "pack5", href: "/5er-abo", title: dict.offers.pack5.title, text: dict.offers.pack5.text, image: "/homepage-5er-abo.png" },
  ];
  const cards = all.filter(c => c.key !== current);
  return <section className="site-container mt-24 sm:mt-28">
    <motion.div {...reveal} className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-tight tracking-tight">{t({ de: "Wie geht es weiter?", fr: "Et ensuite ?" })}</h2>
      {current && <Link href="/auto" className="inline-flex min-h-11 items-center gap-2 font-semibold text-accent-dark hover:underline">{t({ de: "Schritt für Schritt zum Führerausweis", fr: "Le permis étape par étape" })} <Arrow /></Link>}
    </motion.div>
    {/* phones: one swipeable row; larger screens: grid */}
    <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }} className={`-mx-6 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-6 px-6 pb-4 pt-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:snap-none sm:gap-5 sm:overflow-visible sm:p-0 [&::-webkit-scrollbar]:hidden ${cards.length > 3 ? "sm:grid-cols-2 xl:grid-cols-4" : "sm:grid-cols-2 md:grid-cols-3"}`}>
      {cards.map((c, i) => {
        const offer = offers[c.key];
        const price = offer ? formatPrice(offer.discountedPriceCents) : t({ de: "Auf Anfrage", fr: "Sur demande" });
        return <motion.div key={c.key} variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.1 } } }} className="w-[78%] shrink-0 snap-start sm:w-auto">
          <Link href={c.href} className="group flex h-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl motion-reduce:transform-none">
            <div className="relative aspect-[1122/1402] overflow-hidden bg-surface-2">
              <Image src={c.image} alt={t(c.title)} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105 motion-reduce:transform-none" />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h3 className="text-xl font-bold transition group-hover:text-accent">{t(c.title)}</h3>
                <span className="shrink-0 font-bold text-ink/70">{price}</span>
              </div>
              <p className="mt-2 flex-1 leading-relaxed text-ink/65">{t(c.text)}</p>
              <span className="mt-5 inline-flex items-center gap-2 font-semibold text-accent-dark">{t({ de: "Ansehen", fr: "Voir" })} <Arrow /></span>
            </div>
          </Link>
        </motion.div>;
      })}
    </motion.div>
  </section>;
}
