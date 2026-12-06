import { cacheLife } from "next/cache";

// Echte Google-Bewertungen über die Google Places API (New).
// Einstellungen in .env: GOOGLE_PLACES_API_KEY (geheim, nur auf dem Server) und GOOGLE_PLACE_ID.
// Google liefert pro Abfrage höchstens 5 Bewertungen. Die Antwort wird einen Tag zwischengespeichert,
// so fragt die Website nur etwa einmal pro Tag und Sprache bei Google nach.

export type GoogleReview = {
  author: string;
  authorUrl?: string;
  rating: number;
  text: string;
  when: string; // z. B. "vor 2 Monaten"
};

export type GoogleReviews = {
  rating: number;
  count: number;
  url: string;
  reviews: GoogleReview[];
};

type PlacesResponse = {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: {
    rating?: number;
    text?: { text?: string };
    originalText?: { text?: string };
    relativePublishTimeDescription?: string;
    authorAttribution?: { displayName?: string; uri?: string };
  }[];
};

export function googleReviewsConfigured() {
  return Boolean(process.env.GOOGLE_PLACES_API_KEY && process.env.GOOGLE_PLACE_ID);
}

/** Holt Bewertungen bei Google. Wirft bei Fehlern, damit keine leere Antwort zwischengespeichert wird. */
export async function fetchGoogleReviews(lang: "de" | "fr"): Promise<GoogleReviews> {
  "use cache";
  cacheLife("days");

  const placeId = process.env.GOOGLE_PLACE_ID!;
  const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=${lang}`, {
    headers: {
      "X-Goog-Api-Key": process.env.GOOGLE_PLACES_API_KEY!,
      "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews",
    },
  });
  if (!res.ok) throw new Error(`Google Places antwortet mit ${res.status}`);
  const data = (await res.json()) as PlacesResponse;

  const reviews = (data.reviews ?? [])
    .map(r => ({
      author: r.authorAttribution?.displayName?.trim() || "Google",
      authorUrl: r.authorAttribution?.uri,
      rating: r.rating ?? 5,
      text: (r.text?.text || r.originalText?.text || "").trim(),
      when: r.relativePublishTimeDescription ?? "",
    }))
    .filter(r => r.text);

  if (!data.rating || !data.userRatingCount || !reviews.length) throw new Error("Google Places lieferte keine Bewertungen");
  return { rating: data.rating, count: data.userRatingCount, url: data.googleMapsUri ?? "", reviews };
}
