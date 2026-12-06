"use client";
import TranslatedContent from "@/components/TranslatedContent";


import RevealText from "@/components/RevealText";
import { useT, dict, useLanguage } from "@/lib/i18n";
import { useGoogleReviews } from "@/lib/use-google-reviews";

export default function Testimonials() {
  const t = useT();
  const { lang } = useLanguage();
  const google = useGoogleReviews(lang);
  // Echte Google-Bewertungen, sobald eingerichtet. Sonst die festen Bewertungen.
  const items: { name: string; text: string; rating: number; url?: string; when?: string }[] = google
    ? google.reviews.map(r => ({ name: r.author, text: r.text, rating: r.rating, url: r.authorUrl, when: r.when }))
    : dict.reviews.items.map(r => ({ name: r.name, text: t(r.text), rating: 5 }));
  const total = items.length;


  return <TranslatedContent>{(
    <section id="bewertungen" className="relative bg-surface-2 py-12 sm:py-16 lg:py-20">
      <div className="site-container">
        <div className="mx-auto max-w-4xl text-center">
          <span className="text-[clamp(1.5rem,3vw,2.25rem)] font-bold leading-tight tracking-tight text-accent-dark">{t(dict.reviews.eyebrow)}</span>
          <RevealText
            as="h2"
            text={t(dict.reviews.title)}
            className="mt-3 text-balance font-jakarta text-[clamp(2rem,4.3vw,3.25rem)] font-extrabold leading-[1.15] tracking-tight text-ink"
          />
          {google && <a href={google.url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-3 rounded-full bg-white px-5 py-2.5 shadow-sm ring-1 ring-ink/10 transition hover:shadow-md">
            <span className="text-lg font-extrabold">{google.rating.toFixed(1)}</span>
            <span className="tracking-wider text-[#f5a623]" aria-hidden="true">★★★★★</span>
            <span className="text-sm font-semibold text-ink/65">{google.count} Google-Bewertungen</span>
          </a>}
        </div>

        {/* Laufband: alle Bewertungen in einer Reihe, bewegt sich von selbst, stoppt beim Darüberfahren */}
        <div className="group relative mt-12 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)] motion-reduce:overflow-x-auto">
          <ul className="flex w-max animate-[marquee_60s_linear_infinite] gap-5 py-4 group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:animate-none">
            {[...items, ...items].map((item, i) => {
              const copy = i >= total;
              return <li key={i} aria-hidden={copy || undefined}
                className="flex w-[300px] shrink-0 flex-col rounded-3xl border border-ink/8 bg-card p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:w-[380px]">
                <div aria-label={`${item.rating} von 5 Sternen`} className="text-lg tracking-wider text-[#f5a623]">{"★".repeat(Math.round(item.rating))}</div>
                <p translate="no" className="mt-4 flex-1 leading-relaxed text-ink/75">&ldquo;{item.text}&rdquo;</p>
                <div className="mt-6 flex items-center gap-3">
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eef6f1] font-bold text-accent-dark">{item.name.trim().charAt(0).toUpperCase()}</span>
                  <span className="min-w-0">
                    {item.url && !copy
                      ? <a href={item.url} target="_blank" rel="noopener noreferrer" translate="no" className="block truncate font-bold text-ink hover:underline">{item.name}</a>
                      : <span translate="no" className="block truncate font-bold text-ink">{item.name}</span>}
                    {(item.when || google) && <span className="block text-sm text-ink/55">{[item.when, google ? "Google" : null].filter(Boolean).join(", ")}</span>}
                  </span>
                </div>
              </li>;
            })}
          </ul>
        </div>
      </div>
    </section>
  )}</TranslatedContent>;
}
