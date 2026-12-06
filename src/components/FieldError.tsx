"use client";
import { AnimatePresence, motion } from "framer-motion";

// Gemeinsame Fehlerhinweise für alle Formulare: roter Rand am Feld und ein kurzer Hinweis darunter,
// statt der grauen Sprechblase des Browsers.
export const INVALID_INPUT = "border-red-500! bg-red-50/60! focus:border-red-500! focus:outline-red-500/25!";

export function FieldError({ id, message }: { id: string; message?: string }) {
  return <AnimatePresence initial={false}>
    {message && <motion.p id={id} role="alert" initial={{ opacity: 0, y: -4, height: 0 }} animate={{ opacity: 1, y: 0, height: "auto" }} exit={{ opacity: 0, y: -4, height: 0 }} transition={{ duration: 0.2 }}
      className="mt-2 flex items-center gap-2 overflow-hidden text-sm font-medium text-red-600">
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-4 w-4 shrink-0"><path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm.75-11.5a.75.75 0 0 0-1.5 0v4a.75.75 0 0 0 1.5 0v-4ZM10 14.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" /></svg>
      {message}
    </motion.p>}
  </AnimatePresence>;
}

// Scrollt weich zum ersten fehlerhaften Feld (mit Abstand unter der festen Navigation) und setzt den Fokus.
export function focusFirstError(target: HTMLElement | null) {
  if (!target) return;
  target.focus({ preventScroll: true });
  // Erst nach dem Einblenden der Hinweise scrollen, sonst bricht der Browser das Scrollen ab.
  window.setTimeout(() => window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 160, behavior: "smooth" }), 250);
}
