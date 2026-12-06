"use client";
import { useState, useSyncExternalStore } from "react";
import { DRIVING_RULE_NOTE, DRIVING_RULE_NOTE_2027, DRIVING_SOURCE_URL, DRIVING_SOURCE_URL_2027, DRIVING_STEPS, DRIVING_STEPS_2027, RULES_2027_START } from "@/lib/driving-steps";

// Welcher Ablauf gilt: bis Ende 2026 der bisherige, ab 1. Januar 2027 automatisch der neue.
// Vor dem Wechsel kann man mit zwei Knöpfen schon den neuen Ablauf ansehen.
const todayInZurich = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Zurich" });
const subscribe = () => () => {};
const isNewRules = () => todayInZurich() >= RULES_2027_START;

/** True from 1 January 2027 (checked in the browser, false on the server). */
export function useNewRules() {
  return useSyncExternalStore(subscribe, isNewRules, () => false);
}

export type DrivingPlan = "2026" | "2027";

export function useDrivingPlan() {
  // Server and first render use the old plan; the browser then checks today's date.
  const newRules = useNewRules();
  const [choice, setChoice] = useState<DrivingPlan | null>(null);
  const plan: DrivingPlan = newRules ? "2027" : choice ?? "2026";
  return {
    plan,
    setPlan: setChoice,
    canChoose: !newRules,
    steps: plan === "2027" ? DRIVING_STEPS_2027 : DRIVING_STEPS,
    rules: plan === "2027" ? DRIVING_RULE_NOTE_2027 : DRIVING_RULE_NOTE,
    sourceUrl: plan === "2027" ? DRIVING_SOURCE_URL_2027 : DRIVING_SOURCE_URL,
  };
}
