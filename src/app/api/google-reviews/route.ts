import { fetchGoogleReviews, googleReviewsConfigured } from "@/lib/google-reviews";

// Liefert die echten Google-Bewertungen an die Website. Ohne Einstellungen oder bei einem Fehler
// kommt { reviews: null } zurück, dann zeigt die Website die eigenen, festen Bewertungen.
export async function GET(request: Request) {
  const lang = new URL(request.url).searchParams.get("lang") === "fr" ? "fr" : "de";
  if (!googleReviewsConfigured()) return Response.json({ reviews: null });
  try {
    return Response.json(await fetchGoogleReviews(lang));
  } catch (error) {
    console.error("Google-Bewertungen konnten nicht geladen werden:", error);
    return Response.json({ reviews: null });
  }
}
