// Zeigt "Fahrschule fürs Leben" im Fliesstext genau wie das Logo oben:
// "Fahrschule fürs" fett, "LEBEN" weiss auf blauem Feld. Auf dunklem Hintergrund (onDark) ist der Name weiss.
// translate="no": der Name wird nicht übersetzt.
export default function BrandText({ text, onDark = false }: { text: string; onDark?: boolean }) {
  const phrase = "Fahrschule fürs Leben";
  const parts = text.split(phrase);
  if (parts.length === 1) return text;
  return <>{parts.map((part, index) => <span key={index}>
    {index > 0 && <span translate="no" className={`whitespace-nowrap font-bold not-italic ${onDark ? "text-white" : "text-ink"}`}>Fahrschule fürs{" "}
      <span className="inline-block rounded-md bg-action-blue px-1.5 py-0.5 align-[0.08em] text-[0.78em] font-bold uppercase leading-none tracking-[0.18em] text-white">Leben</span>
    </span>}
    {part}
  </span>)}</>;
}
