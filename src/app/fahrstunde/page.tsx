
import TranslatedContent from "@/components/TranslatedContent";
import type { Metadata } from "next";
import FahrstundePage from "@/components/FahrstundePage";

export const metadata: Metadata = { title: "Fahrstunden in Biel/Bienne · Fahrschule fürs Leben", description: "Individuelle Fahrstunden mit Automatikfahrzeug auf Deutsch oder Französisch. Informationen zur Ausbildung und aktuelle Preise." };
export default function Page() { return <TranslatedContent>{<FahrstundePage />}</TranslatedContent>; }
