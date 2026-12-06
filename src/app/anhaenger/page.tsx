import type { Metadata } from "next";
import AnhaengerPage from "@/components/AnhaengerPage";

export const metadata: Metadata = {
  title: "Anhänger Kategorie BE · Fahrschule fürs Leben",
  description: "Fahrstunden mit Anhänger für die Kategorie BE in Biel/Bienne, auf Deutsch oder Französisch. Wann du BE brauchst, was du mitbringst und wie der Weg zur Prüfung aussieht.",
};
export default function Page() { return <AnhaengerPage />; }
