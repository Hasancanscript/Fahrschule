"use client";
import type { DrivingPlan } from "@/lib/use-driving-plan";
import { useT } from "@/lib/i18n";

// Two buttons to switch between the current process and the one from 1 January 2027
export default function PlanToggle({ plan, onChange }: { plan: DrivingPlan; onChange: (plan: DrivingPlan) => void }) {
  const t = useT();
  const options: { value: DrivingPlan; label: { de: string; fr: string } }[] = [
    { value: "2026", label: { de: "Bis Ende 2026", fr: "Jusqu’à fin 2026" } },
    { value: "2027", label: { de: "Ab 1. Januar 2027", fr: "Dès le 1er janvier 2027" } },
  ];
  return <div role="group" aria-label={t({ de: "Ablauf wählen", fr: "Choisir le déroulement" })} className="inline-flex rounded-full bg-white p-1 shadow-sm ring-1 ring-ink/10">
    {options.map(o => <button key={o.value} type="button" aria-pressed={plan === o.value} onClick={() => onChange(o.value)}
      className={`min-h-10 rounded-full px-4 text-sm font-semibold transition ${plan === o.value ? "bg-accent text-white shadow" : "text-ink/70 hover:text-ink"}`}>
      {t(o.label)}
    </button>)}
  </div>;
}
