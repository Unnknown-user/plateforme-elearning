"use client";

import { useEffect, useState } from "react";
import { CreateScreen, FollowScreen, LearnScreen, PhoneScreen, QuizScreen } from "./device-screens";
import { ScaledScreen } from "./scaled-screen";

const VIEWS = [
  { id: "create", label: "Créer une formation", Screen: CreateScreen },
  { id: "follow", label: "Suivre l'équipe", Screen: FollowScreen },
  { id: "learn", label: "Se former", Screen: LearnScreen },
];

/** Maquettes ordinateur, tablette et téléphone. Les vues défilent jusqu'à ce que le visiteur choisisse. */
export function DeviceShowcase() {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState(false);

  useEffect(() => {
    if (chosen || typeof window.matchMedia !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % VIEWS.length), 7000);
    return () => window.clearInterval(timer);
  }, [chosen]);

  const view = VIEWS[index]!;

  return (
    <div className="mx-auto max-w-5xl">
      <div role="tablist" aria-label="Écrans de la plateforme" className="mb-10 flex flex-wrap justify-center gap-2">
        {VIEWS.map((v, i) => (
          <button
            key={v.id}
            type="button"
            role="tab"
            aria-selected={i === index}
            onClick={() => {
              setIndex(i);
              setChosen(true);
            }}
            className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${i === index ? "bg-indigo-950 text-white shadow-md" : "bg-white text-indigo-950 ring-1 ring-indigo-200 hover:bg-indigo-100"}`}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="relative pb-4 lg:pb-14">
        <figure aria-label={`${view.label}, sur ordinateur`} className="mx-auto w-full max-w-4xl">
          <div className="rounded-t-2xl bg-zinc-800 p-2 shadow-2xl sm:p-3">
            <div className="overflow-hidden rounded-lg">
              <ScaledScreen width={960} height={600}>
                <div key={view.id} aria-hidden className="fade-up h-full">
                  <view.Screen />
                </div>
              </ScaledScreen>
            </div>
          </div>
          <div className="mx-[-3%] h-3.5 rounded-b-2xl bg-gradient-to-b from-zinc-300 to-zinc-400" />
        </figure>

        <div className="mt-8 flex items-end justify-center gap-5 lg:contents">
          <figure aria-label="Un quiz sur tablette" className="w-44 lg:absolute lg:-left-6 lg:bottom-0 lg:w-56">
            <div className="rounded-[1.4rem] bg-zinc-900 p-2 shadow-2xl">
              <div className="overflow-hidden rounded-xl">
                <ScaledScreen width={380} height={500}>
                  <div aria-hidden className="h-full">
                    <QuizScreen />
                  </div>
                </ScaledScreen>
              </div>
            </div>
          </figure>
          <figure aria-label="L'assistant sur téléphone" className="w-32 lg:absolute lg:-right-4 lg:bottom-0 lg:w-48">
            <div className="relative rounded-[2rem] bg-zinc-900 p-1.5 shadow-2xl">
              <span aria-hidden className="absolute left-1/2 top-3 z-10 h-3 w-14 -translate-x-1/2 rounded-full bg-zinc-900" />
              <div className="overflow-hidden rounded-[1.65rem]">
                <ScaledScreen width={270} height={555}>
                  <div aria-hidden className="h-full">
                    <PhoneScreen />
                  </div>
                </ScaledScreen>
              </div>
            </div>
          </figure>
        </div>
      </div>
    </div>
  );
}
