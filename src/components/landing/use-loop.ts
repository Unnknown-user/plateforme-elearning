"use client";

import { useEffect, useState } from "react";

/**
 * Fait avancer une scène animée en boucle. Sans JavaScript, ou si le visiteur demande moins de
 * mouvement, la scène reste sur sa dernière étape : tout le contenu est visible.
 */
export function useLoop(steps: number, delayMs: number): number {
  const [step, setStep] = useState(steps - 1);

  useEffect(() => {
    if (typeof window.matchMedia !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setStep((s) => (s + 1) % steps), delayMs);
    return () => window.clearInterval(timer);
  }, [steps, delayMs]);

  return step;
}
