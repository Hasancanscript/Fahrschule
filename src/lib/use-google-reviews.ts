"use client";
import { useEffect, useState } from "react";
import type { GoogleReviews } from "@/lib/google-reviews";

// Lädt die echten Google-Bewertungen im Browser. Liefert null, solange nichts da ist
// (oder Google nicht eingerichtet ist), dann zeigt die Seite die festen Bewertungen.
const memory = new Map<string, GoogleReviews | null>();

export function useGoogleReviews(lang: "de" | "fr") {
  const [loaded, setLoaded] = useState<{ lang: string; data: GoogleReviews | null } | null>(null);
  useEffect(() => {
    if (memory.has(lang)) return;
    let active = true;
    fetch(`/api/google-reviews?lang=${lang}`)
      .then(res => (res.ok ? res.json() : null))
      .then((json: GoogleReviews | { reviews: null } | null) => {
        const data = json && Array.isArray(json.reviews) && json.reviews.length ? (json as GoogleReviews) : null;
        memory.set(lang, data);
        if (active) setLoaded({ lang, data });
      })
      .catch(() => { /* feste Bewertungen bleiben sichtbar */ });
    return () => { active = false; };
  }, [lang]);
  return loaded?.lang === lang ? loaded.data : memory.get(lang) ?? null;
}
