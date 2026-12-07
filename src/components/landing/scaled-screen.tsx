"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Dessine un écran à sa taille réelle (ex. 960 × 600) puis le réduit à la largeur disponible :
 * les détails restent précis et les proportions identiques sur tous les appareils.
 */
export function ScaledScreen({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => entry && setScale(entry.contentRect.width / width));
    observer.observe(el);
    return () => observer.disconnect();
  }, [width]);

  return (
    <div ref={ref} style={{ aspectRatio: `${width} / ${height}` }} className="relative w-full overflow-hidden bg-slate-50 text-left text-zinc-900">
      <div style={{ width, height, transform: `scale(${scale})` }} className="absolute left-0 top-0 origin-top-left">
        {children}
      </div>
    </div>
  );
}
